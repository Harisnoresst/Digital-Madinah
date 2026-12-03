<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Campaign extends Model
{
    protected $fillable = [
        'slug', 'title', 'category', 'description', 'image_url',
        'target_amount', 'collected_amount', 'donor_count', 'is_active', 'deadline',
    ];

    protected $casts = [
        'target_amount' => 'decimal:2',
        'collected_amount' => 'decimal:2',
        'donor_count' => 'integer',
        'is_active' => 'boolean',
        'deadline' => 'date:Y-m-d',
    ];

    public function donations(): HasMany
    {
        return $this->hasMany(Donation::class);
    }
}
