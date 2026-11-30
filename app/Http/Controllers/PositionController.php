<?php

namespace App\Http\Controllers;

use App\Contracts\Repositories\PositionRepositoryInterface;
use App\Models\Position;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PositionController extends Controller
{
    public function __construct(private readonly PositionRepositoryInterface $repo) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', Position::class);
        $search = $request->input('search');
        $items = $this->repo->getAllPaginated($search);
        return Inertia::render('positions/index', [
            'positions' => $items,
            'filters' => ['search' => $search],
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Position::class);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:positions,name',
            'description' => 'nullable|string',
        ]);
        $this->repo->create($validated);
        return redirect()->back()->with('success', 'Position created successfully.');
    }

    public function update(Request $request, Position $position)
    {
        $this->authorize('update', $position);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:positions,name,' . $position->id,
            'code' => 'nullable|string|max:255|unique:positions,code,' . $position->id,
        ]);
        $this->repo->update($position->id, $validated);
        return redirect()->back()->with('success', 'Position updated successfully.');
    }

    public function destroy(Position $position)
    {
        $this->authorize('delete', $position);
        $this->repo->delete($position->id);
        return redirect()->back()->with('success', 'Position deleted successfully.');
    }
}
