<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('property_issuances', function (Blueprint $table) {
            $table->id();

            $table->foreignId('office_id')->nullable()->constrained('offices')->nullOnDelete();

            $table->string('document_type'); // PAR or ICS
            $table->string('document_number')->unique();
            $table->date('issued_at');

            $table->string('accountable_officer');
            $table->string('fund_cluster')->nullable();
            $table->string('entity_name')->nullable();

            $table->string('pmd_representative')->nullable();
            $table->string('pmd_position')->nullable();

            $table->text('remarks')->nullable();

            $table->foreignId('issued_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();

            $table->timestamp('cancelled_at')->nullable();
            $table->text('cancellation_reason')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index('office_id');
            $table->index('document_type');
            $table->index('issued_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('property_issuances');
    }
};
