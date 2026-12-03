<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TransparencyStat extends Model
{
    protected $fillable = [
        'total_collected', 'total_donors', 'total_campaigns_funded', 'total_distributed',
    ];

    protected $casts = [
        'total_collected' => 'decimal:2',
        'total_distributed' => 'decimal:2',
    ];
}
