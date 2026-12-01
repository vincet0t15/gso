<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class PropertyIssuance extends Model
{
    use HasFactory, SoftDeletes;

    public const DOCUMENT_TYPES = [
        'PAR' => 'Property Acknowledgment Receipt',
        'ICS' => 'Inventory Custodian Slip',
    ];

    protected $fillable = [
        'office_id',
        'document_type',
        'document_number',
        'issued_at',
        'accountable_officer',
        'fund_cluster',
        'entity_name',
        'pmd_representative',
        'pmd_position',
        'remarks',
        'issued_by',
        'created_by',
        'cancelled_at',
        'cancellation_reason',
    ];

    protected $casts = [
        'issued_at' => 'date',
        'cancelled_at' => 'datetime',
    ];

    public function office(): BelongsTo
    {
        return $this->belongsTo(Office::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(PropertyIssuanceItem::class, 'issuance_id')->with('property.item', 'property.item.unit', 'property.classification');
    }

    public function issuedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'issued_by');
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function isActive(): bool
    {
        return $this->cancelled_at === null;
    }

    protected static function booted(): void
    {
        static::creating(function (self $issuance) {
            if (empty($issuance->created_by) && auth()->check()) {
                $issuance->created_by = auth()->id();
            }
            if (empty($issuance->issued_by) && auth()->check()) {
                $issuance->issued_by = auth()->id();
            }
        });
    }
}
