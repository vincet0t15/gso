<?php

namespace App\Http\Controllers;

use App\Contracts\Repositories\TypeRepositoryInterface;
use App\Models\ItemType;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TypeController extends Controller
{
    public function __construct(private readonly TypeRepositoryInterface $repo) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', ItemType::class);
        $search = $request->input('search');
        $items = $this->repo->getAllPaginated($search);
        return Inertia::render('types/index', [
            'types' => $items,
            'filters' => ['search' => $search],
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', ItemType::class);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:types,name',
            'description' => 'nullable|string',
        ]);
        $this->repo->create($validated);
        return redirect()->back()->with('success', 'Type created successfully.');
    }

    public function update(Request $request, ItemType $type)
    {
        $this->authorize('update', $type);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:types,name,' . $type->id,
            'code' => 'nullable|string|max:255|unique:types,code,' . $type->id,
        ]);
        $this->repo->update($type->id, $validated);
        return redirect()->back()->with('success', 'Type updated successfully.');
    }

    public function destroy(ItemType $type)
    {
        $this->authorize('delete', $type);
        $this->repo->delete($type->id);
        return redirect()->back()->with('success', 'Type deleted successfully.');
    }
}

