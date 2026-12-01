<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('property_issuance_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('issuance_id')->constrained('property_issuances')->cascadeOnDelete();
            $table->foreignId('property_id')->constrained('properties')->cascadeOnDelete();
            $table->unsignedInteger('quantity')->default(1);
            $table->text('remarks')->nullable();
            $table->timestamps();

            $table->unique(['issuance_id', 'property_id']);
        });

        // Migrate existing single-property issuances to pivot rows
        if (Schema::hasColumn('property_issuances', 'property_id')) {
            try {
                Schema::table('property_issuances', function (Blueprint $table) {
                    $table->dropForeign(['property_id']);
                });
            } catch (\Throwable $e) {
            }
            try {
                Schema::table('property_issuances', function (Blueprint $table) {
                    $table->dropIndex(['property_id']);
                });
            } catch (\Throwable $e) {
            }

            $rows = DB::table('property_issuances')
                ->whereNotNull('property_id')
                ->get(['id', 'property_id']);

            foreach ($rows as $row) {
                DB::table('property_issuance_items')->insertOrIgnore([
                    'issuance_id' => $row->id,
                    'property_id' => $row->property_id,
                    'quantity' => 1,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            Schema::table('property_issuances', function (Blueprint $table) {
                $table->dropColumn('property_id');
            });
        }
    }

    public function down(): void
    {
        Schema::table('property_issuances', function (Blueprint $table) {
            $table->foreignId('property_id')->nullable()->constrained('properties')->nullOnDelete();
        });

        $rows = DB::table('property_issuance_items')->get(['issuance_id', 'property_id']);
        foreach ($rows as $row) {
            DB::table('property_issuances')
                ->where('id', $row->issuance_id)
                ->update(['property_id' => $row->property_id]);
        }

        Schema::dropIfExists('property_issuance_items');
    }
};
