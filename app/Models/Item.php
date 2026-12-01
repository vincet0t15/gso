<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Item extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name', 'brand_id', 'model_id', 'category_id', 'classification_id',
        'unit_id', 'description', 'image', 'is_bundle', 'is_active', 'created_by',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'is_bundle' => 'boolean',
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

    public function bundleComponents(): BelongsToMany
    {
        return $this->belongsToMany(Item::class, 'item_bundle_components', 'bundle_item_id', 'component_item_id')
            ->withPivot('quantity')
            ->withTimestamps();
    }

    public function images(): HasMany
    {
        return $this->hasMany(ItemImage::class)->orderBy('sort_order');
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(ItemAttachment::class);
    }

    public function bundles(): BelongsToMany
    {
        return $this->belongsToMany(Item::class, 'item_bundle_components', 'component_item_id', 'bundle_item_id')
            ->withPivot('quantity')
            ->withTimestamps();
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
