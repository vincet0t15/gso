<?php

namespace App\Policies;

use App\Models\Property;
use App\Models\User;

class PropertyPolicy
{
    public function viewAny(User $user): bool { return $user->hasPermissionTo('properties.view'); }
    public function view(User $user, Property $m): bool { return $user->hasPermissionTo('properties.view'); }
    public function create(User $user): bool { return $user->hasPermissionTo('properties.create'); }
    public function update(User $user, Property $m): bool { return $user->hasPermissionTo('properties.edit'); }
    public function delete(User $user, Property $m): bool { return $user->hasPermissionTo('properties.delete'); }
    public function restore(User $user, Property $m): bool { return $user->hasPermissionTo('properties.edit'); }
    public function forceDelete(User $user, Property $m): bool { return $user->hasPermissionTo('properties.delete'); }
}
