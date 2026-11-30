<?php

namespace App\Policies;

use App\Models\Unit;
use App\Models\User;

class UnitPolicy
{
    public function viewAny(User $user): bool { return $user->hasPermissionTo('Units.view'); }
    public function view(User $user, Unit $m): bool { return $user->hasPermissionTo('Units.view'); }
    public function create(User $user): bool { return $user->hasPermissionTo('Units.create'); }
    public function update(User $user, Unit $m): bool { return $user->hasPermissionTo('Units.edit'); }
    public function delete(User $user, Unit $m): bool { return $user->hasPermissionTo('Units.delete'); }
    public function restore(User $user, Unit $m): bool { return $user->hasPermissionTo('Units.edit'); }
    public function forceDelete(User $user, Unit $m): bool { return $user->hasPermissionTo('Units.delete'); }
}
