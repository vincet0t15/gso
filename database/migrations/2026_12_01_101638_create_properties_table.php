<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('properties', function (Blueprint $table) {
            $table->id();

            // Property identification
            $table->string('property_number')->unique();
            $table->string('serial_number')->nullable();

            // Catalog reference
            $table->foreignId('item_id')->constrained('items')->restrictOnDelete();
            $table->foreignId('classification_id')->nullable()->constrained('classifications')->nullOnDelete();
            $table->text('description')->nullable();

            // Acquisition
            $table->date('acquisition_date')->nullable();
            $table->decimal('acquisition_cost', 15, 2)->nullable();
            $table->string('acquisition_mode')->default('purchase');
            $table->string('fund_source')->nullable();
            $table->string('po_number')->nullable();
            $table->string('dr_number')->nullable();
            $table->string('invoice_number')->nullable();
            $table->string('supplier')->nullable();

            // Property management
            $table->unsignedSmallInteger('useful_life')->nullable();
            $table->string('status')->default('serviceable');
            $table->text('remarks')->nullable();

            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index('status');
            $table->index('acquisition_date');
            $table->index('serial_number');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('properties');
    }
};
