<?php

namespace App\Policies;

use App\Models\Item;
use App\Models\User;

class ItemPolicy
{
    public function viewAny(User $user): bool { return $user->hasPermissionTo('items.view'); }
    public function view(User $user, Item $m): bool { return $user->hasPermissionTo('items.view'); }
    public function create(User $user): bool { return $user->hasPermissionTo('items.create'); }
    public function update(User $user, Item $m): bool { return $user->hasPermissionTo('items.edit'); }
    public function delete(User $user, Item $m): bool { return $user->hasPermissionTo('items.delete'); }
    public function restore(User $user, Item $m): bool { return $user->hasPermissionTo('items.edit'); }
    public function forceDelete(User $user, Item $m): bool { return $user->hasPermissionTo('items.delete'); }
}
