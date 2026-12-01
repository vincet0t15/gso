<?php

namespace App\Http\Controllers;

use App\Contracts\Repositories\ItemRepositoryInterface;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Classification;
use App\Models\Item;
use App\Models\ItemAttachment;
use App\Models\ItemImage;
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
        ];
    }

    public function index(Request $request)
    {
        $this->authorize('viewAny', Item::class);
        $filters = [
            'search' => $request->input('search'),
            'brand_id' => $request->input('brand_id'),
            'category_id' => $request->input('category_id'),
            'classification_id' => $request->input('classification_id'),
            'is_active' => $request->input('is_active'),
            'trashed' => $request->boolean('trashed'),
        ];
        $items = $this->repo->getAllPaginated($filters);
        return Inertia::render('items/index', array_merge([
            'items' => $items,
            'filters' => $filters,
        ], $this->masterData()));
    }

    public function show(Item $item)
    {
        $this->authorize('view', $item);
        $item->load(['brand', 'model', 'category', 'classification', 'unit', 'bundleComponents:id,name', 'images', 'attachments']);
        return Inertia::render('items/show', array_merge([
            'item' => $item,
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
        $item->load(['bundleComponents:id,name', 'images', 'attachments']);
        return Inertia::render('items/edit', array_merge([
            'item' => $item,
        ], $this->masterData()));
    }

    public function store(Request $request)
    {
        $this->authorize('create', Item::class);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:items,name',
            'brand_id' => 'nullable|exists:brands,id',
            'model_id' => 'nullable|exists:models,id',
            'category_id' => 'nullable|exists:categories,id',
            'classification_id' => 'nullable|exists:classifications,id',
            'unit_id' => 'nullable|exists:units,id',
            'description' => 'nullable|string',
            'image' => 'nullable|image|max:2048',
            'images' => 'nullable|array|max:10',
            'images.*' => 'image|max:2048',
            'attachments' => 'nullable|array|max:10',
            'attachments.*' => 'file|max:10240',
            'is_bundle' => 'boolean',
            'is_active' => 'boolean',
            'bundle_components' => 'nullable|array|required_if:is_bundle,true|min:1',
            'bundle_components.*.component_item_id' => 'required|distinct|exists:items,id',
            'bundle_components.*.quantity' => 'required|integer|min:1',
        ]);
        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')->store('items', 'public');
        }
        unset($validated['images'], $validated['attachments']);
        $item = $this->repo->create($validated);
        $this->storeFiles($item, $request);
        return redirect()->back()->with('success', 'Item created successfully.');
    }

    public function update(Request $request, Item $item)
    {
        $this->authorize('update', $item);
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:items,name,' . $item->id,
            'brand_id' => 'nullable|exists:brands,id',
            'model_id' => 'nullable|exists:models,id',
            'category_id' => 'nullable|exists:categories,id',
            'classification_id' => 'nullable|exists:classifications,id',
            'unit_id' => 'nullable|exists:units,id',
            'description' => 'nullable|string',
            'image' => 'nullable|image|max:2048',
            'images' => 'nullable|array|max:10',
            'images.*' => 'image|max:2048',
            'attachments' => 'nullable|array|max:10',
            'attachments.*' => 'file|max:10240',
            'is_bundle' => 'boolean',
            'is_active' => 'boolean',
            'bundle_components' => 'nullable|array|required_if:is_bundle,true|min:1',
            'bundle_components.*.component_item_id' => 'required|distinct|exists:items,id',
            'bundle_components.*.quantity' => 'required|integer|min:1',
        ]);
        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')->store('items', 'public');
        }
        unset($validated['images'], $validated['attachments']);
        $this->repo->update($item->id, $validated);
        $this->storeFiles($item, $request);
        return redirect()->back()->with('success', 'Item updated successfully.');
    }

    public function destroy(Item $item)
    {
        $this->authorize('delete', $item);
        $this->repo->delete($item->id);
        return redirect()->back()->with('success', 'Item deleted successfully.');
    }

    private function storeFiles(Item $item, Request $request): void
    {
        if ($request->hasFile('images')) {
            $sort = $item->images()->max('sort_order') ?? 0;
            foreach ($request->file('images') as $file) {
                $path = $file->store("items/{$item->id}/images", 'public');
                $item->images()->create(['path' => $path, 'sort_order' => ++$sort]);
            }
        }
        if ($request->hasFile('attachments')) {
            foreach ($request->file('attachments') as $file) {
                $item->attachments()->create([
                    'path' => $file->store("items/{$item->id}/attachments", 'public'),
                    'original_name' => $file->getClientOriginalName(),
                    'mime_type' => $file->getClientMimeType(),
                    'size' => $file->getSize(),
                ]);
            }
        }
    }

    public function destroyImage(Item $item, ItemImage $image)
    {
        $this->authorize('update', $item);
        if ($image->item_id !== $item->id) abort(404);
        \Illuminate\Support\Facades\Storage::disk('public')->delete($image->path);
        $image->delete();
        return redirect()->back()->with('success', 'Image removed.');
    }

    public function destroyAttachment(Item $item, ItemAttachment $attachment)
    {
        $this->authorize('update', $item);
        if ($attachment->item_id !== $item->id) abort(404);
        \Illuminate\Support\Facades\Storage::disk('public')->delete($attachment->path);
        $attachment->delete();
        return redirect()->back()->with('success', 'Attachment removed.');
    }

    public function restore(int $id)
    {
        $this->authorize('delete', Item::class);
        $this->repo->restore($id);
        return redirect()->back()->with('success', 'Item restored successfully.');
    }

    public function checkName(Request $request)
    {
        $this->authorize('viewAny', Item::class);
        $name = (string) $request->input('name', '');
        $exclude = $request->input('exclude_id');
        $exists = Item::withTrashed()
            ->where('name', $name)
            ->when($exclude, fn ($q) => $q->where('id', '!=', $exclude))
            ->exists();
        return response()->json(['exists' => $exists]);
    }

    public function importPage()
    {
        $this->authorize('create', Item::class);
        return Inertia::render('items/import', $this->masterData());
    }

    public function import(Request $request)
    {
        $this->authorize('create', Item::class);
        $request->validate([
            'file' => 'required|file|mimes:csv,txt|max:5120',
        ]);

        $file = $request->file('file');
        $handle = fopen($file->getRealPath(), 'r');
        if ($handle === false) {
            return redirect()->back()->with('error', 'Unable to read the uploaded file.');
        }

        $header = fgetcsv($handle);
        if ($header === false) {
            fclose($handle);
            return redirect()->back()->with('error', 'Empty CSV file.');
        }
        $header = array_map(fn ($h) => strtolower(trim((string) $h)), $header);

        $created = 0;
        $errors = [];
        $rowNumber = 1;
        while (($row = fgetcsv($handle)) !== false) {
            $rowNumber++;
            if (count(array_filter($row, fn ($v) => trim((string) $v) !== '')) === 0) {
                continue;
            }
            $data = [];
            foreach ($header as $i => $key) {
                $data[$key] = isset($row[$i]) ? trim((string) $row[$i]) : null;
            }

            $name = $data['name'] ?? '';
            if ($name === '') {
                $errors[] = "Row {$rowNumber}: name is required.";
                continue;
            }

            try {
                $brandId = $this->resolveMasterId(Brand::class, $data['brand'] ?? null);
                $modelId = $this->resolveMasterId(ItemModel::class, $data['model'] ?? null);
                $categoryId = $this->resolveMasterId(Category::class, $data['category'] ?? null);
                $classificationId = $this->resolveMasterId(Classification::class, $data['classification'] ?? null);
                $unitId = $this->resolveMasterId(Unit::class, $data['unit'] ?? null);

                $isBundle = in_array(strtolower((string) ($data['is_bundle'] ?? '')), ['1', 'true', 'yes'], true);

                $this->repo->create([
                    'name' => $name,
                    'brand_id' => $brandId,
                    'model_id' => $modelId,
                    'category_id' => $categoryId,
                    'classification_id' => $classificationId,
                    'unit_id' => $unitId,
                    'description' => $data['description'] ?? null,
                    'is_bundle' => $isBundle,
                    'is_active' => true,
                    'bundle_components' => [],
                ]);
                $created++;
            } catch (\Throwable $e) {
                $errors[] = "Row {$rowNumber} ({$name}): " . $e->getMessage();
            }
        }
        fclose($handle);

        return redirect()->back()->with('import_result', [
            'created' => $created,
            'errors' => $errors,
        ]);
    }

    private function resolveMasterId(string $model, ?string $name): ?int
    {
        if ($name === null || trim($name) === '') {
            return null;
        }
        $name = trim($name);
        $record = $model::whereRaw('LOWER(name) = ?', [strtolower($name)])->first();
        if ($record) {
            return $record->id;
        }
        $record = $model::create(['name' => $name, 'created_by' => auth()->id()]);
        return $record->id;
    }

    public function componentOptions(Request $request)
    {
        $this->authorize('viewAny', Item::class);
        $search = $request->input('search');
        $exclude = collect(explode(',', (string) $request->input('exclude', '')))
            ->filter()->map(fn ($v) => (int) $v)->all();

        $items = Item::query()
            ->where('is_bundle', false)
            ->when($exclude, fn ($q) => $q->whereNotIn('id', $exclude))
            ->when($search, fn ($q, $s) => $q->where('name', 'like', "%{$s}%"))
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString()
            ->through(fn ($i) => ['id' => $i->id, 'name' => $i->name]);

        return response()->json($items);
    }
}
