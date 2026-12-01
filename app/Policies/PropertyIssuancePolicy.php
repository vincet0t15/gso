<?php

namespace App\Policies;

use App\Models\PropertyIssuance;
use App\Models\User;

class PropertyIssuancePolicy
{
    public function viewAny(User $user): bool { return $user->hasPermissionTo('issuances.view'); }
    public function view(User $user, PropertyIssuance $m): bool { return $user->hasPermissionTo('issuances.view'); }
    public function create(User $user): bool { return $user->hasPermissionTo('issuances.create'); }
    public function update(User $user, PropertyIssuance $m): bool { return $user->hasPermissionTo('issuances.edit'); }
    public function delete(User $user, PropertyIssuance $m): bool { return $user->hasPermissionTo('issuances.delete'); }
    public function restore(User $user, PropertyIssuance $m): bool { return $user->hasPermissionTo('issuances.edit'); }
    public function forceDelete(User $user, PropertyIssuance $m): bool { return $user->hasPermissionTo('issuances.delete'); }
}
