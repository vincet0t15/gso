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
                'description' => 'Ink tank printer for office use; A4/A3 capable; print/scan/copy/fax.',
                'is_bundle' => false,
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
                'is_bundle' => false,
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
                'is_bundle' => false,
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
                'is_bundle' => false,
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
                'is_bundle' => false,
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
                'is_bundle' => false,
                'is_active' => true,
            ],
        ];

        foreach ($items as $item) {
            Item::updateOrCreate(['name' => $item['name']], array_merge($item, ['created_by' => 1]));
        }

        $this->seedComputerSet($brand, $model, $cat, $cls, $unit);
    }

    private function seedComputerSet($brand, $model, $cat, $cls, $unit): void
    {
        $components = [
            [
                'name' => 'System Unit - Acer Veriton',
                'brand_id' => $brand('Acer') ?? Brand::updateOrCreate(['name' => 'Acer'], ['description' => 'Computer brand', 'created_by' => 1])->id,
                'model_id' => $model('Desktop Computer'),
                'category_id' => $cat('ICT Equipment'),
                'classification_id' => $cls('PPE'),
                'unit_id' => $unit('Unit'),
                'description' => 'Desktop system unit; i5/8GB/256GB SSD (sample specs).',
                'is_bundle' => false,
                'is_active' => true,
                'qty' => 1,
            ],
            [
                'name' => 'LED Monitor 21.5-inch - Acer',
                'brand_id' => $brand('Acer') ?? Brand::where('name', 'Acer')->value('id'),
                'model_id' => ItemModel::updateOrCreate(['name' => 'Monitor'], ['description' => 'Computer monitor', 'created_by' => 1])->id,
                'category_id' => $cat('ICT Equipment'),
                'classification_id' => $cls('PPE'),
                'unit_id' => $unit('Unit'),
                'description' => '21.5-inch LED monitor.',
                'is_bundle' => false,
                'is_active' => true,
                'qty' => 1,
            ],
            [
                'name' => 'USB Keyboard - Generic',
                'brand_id' => Brand::updateOrCreate(['name' => 'Generic'], ['description' => 'Generic/unbranded item', 'created_by' => 1])->id,
                'model_id' => ItemModel::updateOrCreate(['name' => 'Keyboard'], ['description' => 'Computer keyboard', 'created_by' => 1])->id,
                'category_id' => $cat('ICT Equipment'),
                'classification_id' => $cls('Semi-Expendable'),
                'unit_id' => $unit('Piece'),
                'description' => 'Standard USB keyboard.',
                'is_bundle' => false,
                'is_active' => true,
                'qty' => 1,
            ],
            [
                'name' => 'USB Mouse - Generic',
                'brand_id' => Brand::where('name', 'Generic')->value('id'),
                'model_id' => ItemModel::updateOrCreate(['name' => 'Mouse'], ['description' => 'Computer mouse', 'created_by' => 1])->id,
                'category_id' => $cat('ICT Equipment'),
                'classification_id' => $cls('Semi-Expendable'),
                'unit_id' => $unit('Piece'),
                'description' => 'Standard USB optical mouse.',
                'is_bundle' => false,
                'is_active' => true,
                'qty' => 1,
            ],
        ];

        $sync = [];
        foreach ($components as $component) {
            $qty = $component['qty'];
            unset($component['qty']);
            $record = Item::updateOrCreate(['name' => $component['name']], array_merge($component, ['created_by' => 1]));
            $sync[$record->id] = ['quantity' => $qty];
        }

        $bundle = Item::updateOrCreate(
            ['name' => 'Computer Desktop Set - 1 Set'],
            [
                'brand_id' => $brand('Acer') ?? Brand::where('name', 'Acer')->value('id'),
                'model_id' => $model('Desktop Computer'),
                'category_id' => $cat('ICT Equipment'),
                'classification_id' => $cls('PPE'),
                'unit_id' => $unit('Set'),
                'description' => '1 complete computer desktop set. Bundle template; components are registered individually during receiving/property registration.',
                'is_bundle' => true,
                'is_active' => true,
                'created_by' => 1,
            ]
        );

        $bundle->bundleComponents()->sync($sync);
    }
}
