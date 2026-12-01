<?php

namespace Database\Seeders;

use App\Models\Item;
use App\Models\Property;
use Illuminate\Database\Seeder;

class PropertySeeder extends Seeder
{
    public function run(): void
    {
        $item = fn (string $n) => Item::where('name', $n)->first();

        $properties = [
            [
                'property_number' => 'PPE-2026-0001',
                'serial_number' => 'EPS5290-2026-0001',
                'item_name' => 'Epson L5290 Ink Tank Printer',
                'acquisition_date' => '2026-01-15',
                'acquisition_cost' => 18500.00,
                'acquisition_mode' => 'purchase',
                'fund_source' => 'General Fund - Capital Outlay',
                'po_number' => 'PO-2026-0012',
                'dr_number' => 'DR-2026-0031',
                'invoice_number' => 'INV-2026-0087',
                'supplier' => 'ABC Computer Sales',
                'useful_life' => 5,
                'status' => 'serviceable',
                'remarks' => 'Registered upon delivery; pending issuance.',
            ],
            [
                'property_number' => 'PPE-2026-0002',
                'serial_number' => 'DELL-OPT-2026-0456',
                'item_name' => 'Dell OptiPlex Desktop Computer',
                'acquisition_date' => '2026-02-03',
                'acquisition_cost' => 32500.00,
                'acquisition_mode' => 'purchase',
                'fund_source' => 'General Fund - Capital Outlay',
                'po_number' => 'PO-2026-0018',
                'dr_number' => 'DR-2026-0042',
                'invoice_number' => 'INV-2026-0101',
                'supplier' => 'Metro IT Solutions',
                'useful_life' => 5,
                'status' => 'serviceable',
                'remarks' => 'Registered upon delivery; pending issuance.',
            ],
            [
                'property_number' => 'PPE-2026-0003',
                'serial_number' => 'HP15S-2026-0789',
                'item_name' => 'HP Laptop 15s',
                'acquisition_date' => '2026-02-20',
                'acquisition_cost' => 42900.00,
                'acquisition_mode' => 'purchase',
                'fund_source' => 'General Fund - Capital Outlay',
                'po_number' => 'PO-2026-0021',
                'dr_number' => 'DR-2026-0049',
                'invoice_number' => 'INV-2026-0115',
                'supplier' => 'Metro IT Solutions',
                'useful_life' => 5,
                'status' => 'serviceable',
                'remarks' => 'Registered upon delivery; pending issuance.',
            ],
            [
                'property_number' => 'SEP-2026-0001',
                'serial_number' => 'KB-2026-0001',
                'item_name' => 'USB Keyboard - Generic',
                'acquisition_date' => '2026-01-15',
                'acquisition_cost' => 450.00,
                'acquisition_mode' => 'purchase',
                'fund_source' => 'General Fund - MOOE',
                'po_number' => 'PO-2026-0012',
                'dr_number' => 'DR-2026-0031',
                'invoice_number' => 'INV-2026-0087',
                'supplier' => 'ABC Computer Sales',
                'useful_life' => 3,
                'status' => 'serviceable',
                'remarks' => 'Semi-expendable; registered upon delivery.',
            ],
            [
                'property_number' => 'PPE-2026-0004',
                'serial_number' => null,
                'item_name' => 'Ergonomic Office Chair',
                'acquisition_date' => '2026-03-05',
                'acquisition_cost' => 6500.00,
                'acquisition_mode' => 'purchase',
                'fund_source' => 'General Fund - Capital Outlay',
                'po_number' => 'PO-2026-0027',
                'dr_number' => 'DR-2026-0060',
                'invoice_number' => 'INV-2026-0130',
                'supplier' => 'Comfort Furniture Trading',
                'useful_life' => 10,
                'status' => 'serviceable',
                'remarks' => 'Registered upon delivery; pending issuance.',
            ],
        ];

        foreach ($properties as $row) {
            $catalogItem = $item($row['item_name']);
            if (! $catalogItem) {
                continue;
            }

            Property::updateOrCreate(
                ['property_number' => $row['property_number']],
                [
                    'serial_number' => $row['serial_number'],
                    'item_id' => $catalogItem->id,
                    'classification_id' => $catalogItem->classification_id,
                    'description' => $catalogItem->description,
                    'acquisition_date' => $row['acquisition_date'],
                    'acquisition_cost' => $row['acquisition_cost'],
                    'acquisition_mode' => $row['acquisition_mode'],
                    'fund_source' => $row['fund_source'],
                    'po_number' => $row['po_number'],
                    'dr_number' => $row['dr_number'],
                    'invoice_number' => $row['invoice_number'],
                    'supplier' => $row['supplier'],
                    'useful_life' => $row['useful_life'],
                    'status' => $row['status'],
                    'remarks' => $row['remarks'],
                    'created_by' => 1,
                ]
            );
        }
    }
}
