<?php

namespace App\Http\Controllers;

use App\Contracts\Repositories\UnitRepositoryInterface;
use App\Models\Unit;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UnitController extends Controller
{
    public function __construct(private readonly UnitRepositoryInterface $repo) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', Unit::class);
        $search = $request->input('search');
        $items = $this->repo->getAllPaginated($search);
        return Inertia::render('units/index', [
            'units' => $items,
            'filters' => ['search' => $search],
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Unit::class);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:units,name',
            'abbreviation' => 'nullable|string|max:50',
            'description' => 'nullable|string',
        ]);
        $this->repo->create($validated);
        return redirect()->back()->with('success', 'Unit created successfully.');
    }

    public function update(Request $request, Unit $Unit)
    {
        $this->authorize('update', $Unit);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:units,name,' . $Unit->id,
            'abbreviation' => 'nullable|string|max:50',
            'description' => 'nullable|string',
        ]);
        $this->repo->update($Unit->id, $validated);
        return redirect()->back()->with('success', 'Unit updated successfully.');
    }

    public function destroy(Unit $Unit)
    {
        $this->authorize('delete', $Unit);
        $this->repo->delete($Unit->id);
        return redirect()->back()->with('success', 'Unit deleted successfully.');
    }
}
