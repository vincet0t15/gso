<?php

namespace Database\Seeders;

use App\Models\Classification;
use Illuminate\Database\Seeder;

class ClassificationSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            ['name' => 'PPE', 'description' => 'Property, Plant and Equipment'],
            ['name' => 'Semi-Expendable', 'description' => 'Semi-expendable property'],
            ['name' => 'Consumable', 'description' => 'Consumable supplies'],
        ];

        foreach ($items as $item) {
            Classification::updateOrCreate(['name' => $item['name']], array_merge($item, ['created_by' => 1]));
        }
    }
}
