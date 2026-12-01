<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(\Database\Seeders\RoleSeeder::class);

        $password = env('ADMIN_DEFAULT_PASSWORD', '@dm1nv1nc3');
        $adminUser = User::updateOrCreate(
            ['username' => 'administrator'],
            [
                'name' => 'Zyrus Vince B. Famini',
                'password' => Hash::make($password),
                'is_active' => true,
            ]
        );

        $adminUser->syncRoles(['super admin', 'hr', 'finance', 'employee']);

        $this->call([
            \Database\Seeders\OfficeSeeder::class,
            \Database\Seeders\PositionSeeder::class,
            \Database\Seeders\ModelSeeder::class,
            \Database\Seeders\BrandSeeder::class,
            \Database\Seeders\TypeSeeder::class,
            \Database\Seeders\OemSeeder::class,
            \Database\Seeders\ClassificationSeeder::class,
            \Database\Seeders\CategorySeeder::class,
            \Database\Seeders\UnitSeeder::class,
            \Database\Seeders\ItemSeeder::class,
            \Database\Seeders\PropertySeeder::class,
            \Database\Seeders\PropertyIssuanceSeeder::class,
        ]);
    }
}
