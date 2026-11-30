<?php

namespace App\Policies;

use App\Models\ItemType;
use App\Models\User;

class TypePolicy
{
    public function viewAny(User $user): bool { return $user->hasPermissionTo('types.view'); }
    public function view(User $user, ItemType $m): bool { return $user->hasPermissionTo('types.view'); }
    public function create(User $user): bool { return $user->hasPermissionTo('types.create'); }
    public function update(User $user, ItemType $m): bool { return $user->hasPermissionTo('types.edit'); }
    public function delete(User $user, ItemType $m): bool { return $user->hasPermissionTo('types.delete'); }
    public function restore(User $user, ItemType $m): bool { return $user->hasPermissionTo('types.edit'); }
    public function forceDelete(User $user, ItemType $m): bool { return $user->hasPermissionTo('types.delete'); }
}
