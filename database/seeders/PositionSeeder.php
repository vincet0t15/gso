<?php

namespace Database\Seeders;

use App\Models\Position;
use Illuminate\Database\Seeder;

class PositionSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            ['name' => 'General Services Officer', 'description' => 'Heads the General Services Office'],
            ['name' => 'Supply Officer', 'description' => 'Manages supplies and materials'],
            ['name' => 'Property Custodian', 'description' => 'Custodian of government property'],
            ['name' => 'Administrative Aide', 'description' => 'Administrative support staff'],
            ['name' => 'Driver', 'description' => 'Government vehicle driver'],
            ['name' => 'Maintenance Worker', 'description' => 'Maintenance and repair worker'],
            ['name' => 'Clerk', 'description' => 'Clerical support'],
            ['name' => 'Warehouseman', 'description' => 'Warehouse and storage staff'],
        ];

        foreach ($items as $item) {
            Position::updateOrCreate(['name' => $item['name']], array_merge($item, ['created_by' => 1]));
        }
    }
}
