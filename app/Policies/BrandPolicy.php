<?php

namespace App\Policies;

use App\Models\Brand;
use App\Models\User;

class BrandPolicy
{
    public function viewAny(User $user): bool { return $user->hasPermissionTo('brands.view'); }
    public function view(User $user, Brand $m): bool { return $user->hasPermissionTo('brands.view'); }
    public function create(User $user): bool { return $user->hasPermissionTo('brands.create'); }
    public function update(User $user, Brand $m): bool { return $user->hasPermissionTo('brands.edit'); }
    public function delete(User $user, Brand $m): bool { return $user->hasPermissionTo('brands.delete'); }
    public function restore(User $user, Brand $m): bool { return $user->hasPermissionTo('brands.edit'); }
    public function forceDelete(User $user, Brand $m): bool { return $user->hasPermissionTo('brands.delete'); }
}
