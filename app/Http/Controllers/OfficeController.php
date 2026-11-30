<?php

namespace App\Http\Controllers;

use App\Contracts\Repositories\OfficeRepositoryInterface;
use App\Models\Office;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OfficeController extends Controller
{
    public function __construct(
        private readonly OfficeRepositoryInterface $officeRepo,
    ) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', Office::class);
        $search = $request->input('search');

        $offices = $this->officeRepo->getAllPaginated($search);

        return Inertia::render('offices/index', [
            'offices' => $offices,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Office::class);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:offices,name',
            'code' => 'required|string|max:255|unique:offices,code',
        ]);

        $this->officeRepo->create($validated);

        return redirect()->back()->with('success', 'Office created successfully.');
    }

    public function update(Request $request, Office $office)
    {
        $this->authorize('update', $office);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:offices,name,' . $office->id,
            'code' => 'required|string|max:255|unique:offices,code,' . $office->id,
        ]);

        $this->officeRepo->update($office->id, $validated);

        return redirect()->back()->with('success', 'Office updated successfully.');
    }

    public function destroy(Office $office)
    {
        $this->authorize('delete', $office);

        if ($this->officeRepo->hasEmployees($office->id)) {
            return redirect()->back()->with('error', 'Cannot delete office that has employees assigned.');
        }

        $this->officeRepo->delete($office->id);

        return redirect()->back()->with('success', 'Office deleted successfully.');
    }
}
