<?php

namespace Database\Seeders;

use App\Models\Oem;
use Illuminate\Database\Seeder;

class OemSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            ['name' => 'National Bookstore', 'description' => 'Office supplies supplier'],
            ['name' => 'Octagon Computer', 'description' => 'IT equipment supplier'],
            ['name' => 'SM Appliance Center', 'description' => 'Appliance supplier'],
            ['name' => 'Wilcon Depot', 'description' => 'Hardware and construction materials'],
            ['name' => 'Office Warehouse', 'description' => 'Office furniture supplier'],
            ['name' => 'Puregold', 'description' => 'General merchandise supplier'],
        ];

        foreach ($items as $item) {
            Oem::updateOrCreate(['name' => $item['name']], array_merge($item, ['created_by' => 1]));
        }
    }
}
