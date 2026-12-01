<?php

namespace App\Repositories;

use App\Contracts\Repositories\ItemRepositoryInterface;
use App\Models\Item;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

class ItemRepository implements ItemRepositoryInterface
{
    public function __construct(protected Item $model) {}

    public function getAllPaginated(?string $search = null, int $perPage = 50): LengthAwarePaginator
    {
        return $this->model->query()
            ->with(['brand', 'model', 'category', 'classification', 'unit', 'bundleComponents:id,name'])
            ->when($search, function ($query, $search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            })
            ->paginate($perPage)
            ->withQueryString();
    }

    public function findById(int $id): ?Model
    {
        return $this->model->with(['brand', 'model', 'category', 'classification', 'unit', 'bundleComponents:id,name'])->find($id);
    }

    public function create(array $data): Model
    {
        $components = $data['bundle_components'] ?? [];
        unset($data['bundle_components']);
        $item = $this->model->create($data);
        $this->syncBundleComponents($item, $components);
        return $item;
    }

    public function update(int $id, array $data): Model
    {
        $components = $data['bundle_components'] ?? [];
        unset($data['bundle_components']);
        $m = $this->model->findOrFail($id);
        $m->update($data);
        $this->syncBundleComponents($m, $components);
        return $m;
    }

    private function syncBundleComponents(Item $item, array $components): void
    {
        if (!$item->is_bundle) {
            $item->bundleComponents()->detach();
            return;
        }
        $sync = [];
        foreach ($components as $c) {
            $componentId = (int) ($c['component_item_id'] ?? 0);
            $qty = max(1, (int) ($c['quantity'] ?? 1));
            if ($componentId > 0 && $componentId !== $item->id) {
                $sync[$componentId] = ['quantity' => $qty];
            }
        }
        $item->bundleComponents()->sync($sync);
    }

    public function delete(int $id): bool
    {
        $m = $this->model->findOrFail($id);
        return $m->delete();
    }

    public function getAll(): Collection
    {
        return $this->model->with(['brand', 'model', 'category', 'classification', 'unit', 'bundleComponents:id,name'])->orderBy('name')->get();
    }
}
