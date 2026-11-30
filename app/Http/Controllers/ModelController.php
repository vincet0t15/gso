<?php

namespace App\Http\Controllers;

use App\Contracts\Repositories\ModelRepositoryInterface;
use App\Models\ItemModel;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ModelController extends Controller
{
    public function __construct(private readonly ModelRepositoryInterface $repo) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', ItemModel::class);
        $search = $request->input('search');
        $items = $this->repo->getAllPaginated($search);
        return Inertia::render('models/index', [
            'models' => $items,
            'filters' => ['search' => $search],
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', ItemModel::class);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:models,name',
            'description' => 'nullable|string',
        ]);
        $this->repo->create($validated);
        return redirect()->back()->with('success', 'Model created successfully.');
    }

    public function update(Request $request, ItemModel $model)
    {
        $this->authorize('update', $model);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:models,name,' . $model->id,
            'code' => 'nullable|string|max:255|unique:models,code,' . $model->id,
        ]);
        $this->repo->update($model->id, $validated);
        return redirect()->back()->with('success', 'Model updated successfully.');
    }

    public function destroy(ItemModel $model)
    {
        $this->authorize('delete', $model);
        $this->repo->delete($model->id);
        return redirect()->back()->with('success', 'Model deleted successfully.');
    }
}

