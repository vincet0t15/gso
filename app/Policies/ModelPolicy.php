<?php

namespace App\Policies;

use App\Models\ItemModel;
use App\Models\User;

class ModelPolicy
{
    public function viewAny(User $user): bool { return $user->hasPermissionTo('models.view'); }
    public function view(User $user, ItemModel $m): bool { return $user->hasPermissionTo('models.view'); }
    public function create(User $user): bool { return $user->hasPermissionTo('models.create'); }
    public function update(User $user, ItemModel $m): bool { return $user->hasPermissionTo('models.edit'); }
    public function delete(User $user, ItemModel $m): bool { return $user->hasPermissionTo('models.delete'); }
    public function restore(User $user, ItemModel $m): bool { return $user->hasPermissionTo('models.edit'); }
    public function forceDelete(User $user, ItemModel $m): bool { return $user->hasPermissionTo('models.delete'); }
}
