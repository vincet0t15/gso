<?php

namespace App\Http\Controllers;

use App\Contracts\Repositories\PropertyIssuanceRepositoryInterface;
use App\Contracts\Repositories\PropertyRepositoryInterface;
use App\Models\Office;
use App\Models\Property;
use App\Models\PropertyIssuance;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PropertyIssuanceController extends Controller
{
    public function __construct(
        private readonly PropertyIssuanceRepositoryInterface $repo,
        private readonly PropertyRepositoryInterface $propertyRepo,
    ) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', PropertyIssuance::class);

        $filters = [
            'search' => $request->input('search'),
            'document_type' => $request->input('document_type'),
            'office_id' => $request->input('office_id'),
            'cancelled' => $request->input('cancelled'),
        ];

        $issuances = $this->repo->getAllPaginated($filters);

        return Inertia::render('issuances/index', [
            'issuances' => $issuances,
            'filters' => $filters,
            'offices' => Office::orderBy('name')->get(['id', 'name', 'code']),
        ]);
    }

    public function create(Request $request)
    {
        $this->authorize('create', PropertyIssuance::class);

        $propertyId = $request->input('property_id');
        $property = $propertyId ? Property::with(['item.unit', 'classification'])->find($propertyId) : null;

        return Inertia::render('issuances/create', [
            'property' => $property,
            'offices' => Office::orderBy('name')->get(['id', 'name', 'code']),
            'suggestedNumber' => $this->repo->generateDocumentNumber($property?->classification && str_contains(strtolower($property->classification->name), 'semi') ? 'ICS' : 'PAR'),
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', PropertyIssuance::class);

        $validated = $request->validate([
            'property_ids' => 'required|array|min:1',
            'property_ids.*' => 'required|integer|distinct|exists:properties,id',
            'office_id' => 'nullable|exists:offices,id',
            'document_type' => 'required|in:PAR,ICS',
            'document_number' => 'nullable|string|max:100|unique:property_issuances,document_number',
            'issued_at' => 'required|date',
            'accountable_officer' => 'required|string|max:255',
            'fund_cluster' => 'nullable|string|max:255',
            'entity_name' => 'nullable|string|max:255',
            'pmd_representative' => 'nullable|string|max:255',
            'pmd_position' => 'nullable|string|max:255',
            'remarks' => 'nullable|string',
        ]);

        $properties = Property::with('classification')->whereIn('id', $validated['property_ids'])->get();

        // prevent duplicate active issuance
        $alreadyIssued = PropertyIssuance::whereNull('cancelled_at')
            ->join('property_issuance_items', 'property_issuance_items.issuance_id', '=', 'property_issuances.id')
            ->whereIn('property_issuance_items.property_id', $validated['property_ids'])
            ->pluck('property_issuance_items.property_id')
            ->all();
        if (!empty($alreadyIssued)) {
            return redirect()->back()->withErrors(['property_ids' => 'Some selected properties already have an active issuance.'])->withInput();
        }

        // validate classification consistency
        $types = $properties->map(fn ($p) => str_contains(strtolower((string) $p->classification?->name), 'semi') ? 'ICS' : 'PAR')->unique();
        if ($types->count() > 1) {
            return redirect()->back()->withErrors(['property_ids' => 'Cannot mix PPE and semi-expendable properties in one document. Use separate issuances.'])->withInput();
        }
        $expectedType = $types->first() ?? 'PAR';
        if ($validated['document_type'] !== $expectedType) {
            $validated['document_type'] = $expectedType;
        }

        if (empty($validated['document_number'])) {
            $validated['document_number'] = $this->repo->generateDocumentNumber($validated['document_type']);
        }

        $issuanceData = collect($validated)->except('property_ids')->toArray();
        $issuance = $this->repo->create($issuanceData);

        foreach ($validated['property_ids'] as $pid) {
            \App\Models\PropertyIssuanceItem::create([
                'issuance_id' => $issuance->id,
                'property_id' => $pid,
                'quantity' => 1,
            ]);
        }

        return redirect('/issuances')->with('success', 'Properties issued successfully.');
    }

    public function edit(PropertyIssuance $issuance)
    {
        $this->authorize('update', $issuance);
        $issuance->load(['items.property.item', 'items.property.classification', 'items.property.unit', 'office']);

        return Inertia::render('issuances/edit', [
            'issuance' => $issuance,
            'offices' => Office::orderBy('name')->get(['id', 'name', 'code']),
        ]);
    }

    public function update(Request $request, PropertyIssuance $issuance)
    {
        $this->authorize('update', $issuance);

        $validated = $request->validate([
            'office_id' => 'nullable|exists:offices,id',
            'document_type' => 'required|in:PAR,ICS',
            'document_number' => 'required|string|max:100|unique:property_issuances,document_number,' . $issuance->id,
            'issued_at' => 'required|date',
            'accountable_officer' => 'required|string|max:255',
            'fund_cluster' => 'nullable|string|max:255',
            'entity_name' => 'nullable|string|max:255',
            'pmd_representative' => 'nullable|string|max:255',
            'pmd_position' => 'nullable|string|max:255',
            'remarks' => 'nullable|string',
        ]);

        $this->repo->update($issuance->id, $validated);

        return redirect('/issuances')->with('success', 'Issuance updated successfully.');
    }

    public function destroy(PropertyIssuance $issuance)
    {
        $this->authorize('delete', $issuance);
        $this->repo->delete($issuance->id);
        return redirect()->back()->with('success', 'Issuance deleted successfully.');
    }

    public function cancel(Request $request, PropertyIssuance $issuance)
    {
        $this->authorize('delete', $issuance);
        $reason = $request->input('reason');
        $this->repo->cancel($issuance->id, $reason);
        return redirect()->back()->with('success', 'Issuance cancelled.');
    }

    public function print(PropertyIssuance $issuance)
    {
        $this->authorize('view', $issuance);
        $issuance->load(['property.item', 'property.item.unit', 'property.classification', 'office', 'issuedBy']);

        return Inertia::render('issuances/print', [
            'issuance' => $issuance,
        ]);
    }

    public function propertyOptions(Request $request)
    {
        $this->authorize('viewAny', PropertyIssuance::class);

        $search = $request->input('search');
        $issuedPropertyIds = \App\Models\PropertyIssuance::whereNull('cancelled_at')
            ->join('property_issuance_items', 'property_issuance_items.issuance_id', '=', 'property_issuances.id')
            ->pluck('property_issuance_items.property_id');

        $items = Property::query()
            ->whereNotIn('id', $issuedPropertyIds)
            ->when($search, fn ($q, $s) => $q->where(function ($q) use ($s) {
                $q->where('property_number', 'like', "%{$s}%")
                    ->orWhereHas('item', fn ($i) => $i->where('name', 'like', "%{$s}%"));
            }))
            ->with(['item:id,name,unit_id', 'item.unit:id,name,abbreviation', 'classification:id,name'])
            ->orderBy('property_number')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Property $p) => [
                'id' => $p->id,
                'property_number' => $p->property_number,
                'name' => $p->item?->name ?? '—',
                'classification' => $p->classification?->name,
                'unit' => $p->item?->unit?->abbreviation ?? $p->item?->unit?->name,
                'acquisition_cost' => $p->acquisition_cost,
                'acquisition_date' => $p->acquisition_date?->format('Y-m-d'),
            ]);

        return response()->json($items);
    }

}
