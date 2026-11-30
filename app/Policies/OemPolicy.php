<?php

namespace App\Policies;

use App\Models\Oem;
use App\Models\User;

class OemPolicy
{
    public function viewAny(User $user): bool { return $user->hasPermissionTo('oems.view'); }
    public function view(User $user, Oem $m): bool { return $user->hasPermissionTo('oems.view'); }
    public function create(User $user): bool { return $user->hasPermissionTo('oems.create'); }
    public function update(User $user, Oem $m): bool { return $user->hasPermissionTo('oems.edit'); }
    public function delete(User $user, Oem $m): bool { return $user->hasPermissionTo('oems.delete'); }
    public function restore(User $user, Oem $m): bool { return $user->hasPermissionTo('oems.edit'); }
    public function forceDelete(User $user, Oem $m): bool { return $user->hasPermissionTo('oems.delete'); }
}
