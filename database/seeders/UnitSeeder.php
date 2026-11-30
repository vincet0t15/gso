<?php

namespace Database\Seeders;

use App\Models\Unit;
use Illuminate\Database\Seeder;

class UnitSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            ['name' => 'Unit', 'abbreviation' => 'unit', 'description' => 'Single unit'],
            ['name' => 'Piece', 'abbreviation' => 'pc', 'description' => 'Single piece'],
            ['name' => 'Set', 'abbreviation' => 'set', 'description' => 'Set of items'],
            ['name' => 'Ream', 'abbreviation' => 'ream', 'description' => 'Ream of paper'],
            ['name' => 'Box', 'abbreviation' => 'box', 'description' => 'Box'],
            ['name' => 'Pair', 'abbreviation' => 'pair', 'description' => 'Pair'],
            ['name' => 'Lot', 'abbreviation' => 'lot', 'description' => 'Lot'],
            ['name' => 'Roll', 'abbreviation' => 'roll', 'description' => 'Roll'],
        ];

        foreach ($items as $item) {
            Unit::updateOrCreate(['name' => $item['name']], array_merge($item, ['created_by' => 1]));
        }
    }
}
