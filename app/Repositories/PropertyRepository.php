<?php

namespace App\Repositories;

use App\Contracts\Repositories\PropertyRepositoryInterface;
use App\Models\Classification;
use App\Models\Property;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

class PropertyRepository implements PropertyRepositoryInterface
{
    public function __construct(protected Property $model) {}

    public function getAllPaginated(array $filters = [], int $perPage = 50): LengthAwarePaginator
    {
        $search = $filters['search'] ?? null;

        return $this->model->query()
            ->with(['item:id,name', 'classification:id,name'])
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('property_number', 'like', "%{$search}%")
                        ->orWhere('serial_number', 'like', "%{$search}%")
                        ->orWhereHas('item', fn ($i) => $i->where('name', 'like', "%{$search}%"));
                });
            })
            ->when($filters['classification_id'] ?? null, fn ($q, $classification) => $q->where('classification_id', $classification))
            ->when($filters['status'] ?? null, fn ($q, $status) => $q->where('status', $status))
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function findById(int $id): ?Model
    {
        return $this->model->with(['item', 'classification'])->find($id);
    }

    public function create(array $data): Model
    {
        if (empty($data['property_number'])) {
            $data['property_number'] = $this->generatePropertyNumber($data['classification_id'] ?? null);
        }

        return $this->model->create($data);
    }

    public function update(int $id, array $data): Model
    {
        $property = $this->model->findOrFail($id);
        $property->update($data);

        return $property;
    }

    public function delete(int $id): bool
    {
        return $this->model->findOrFail($id)->delete();
    }

    public function getAll(): Collection
    {
        return $this->model->with(['item:id,name', 'classification:id,name'])
            ->orderByDesc('id')
            ->get();
    }

    /**
     * Build an LGU-style property number: PREFIX-YEAR-SEQUENCE (e.g. PPE-2026-0001).
     */
    public function generatePropertyNumber(?int $classificationId = null): string
    {
        $prefix = 'PROP';

        if ($classificationId) {
            $name = strtolower((string) Classification::whereKey($classificationId)->value('name'));

            if (str_contains($name, 'semi')) {
                $prefix = 'SEP';
            } elseif (str_contains($name, 'ppe') || str_contains($name, 'property')) {
                $prefix = 'PPE';
            }
        }

        $year = now()->format('Y');
        $base = "{$prefix}-{$year}-";

        $last = $this->model->withTrashed()
            ->where('property_number', 'like', "{$base}%")
            ->orderByDesc('property_number')
            ->value('property_number');

        $sequence = $last ? ((int) substr($last, strlen($base))) + 1 : 1;

        do {
            $candidate = $base.str_pad((string) $sequence, 4, '0', STR_PAD_LEFT);
            $sequence++;
        } while ($this->model->withTrashed()->where('property_number', $candidate)->exists());

        return $candidate;
    }
}
