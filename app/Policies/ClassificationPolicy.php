<?php

namespace App\Policies;

use App\Models\Classification;
use App\Models\User;

class ClassificationPolicy
{
    public function viewAny(User $user): bool { return $user->hasPermissionTo('classifications.view'); }
    public function view(User $user, Classification $m): bool { return $user->hasPermissionTo('classifications.view'); }
    public function create(User $user): bool { return $user->hasPermissionTo('classifications.create'); }
    public function update(User $user, Classification $m): bool { return $user->hasPermissionTo('classifications.edit'); }
    public function delete(User $user, Classification $m): bool { return $user->hasPermissionTo('classifications.delete'); }
    public function restore(User $user, Classification $m): bool { return $user->hasPermissionTo('classifications.edit'); }
    public function forceDelete(User $user, Classification $m): bool { return $user->hasPermissionTo('classifications.delete'); }
}
