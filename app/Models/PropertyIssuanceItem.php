<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PropertyIssuanceItem extends Model
{
    use HasFactory;

    protected $fillable = ['issuance_id', 'property_id', 'quantity', 'remarks'];

    public function issuance(): BelongsTo
    {
        return $this->belongsTo(PropertyIssuance::class, 'issuance_id');
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }
}
