<?php

namespace App\Http\Controllers;

use App\Contracts\Repositories\ItemRepositoryInterface;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Classification;
use App\Models\Item;
use App\Models\ItemModel;
use App\Models\Unit;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ItemController extends Controller
{
    public function __construct(private readonly ItemRepositoryInterface $repo) {}

    private function masterData(): array
    {
        return [
            'brands' => Brand::orderBy('name')->get(['id', 'name']),
            'models' => ItemModel::orderBy('name')->get(['id', 'name']),
            'categories' => Category::orderBy('name')->get(['id', 'name']),
            'classifications' => Classification::orderBy('name')->get(['id', 'name']),
            'units' => Unit::orderBy('name')->get(['id', 'name', 'abbreviation']),
            'itemOptions' => Item::where('is_bundle', false)->orderBy('name')->get(['id', 'name']),
        ];
    }

    public function index(Request $request)
    {
        $this->authorize('viewAny', Item::class);
        $search = $request->input('search');
        $items = $this->repo->getAllPaginated($search);
        return Inertia::render('items/index', array_merge([
            'items' => $items,
            'filters' => ['search' => $search],
        ], $this->masterData()));
    }

    public function create()
    {
        $this->authorize('create', Item::class);
        return Inertia::render('items/create', $this->masterData());
    }

    public function edit(Item $item)
    {
        $this->authorize('update', $item);
        $item->load('bundleComponents:id,name');
        return Inertia::render('items/edit', array_merge([
            'item' => $item,
        ], $this->masterData()));
    }

    public function store(Request $request)
    {
        $this->authorize('create', Item::class);
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'brand_id' => 'nullable|exists:brands,id',
            'model_id' => 'nullable|exists:models,id',
            'category_id' => 'nullable|exists:categories,id',
            'classification_id' => 'nullable|exists:classifications,id',
            'unit_id' => 'nullable|exists:units,id',
            'description' => 'nullable|string',
            'image' => 'nullable|image|max:2048',
            'is_bundle' => 'boolean',
            'is_active' => 'boolean',
            'bundle_components' => 'nullable|array|required_if:is_bundle,true|min:1',
            'bundle_components.*.component_item_id' => 'required|distinct|exists:items,id',
            'bundle_components.*.quantity' => 'required|integer|min:1',
        ]);
        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')->store('items', 'public');
        }
        $this->repo->create($validated);
        return redirect('/items')->with('success', 'Item created successfully.');
    }

    public function update(Request $request, Item $item)
    {
        $this->authorize('update', $item);
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'brand_id' => 'nullable|exists:brands,id',
            'model_id' => 'nullable|exists:models,id',
            'category_id' => 'nullable|exists:categories,id',
            'classification_id' => 'nullable|exists:classifications,id',
            'unit_id' => 'nullable|exists:units,id',
            'description' => 'nullable|string',
            'image' => 'nullable|image|max:2048',
            'is_bundle' => 'boolean',
            'is_active' => 'boolean',
            'bundle_components' => 'nullable|array|required_if:is_bundle,true|min:1',
            'bundle_components.*.component_item_id' => 'required|distinct|exists:items,id',
            'bundle_components.*.quantity' => 'required|integer|min:1',
        ]);
        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')->store('items', 'public');
        }
        $this->repo->update($item->id, $validated);
        return redirect('/items')->with('success', 'Item updated successfully.');
    }

    public function destroy(Item $item)
    {
        $this->authorize('delete', $item);
        $this->repo->delete($item->id);
        return redirect()->back()->with('success', 'Item deleted successfully.');
    }
}
