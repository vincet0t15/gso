<?php

namespace Database\Seeders;

use App\Models\ItemType;
use Illuminate\Database\Seeder;

class TypeSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            ['name' => 'Office Supplies', 'description' => 'Consumable office supplies'],
            ['name' => 'IT Equipment', 'description' => 'Information technology equipment'],
            ['name' => 'Furniture', 'description' => 'Office furniture and fixtures'],
            ['name' => 'Appliances', 'description' => 'Electrical appliances'],
            ['name' => 'Vehicles', 'description' => 'Government vehicles'],
            ['name' => 'Machinery', 'description' => 'Heavy machinery and equipment'],
            ['name' => 'Janitorial Supplies', 'description' => 'Cleaning and janitorial materials'],
        ];

        foreach ($items as $item) {
            ItemType::updateOrCreate(['name' => $item['name']], array_merge($item, ['created_by' => 1]));
        }
    }
}
