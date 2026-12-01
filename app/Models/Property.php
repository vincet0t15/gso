<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Property extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * LGU / GSO property status values.
     */
    public const STATUSES = [
        'serviceable' => 'Serviceable',
        'for_repair' => 'For Repair',
        'unserviceable' => 'Unserviceable',
        'disposed' => 'Disposed',
        'transferred' => 'Transferred',
    ];

    /**
     * Modes of acquisition used by LGUs.
     */
    public const ACQUISITION_MODES = [
        'purchase' => 'Purchase',
        'donation' => 'Donation',
        'transfer' => 'Transfer',
        'others' => 'Others',
    ];

    protected $fillable = [
        'property_number',
        'serial_number',
        'item_id',
        'classification_id',
        'description',
        'acquisition_date',
        'acquisition_cost',
        'acquisition_mode',
        'fund_source',
        'po_number',
        'dr_number',
        'invoice_number',
        'supplier',
        'useful_life',
        'status',
        'remarks',
        'created_by',
    ];

    protected $casts = [
        'acquisition_date' => 'date',
        'acquisition_cost' => 'decimal:2',
        'useful_life' => 'integer',
    ];

    protected $appends = ['status_label', 'document_type'];

    public function item(): BelongsTo
    {
        return $this->belongsTo(Item::class);
    }

    public function classification(): BelongsTo
    {
        return $this->belongsTo(Classification::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function issuances(): HasMany
    {
        return $this->hasMany(PropertyIssuance::class)->orderByDesc('issued_at');
    }

    public function currentIssuance(): ?PropertyIssuance
    {
        return $this->issuances()->whereNull('cancelled_at')->first();
    }

    /**
     * LGU accounting forms:
     *  - PPE is acknowledged through a PAR (Property Acknowledgment Receipt)
     *  - Semi-expendable property is issued through an ICS (Inventory Custodian Slip)
     */
    public function documentType(): Attribute
    {
        return Attribute::get(function (): string {
            $name = strtolower((string) $this->classification?->name);

            if (str_contains($name, 'semi')) {
                return 'ICS';
            }

            return 'PAR';
        });
    }

    public function statusLabel(): Attribute
    {
        return Attribute::get(fn (): string => self::STATUSES[$this->status] ?? ucfirst((string) $this->status));
    }

    protected static function booted(): void
    {
        static::creating(function (self $property) {
            if (empty($property->created_by) && auth()->check()) {
                $property->created_by = auth()->id();
            }
        });
    }
}
