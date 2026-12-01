<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('properties', 'office_id') && ! Schema::hasColumn('properties', 'accountable_officer')) {
            return;
        }

        try {
            Schema::table('properties', function (Blueprint $table) {
                $table->dropForeign(['office_id']);
            });
        } catch (\Throwable $e) {
            // ignore
        }

        try {
            Schema::table('properties', function (Blueprint $table) {
                $table->dropIndex(['office_id']);
            });
        } catch (\Throwable $e) {
            // ignore
        }

        $columns = array_filter(['office_id', 'accountable_officer'], fn ($c) => Schema::hasColumn('properties', $c));
        if ($columns) {
            Schema::table('properties', function (Blueprint $table) use ($columns) {
                $table->dropColumn(array_values($columns));
            });
        }
    }

    public function down(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            if (! Schema::hasColumn('properties', 'office_id')) {
                $table->foreignId('office_id')->nullable()->constrained('offices')->nullOnDelete();
            }
            if (! Schema::hasColumn('properties', 'accountable_officer')) {
                $table->string('accountable_officer')->nullable();
            }
        });
    }
};
