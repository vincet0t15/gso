<?php

namespace App\Http\Controllers;

use App\Contracts\Repositories\PropertyRepositoryInterface;
use App\Models\Classification;
use App\Models\Item;
use App\Models\Property;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class PropertyController extends Controller
{
    public function __construct(private readonly PropertyRepositoryInterface $repo) {}

    private function masterData(): array
    {
        return [
            'classifications' => Classification::orderBy('name')->get(['id', 'name']),
        ];
    }

    private function options(): array
    {
        return [
            'statuses' => collect(Property::STATUSES)->map(fn ($label, $value) => ['value' => $value, 'label' => $label])->values(),
            'acquisitionModes' => collect(Property::ACQUISITION_MODES)->map(fn ($label, $value) => ['value' => $value, 'label' => $label])->values(),
        ];
    }

    public function index(Request $request)
    {
        $this->authorize('viewAny', Property::class);

        $filters = [
            'search' => $request->input('search'),
            'classification_id' => $request->input('classification_id'),
            'status' => $request->input('status'),
        ];

        $properties = $this->repo->getAllPaginated($filters);

        return Inertia::render('properties/index', array_merge([
            'properties' => $properties,
            'filters' => $filters,
        ], $this->masterData(), $this->options()));
    }

    public function create()
    {
        $this->authorize('create', Property::class);

        return Inertia::render('properties/create', array_merge(
            $this->masterData(),
            $this->options(),
            ['suggestedNumber' => $this->repo->generatePropertyNumber()],
        ));
    }

    public function edit(Property $property)
    {
        $this->authorize('update', $property);
        $property->load(['item', 'classification']);

        return Inertia::render('properties/edit', array_merge([
            'property' => $property,
        ], $this->masterData(), $this->options()));
    }

    public function store(Request $request)
    {
        $this->authorize('create', Property::class);
        $validated = $this->validated($request);

        $this->repo->create($validated);

        return redirect()->back()->with('success', 'Property registered successfully.');
    }

    public function update(Request $request, Property $property)
    {
        $this->authorize('update', $property);
        $validated = $this->validated($request, $property);

        $this->repo->update($property->id, $validated);

        return redirect()->back()->with('success', 'Property updated successfully.');
    }

    public function destroy(Property $property)
    {
        $this->authorize('delete', $property);
        $this->repo->delete($property->id);

        return redirect()->back()->with('success', 'Property deleted successfully.');
    }

    /**
     * Searchable, paginated catalog items that can be registered as property.
     * Consumables and bundles are excluded (consumables belong to stock inventory).
     */
    public function itemOptions(Request $request)
    {
        $this->authorize('viewAny', Property::class);

        $search = $request->input('search');

        $items = Item::query()
            ->where('is_bundle', false)
            ->whereDoesntHave('classification', fn ($q) => $q->where('name', 'like', '%consumable%'))
            ->when($search, fn ($q, $s) => $q->where('name', 'like', "%{$s}%"))
            ->with(['classification:id,name', 'category:id,name', 'unit:id,name,abbreviation', 'brand:id,name', 'model:id,name'])
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Item $item) => [
                'id' => $item->id,
                'name' => $item->name,
                'description' => $item->description,
                'classification_id' => $item->classification_id,
                'classification' => $item->classification?->only(['id', 'name']),
                'category' => $item->category?->only(['id', 'name']),
                'unit' => $item->unit?->only(['id', 'name', 'abbreviation']),
                'brand' => $item->brand?->only(['id', 'name']),
                'model' => $item->model?->only(['id', 'name']),
            ]);

        return response()->json($items);
    }

    private function validated(Request $request, ?Property $property = null): array
    {
        $validated = $request->validate([
            'item_id' => 'required|exists:items,id',
            'property_number' => 'nullable|string|max:100|unique:properties,property_number'.($property ? ','.$property->id : ''),
            'serial_number' => 'nullable|string|max:255',
            'classification_id' => 'nullable|exists:classifications,id',
            'description' => 'nullable|string',
            'acquisition_date' => 'nullable|date',
            'acquisition_cost' => 'nullable|numeric|min:0',
            'acquisition_mode' => 'required|in:'.implode(',', array_keys(Property::ACQUISITION_MODES)),
            'fund_source' => 'nullable|string|max:255',
            'po_number' => 'nullable|string|max:255',
            'dr_number' => 'nullable|string|max:255',
            'invoice_number' => 'nullable|string|max:255',
            'supplier' => 'nullable|string|max:255',
            'useful_life' => 'nullable|integer|min:1|max:100',
            'status' => 'required|in:'.implode(',', array_keys(Property::STATUSES)),
            'remarks' => 'nullable|string',
        ]);

        $item = Item::with('classification:id,name')->find($validated['item_id']);

        if ($item && str_contains(strtolower((string) $item->classification?->name), 'consumable')) {
            throw ValidationException::withMessages([
                'item_id' => 'Consumable items are tracked as stock, not registered as property.',
            ]);
        }

        // Default the classification from the catalog item when not provided.
        if (empty($validated['classification_id']) && $item) {
            $validated['classification_id'] = $item->classification_id;
        }

        return $validated;
    }
}
