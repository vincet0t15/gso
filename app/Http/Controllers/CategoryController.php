<?php

namespace App\Http\Controllers;

use App\Contracts\Repositories\CategoryRepositoryInterface;
use App\Models\Category;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CategoryController extends Controller
{
    public function __construct(private readonly CategoryRepositoryInterface $repo) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', Category::class);
        $search = $request->input('search');
        $items = $this->repo->getAllPaginated($search);
        return Inertia::render('categories/index', [
            'categories' => $items,
            'filters' => ['search' => $search],
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Category::class);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:categories,name',
            'description' => 'nullable|string',
        ]);
        $this->repo->create($validated);
        return redirect()->back()->with('success', 'Category created successfully.');
    }

    public function update(Request $request, Category $Category)
    {
        $this->authorize('update', $Category);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:categories,name,' . $Category->id,
            'description' => 'nullable|string',
        ]);
        $this->repo->update($Category->id, $validated);
        return redirect()->back()->with('success', 'Category updated successfully.');
    }

    public function destroy(Category $Category)
    {
        $this->authorize('delete', $Category);
        $this->repo->delete($Category->id);
        return redirect()->back()->with('success', 'Category deleted successfully.');
    }
}
