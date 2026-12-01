<?php

namespace App\Repositories;

use App\Contracts\Repositories\PropertyIssuanceRepositoryInterface;
use App\Models\PropertyIssuance;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

class PropertyIssuanceRepository implements PropertyIssuanceRepositoryInterface
{
    public function __construct(protected PropertyIssuance $model) {}

    public function getAllPaginated(array $filters = [], int $perPage = 50): LengthAwarePaginator
    {
        $search = $filters['search'] ?? null;

        return $this->model->query()
            ->with(['items.property.item:id,name', 'items.property.classification:id,name', 'office:id,name,code'])
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('document_number', 'like', "%{$search}%")
                        ->orWhere('accountable_officer', 'like', "%{$search}%")
                        ->orWhereHas('items.property', fn ($p) => $p->where('property_number', 'like', "%{$search}%"));
                });
            })
            ->when($filters['document_type'] ?? null, fn ($q, $v) => $q->where('document_type', $v))
            ->when($filters['office_id'] ?? null, fn ($q, $v) => $q->where('office_id', $v))
            ->when($filters['cancelled'] ?? null, fn ($q, $v) => $v ? $q->whereNotNull('cancelled_at') : $q->whereNull('cancelled_at'))
            ->orderByDesc('issued_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function findById(int $id): ?Model
    {
        return $this->model->with(['items.property.item', 'items.property.classification', 'items.property.unit', 'office', 'issuedBy', 'createdBy'])->find($id);
    }

    public function create(array $data): Model
    {
        if (empty($data['document_number'])) {
            $data['document_number'] = $this->generateDocumentNumber($data['document_type'] ?? 'PAR');
        }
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
        return $this->model->findOrFail($id)->delete();
    }

    public function cancel(int $id, ?string $reason = null): Model
    {
        $m = $this->model->findOrFail($id);
        $m->update([
            'cancelled_at' => now(),
            'cancellation_reason' => $reason,
        ]);
        return $m;
    }

    public function generateDocumentNumber(string $type): string
    {
        $prefix = $type === 'ICS' ? 'ICS' : 'PAR';
        $year = now()->format('Y');
        $base = "{$prefix}-{$year}-";

        $last = $this->model->withTrashed()
            ->where('document_number', 'like', "{$base}%")
            ->orderByDesc('document_number')
            ->value('document_number');

        $sequence = $last ? ((int) substr($last, strlen($base))) + 1 : 1;

        do {
            $candidate = $base . str_pad((string) $sequence, 4, '0', STR_PAD_LEFT);
            $sequence++;
        } while ($this->model->withTrashed()->where('document_number', $candidate)->exists());

        return $candidate;
    }
}
