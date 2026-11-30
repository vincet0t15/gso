<?php

namespace App\Http\Controllers;

use App\Contracts\Repositories\BrandRepositoryInterface;
use App\Models\Brand;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BrandController extends Controller
{
    public function __construct(private readonly BrandRepositoryInterface $repo) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', Brand::class);
        $search = $request->input('search');
        $items = $this->repo->getAllPaginated($search);
        return Inertia::render('brands/index', [
            'brands' => $items,
            'filters' => ['search' => $search],
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Brand::class);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:brands,name',
            'description' => 'nullable|string',
        ]);
        $this->repo->create($validated);
        return redirect()->back()->with('success', 'Brand created successfully.');
    }

    public function update(Request $request, Brand $brand)
    {
        $this->authorize('update', $brand);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:brands,name,' . $brand->id,
            'code' => 'nullable|string|max:255|unique:brands,code,' . $brand->id,
        ]);
        $this->repo->update($brand->id, $validated);
        return redirect()->back()->with('success', 'Brand updated successfully.');
    }

    public function destroy(Brand $brand)
    {
        $this->authorize('delete', $brand);
        $this->repo->delete($brand->id);
        return redirect()->back()->with('success', 'Brand deleted successfully.');
    }
}

