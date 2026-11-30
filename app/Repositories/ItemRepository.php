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
            ->with(['brand', 'model', 'category', 'classification', 'unit'])
            ->when($search, function ($query, $search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            })
            ->paginate($perPage)
            ->withQueryString();
    }

    public function findById(int $id): ?Model
    {
        return $this->model->with(['brand', 'model', 'category', 'classification', 'unit'])->find($id);
    }

    public function create(array $data): Model
    {
        return $this->model->create($data);
    }

    public function update(int $id, array $data): Model
    {
        $m = $this->model->findOrFail($id);
        $m->update($data);
        return $m;
    }

    public function delete(int $id): bool
    {
        $m = $this->model->findOrFail($id);
        return $m->delete();
    }

    public function getAll(): Collection
    {
        return $this->model->with(['brand', 'model', 'category', 'classification', 'unit'])->orderBy('name')->get();
    }
}
