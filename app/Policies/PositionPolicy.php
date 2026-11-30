<?php

namespace App\Policies;

use App\Models\Position;
use App\Models\User;

class PositionPolicy
{
    public function viewAny(User $user): bool { return $user->hasPermissionTo('positions.view'); }
    public function view(User $user, Position $m): bool { return $user->hasPermissionTo('positions.view'); }
    public function create(User $user): bool { return $user->hasPermissionTo('positions.create'); }
    public function update(User $user, Position $m): bool { return $user->hasPermissionTo('positions.edit'); }
    public function delete(User $user, Position $m): bool { return $user->hasPermissionTo('positions.delete'); }
    public function restore(User $user, Position $m): bool { return $user->hasPermissionTo('positions.edit'); }
    public function forceDelete(User $user, Position $m): bool { return $user->hasPermissionTo('positions.delete'); }
}
