<?php

namespace App\Contracts\Repositories;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

interface PropertyIssuanceRepositoryInterface
{
    public function getAllPaginated(array $filters = [], int $perPage = 50): LengthAwarePaginator;
    public function findById(int $id): ?Model;
    public function create(array $data): Model;
    public function update(int $id, array $data): Model;
    public function delete(int $id): bool;
    public function cancel(int $id, ?string $reason = null): Model;
    public function generateDocumentNumber(string $type): string;
}
