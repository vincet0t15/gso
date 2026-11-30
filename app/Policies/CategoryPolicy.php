<?php

namespace App\Policies;

use App\Models\Category;
use App\Models\User;

class CategoryPolicy
{
    public function viewAny(User $user): bool { return $user->hasPermissionTo('Categorys.view'); }
    public function view(User $user, Category $m): bool { return $user->hasPermissionTo('Categorys.view'); }
    public function create(User $user): bool { return $user->hasPermissionTo('Categorys.create'); }
    public function update(User $user, Category $m): bool { return $user->hasPermissionTo('Categorys.edit'); }
    public function delete(User $user, Category $m): bool { return $user->hasPermissionTo('Categorys.delete'); }
    public function restore(User $user, Category $m): bool { return $user->hasPermissionTo('Categorys.edit'); }
    public function forceDelete(User $user, Category $m): bool { return $user->hasPermissionTo('Categorys.delete'); }
}
