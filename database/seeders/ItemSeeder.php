<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Classification;
use App\Models\Item;
use App\Models\ItemModel;
use App\Models\Unit;
use Illuminate\Database\Seeder;

class ItemSeeder extends Seeder
{
    public function run(): void
    {
        $brand = fn ($n) => Brand::where('name', $n)->value('id');
        $model = fn ($n) => ItemModel::where('name', $n)->value('id');
        $cat = fn ($n) => Category::where('name', $n)->value('id');
        $cls = fn ($n) => Classification::where('name', $n)->value('id');
        $unit = fn ($n) => Unit::where('name', $n)->value('id');

        $items = [
            [
                'name' => 'Epson L5290 Ink Tank Printer',
                'brand_id' => $brand('Epson'),
                'model_id' => $model('Printer'),
                'category_id' => $cat('ICT Equipment'),
                'classification_id' => $cls('PPE'),
                'unit_id' => $unit('Unit'),
                'description' => 'Ink tank printer for office use',
                'tracking_method' => 'individual',
                'is_active' => true,
            ],
            [
                'name' => 'Dell OptiPlex Desktop Computer',
                'brand_id' => $brand('Dell'),
                'model_id' => $model('Desktop Computer'),
                'category_id' => $cat('ICT Equipment'),
                'classification_id' => $cls('PPE'),
                'unit_id' => $unit('Unit'),
                'description' => 'Standard desktop computer',
                'tracking_method' => 'individual',
                'is_active' => true,
            ],
            [
                'name' => 'HP Laptop 15s',
                'brand_id' => $brand('HP'),
                'model_id' => $model('Laptop'),
                'category_id' => $cat('ICT Equipment'),
                'classification_id' => $cls('PPE'),
                'unit_id' => $unit('Unit'),
                'description' => '15-inch laptop',
                'tracking_method' => 'individual',
                'is_active' => true,
            ],
            [
                'name' => 'Ergonomic Office Chair',
                'brand_id' => $brand('Steelcase'),
                'model_id' => $model('Office Chair'),
                'category_id' => $cat('Furniture and Fixtures'),
                'classification_id' => $cls('PPE'),
                'unit_id' => $unit('Unit'),
                'description' => 'Ergonomic office chair',
                'tracking_method' => 'individual',
                'is_active' => true,
            ],
            [
                'name' => 'Bond Paper A4',
                'brand_id' => null,
                'model_id' => null,
                'category_id' => $cat('Office Equipment'),
                'classification_id' => $cls('Consumable'),
                'unit_id' => $unit('Ream'),
                'description' => 'A4 size bond paper',
                'tracking_method' => 'stock',
                'is_active' => true,
            ],
            [
                'name' => 'Ballpen (Black)',
                'brand_id' => null,
                'model_id' => null,
                'category_id' => $cat('Office Supplies'),
                'classification_id' => $cls('Consumable'),
                'unit_id' => $unit('Piece'),
                'description' => 'Black ballpen',
                'tracking_method' => 'stock',
                'is_active' => true,
            ],
        ];

        foreach ($items as $item) {
            Item::updateOrCreate(['name' => $item['name']], array_merge($item, ['created_by' => 1]));
        }
    }
}
