<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            ['name' => 'ICT Equipment', 'description' => 'Information and communication technology equipment'],
            ['name' => 'Office Equipment', 'description' => 'General office equipment'],
            ['name' => 'Furniture and Fixtures', 'description' => 'Office furniture and fixtures'],
            ['name' => 'Medical Equipment', 'description' => 'Medical and health equipment'],
            ['name' => 'Communication Equipment', 'description' => 'Communication devices'],
            ['name' => 'Motor Vehicles', 'description' => 'Government vehicles'],
            ['name' => 'Tools and Equipment', 'description' => 'Tools and general equipment'],
            ['name' => 'Janitorial Supplies', 'description' => 'Cleaning and janitorial materials'],
        ];

        foreach ($items as $item) {
            Category::updateOrCreate(['name' => $item['name']], array_merge($item, ['created_by' => 1]));
        }
    }
}
