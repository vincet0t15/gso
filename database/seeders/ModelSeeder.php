<?php

namespace Database\Seeders;

use App\Models\ItemModel;
use Illuminate\Database\Seeder;

class ModelSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            ['name' => 'Desktop Computer', 'description' => 'Standard desktop PC unit'],
            ['name' => 'Laptop', 'description' => 'Portable laptop computer'],
            ['name' => 'Office Chair', 'description' => 'Ergonomic office chair'],
            ['name' => 'Filing Cabinet', 'description' => 'Steel filing cabinet'],
            ['name' => 'Air Conditioner', 'description' => 'Split-type AC unit'],
            ['name' => 'Printer', 'description' => 'Laser/inkjet printer'],
            ['name' => 'Generator Set', 'description' => 'Backup power generator'],
            ['name' => 'Water Dispenser', 'description' => 'Hot and cold water dispenser'],
        ];

        foreach ($items as $item) {
            ItemModel::updateOrCreate(['name' => $item['name']], array_merge($item, ['created_by' => 1]));
        }
    }
}
