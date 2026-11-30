<?php

namespace App\Http\Controllers;

use App\Contracts\Repositories\OemRepositoryInterface;
use App\Models\Oem;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OemController extends Controller
{
    public function __construct(private readonly OemRepositoryInterface $repo) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', Oem::class);
        $search = $request->input('search');
        $items = $this->repo->getAllPaginated($search);
        return Inertia::render('oems/index', [
            'oems' => $items,
            'filters' => ['search' => $search],
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Oem::class);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:oems,name',
            'description' => 'nullable|string',
        ]);
        $this->repo->create($validated);
        return redirect()->back()->with('success', 'OEM created successfully.');
    }

    public function update(Request $request, Oem $oem)
    {
        $this->authorize('update', $oem);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:oems,name,' . $oem->id,
            'code' => 'nullable|string|max:255|unique:oems,code,' . $oem->id,
        ]);
        $this->repo->update($oem->id, $validated);
        return redirect()->back()->with('success', 'OEM updated successfully.');
    }

    public function destroy(Oem $oem)
    {
        $this->authorize('delete', $oem);
        $this->repo->delete($oem->id);
        return redirect()->back()->with('success', 'OEM deleted successfully.');
    }
}

