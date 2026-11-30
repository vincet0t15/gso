<?php

namespace Database\Seeders;

use App\Models\Brand;
use Illuminate\Database\Seeder;

class BrandSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            ['name' => 'Lenovo', 'description' => 'Computer and electronics brand'],
            ['name' => 'HP', 'description' => 'Hewlett-Packard equipment'],
            ['name' => 'Dell', 'description' => 'Dell computers and accessories'],
            ['name' => 'Epson', 'description' => 'Printers and projectors'],
            ['name' => 'Brother', 'description' => 'Printers and office equipment'],
            ['name' => 'Steelcase', 'description' => 'Office furniture brand'],
            ['name' => 'Carrier', 'description' => 'Air conditioning brand'],
            ['name' => 'Honda', 'description' => 'Generator and engine brand'],
        ];

        foreach ($items as $item) {
            Brand::updateOrCreate(['name' => $item['name']], array_merge($item, ['created_by' => 1]));
        }
    }
}
