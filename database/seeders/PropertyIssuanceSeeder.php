<?php

namespace Database\Seeders;

use App\Models\Office;
use App\Models\Property;
use App\Models\PropertyIssuance;
use App\Models\PropertyIssuanceItem;
use Illuminate\Database\Seeder;

class PropertyIssuanceSeeder extends Seeder
{
    public function run(): void
    {
        $property = fn (string $pn) => Property::where('property_number', $pn)->first();
        $office = fn (string $code) => Office::where('code', $code)->value('id');

        $issuances = [
            [
                'property_numbers' => ['PPE-2026-0001'],
                'office_code' => 'MO',
                'accountable_officer' => 'Maria S. Santos',
                'document_type' => 'PAR',
                'fund_cluster' => '01',
                'entity_name' => 'Municipality of Sample',
                'pmd_representative' => 'Juan D. Dela Cruz',
                'pmd_position' => 'Property Officer',
                'remarks' => 'Issued for office use.',
            ],
            [
                'property_numbers' => ['SEP-2026-0001'],
                'office_code' => 'MO',
                'accountable_officer' => 'Maria S. Santos',
                'document_type' => 'ICS',
                'fund_cluster' => '01',
                'entity_name' => 'Municipality of Sample',
                'pmd_representative' => 'Juan D. Dela Cruz',
                'pmd_position' => 'Property Officer',
                'remarks' => 'Semi-expendable; issued with printer workstation.',
            ],
        ];

        foreach ($issuances as $row) {
            $props = collect($row['property_numbers'])->map(fn ($pn) => $property($pn))->filter()->values();
            if ($props->isEmpty()) continue;

            $number = (new \App\Repositories\PropertyIssuanceRepository(new \App\Models\PropertyIssuance()))
                ->generateDocumentNumber($row['document_type']);

            $issuance = PropertyIssuance::updateOrCreate(
                ['document_number' => $number],
                [
                    'office_id' => $office($row['office_code']),
                    'document_type' => $row['document_type'],
                    'document_number' => $number,
                    'issued_at' => now()->toDateString(),
                    'accountable_officer' => $row['accountable_officer'],
                    'fund_cluster' => $row['fund_cluster'],
                    'entity_name' => $row['entity_name'],
                    'pmd_representative' => $row['pmd_representative'],
                    'pmd_position' => $row['pmd_position'],
                    'remarks' => $row['remarks'],
                    'issued_by' => 1,
                    'created_by' => 1,
                ]
            );

            foreach ($props as $prop) {
                PropertyIssuanceItem::updateOrCreate(
                    ['issuance_id' => $issuance->id, 'property_id' => $prop->id],
                    ['quantity' => 1]
                );
            }
        }
    }
}
