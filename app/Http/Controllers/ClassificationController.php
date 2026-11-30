<?php

namespace App\Http\Controllers;

use App\Contracts\Repositories\ClassificationRepositoryInterface;
use App\Models\Classification;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ClassificationController extends Controller
{
    public function __construct(private readonly ClassificationRepositoryInterface $repo) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', Classification::class);
        $search = $request->input('search');
        $items = $this->repo->getAllPaginated($search);
        return Inertia::render('classifications/index', [
            'classifications' => $items,
            'filters' => ['search' => $search],
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Classification::class);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:classifications,name',
            'description' => 'nullable|string',
        ]);
        $this->repo->create($validated);
        return redirect()->back()->with('success', 'Classification created successfully.');
    }

    public function update(Request $request, Classification $classification)
    {
        $this->authorize('update', $classification);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:classifications,name,' . $classification->id,
            'description' => 'nullable|string',
        ]);
        $this->repo->update($classification->id, $validated);
        return redirect()->back()->with('success', 'Classification updated successfully.');
    }

    public function destroy(Classification $classification)
    {
        $this->authorize('delete', $classification);
        $this->repo->delete($classification->id);
        return redirect()->back()->with('success', 'Classification deleted successfully.');
    }
}
