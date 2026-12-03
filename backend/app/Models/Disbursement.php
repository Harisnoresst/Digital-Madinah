<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Disbursement extends Model
{
    public const ASNAF = ['Fakir', 'Miskin', 'Amil', 'Muallaf', 'Riqab', 'Gharimin', 'Fisabilillah', 'Ibnu Sabil'];

    protected $fillable = [
        'campaign_id', 'recorded_by', 'recipient', 'asnaf', 'fund_type',
        'program', 'amount', 'region', 'disbursed_on',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'disbursed_on' => 'date',
    ];

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(Campaign::class);
    }

    public function getCodeAttribute(): string
    {
        return 'SLR-'.$this->disbursed_on->format('Y').'-'.str_pad((string) $this->id, 3, '0', STR_PAD_LEFT);
    }

    public function toApi(): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'date' => $this->disbursed_on->format('Y-m-d'),
            'recipient' => $this->recipient,
            'asnaf' => $this->asnaf,
            'fund_type' => $this->fund_type,
            'program' => $this->program,
            'amount' => (float) $this->amount,
            'region' => $this->region,
        ];
    }
}
