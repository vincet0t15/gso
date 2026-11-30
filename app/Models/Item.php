<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Item extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name', 'brand_id', 'model_id', 'category_id', 'classification_id',
        'unit_id', 'description', 'image', 'tracking_method', 'is_active', 'created_by',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function brand(): BelongsTo { return $this->belongsTo(Brand::class); }
    public function model(): BelongsTo { return $this->belongsTo(ItemModel::class, 'model_id'); }
    public function category(): BelongsTo { return $this->belongsTo(Category::class); }
    public function classification(): BelongsTo { return $this->belongsTo(Classification::class); }
    public function unit(): BelongsTo { return $this->belongsTo(Unit::class); }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    protected static function booted(): void
    {
        static::creating(function ($m) {
            if (empty($m->created_by) && auth()->check()) {
                $m->created_by = auth()->id();
            }
        });
    }
}
