<?php

namespace App\Services;

use App\Models\Campaign;
use App\Models\Disbursement;
use App\Models\Donation;
use App\Models\Setting;
use Carbon\Carbon;

/** Perhitungan keuangan live dari tabel donasi (terverifikasi) dan penyaluran. */
class FinanceReport
{
    /** Pos dana PSAK 109 => jenis dana yang masuk ke pos tersebut. */
    public const POS = [
        'Dana Zakat' => ['Zakat'],
        'Dana Infak & Sedekah' => ['Infak', 'Sedekah'],
        'Dana Wakaf' => ['Wakaf'],
    ];

    private static function inflow(array $types, ?Carbon $from = null, ?Carbon $to = null): float
    {
        $q = Donation::confirmed()->whereIn('fund_type', $types);
        if ($from) {
            $q->where('verified_at', '>=', $from);
        }
        if ($to) {
            $q->where('verified_at', '<=', $to);
        }

        return (float) $q->sum('amount');
    }

    /** $amil=true => hanya hak amil; false => penyaluran ke mustahik (asnaf selain Amil). */
    private static function outflow(array $types, bool $amil, ?Carbon $from = null, ?Carbon $to = null): float
    {
        $q = Disbursement::query()->whereIn('fund_type', $types);
        $amil ? $q->where('asnaf', 'Amil') : $q->where('asnaf', '!=', 'Amil');
        if ($from) {
            $q->where('disbursed_on', '>=', $from->toDateString());
        }
        if ($to) {
            $q->where('disbursed_on', '<=', $to->toDateString());
        }

        return (float) $q->sum('amount');
    }

    public static function ledger(string $period): array
    {
        $from = Carbon::createFromFormat('Y-m-d', $period.'-01')->startOfMonth();
        $to = $from->copy()->endOfMonth();
        $beforeTs = $from->copy()->subSecond();
        $beforeDay = $from->copy()->subDay();

        $rows = [];
        foreach (self::POS as $fund => $types) {
            $opening = self::inflow($types, null, $beforeTs)
                - self::outflow($types, false, null, $beforeDay)
                - self::outflow($types, true, null, $beforeDay);

            $rows[] = [
                'fund' => $fund,
                'opening' => $opening,
                'inflow' => self::inflow($types, $from, $to),
                'outflow' => self::outflow($types, false, $from, $to),
                'amilShare' => self::outflow($types, true, $from, $to),
            ];
        }

        return ['period' => $period, 'rows' => $rows];
    }

    public static function summary(): array
    {
        $all = Donation::FUND_TYPES;
        $monthStart = now()->startOfMonth();
        $prevStart = now()->subMonthNoOverflow()->startOfMonth();
        $prevEnd = $monthStart->copy()->subSecond();

        $collectedMonth = self::inflow($all, $monthStart);
        $collectedPrev = self::inflow($all, $prevStart, $prevEnd);
        $trend = $collectedPrev > 0 ? round(($collectedMonth - $collectedPrev) / $collectedPrev * 100, 1) : null;

        $collectedAll = self::inflow($all);
        $distributed = self::outflow($all, false);
        $amil = self::outflow($all, true);

        $pending = Donation::query()->where('status', Donation::PENDING);

        $breakdown = [];
        foreach (self::POS as $fund => $types) {
            $breakdown[] = [
                'name' => $fund,
                'collected' => self::inflow($types),
                'distributed' => self::outflow($types, false),
            ];
        }

        $queue = (clone $pending)->with('campaign:id,title')->latest()->limit(3)->get()->map(fn (Donation $d) => [
            'id' => $d->id,
            'code' => $d->code,
            'donor' => $d->is_anonymous ? 'Hamba Allah' : $d->donor_name,
            'type' => $d->fund_type.($d->campaign ? ' — '.$d->campaign->title : ''),
            'amount' => (float) $d->amount,
            'method' => $d->payment_method,
            'created_at' => $d->created_at?->toIso8601String(),
        ])->all();

        return [
            'collectedMonth' => $collectedMonth,
            'collectedTrend' => $trend,
            'pendingCount' => (clone $pending)->count(),
            'pendingAmount' => (float) (clone $pending)->sum('amount'),
            'distributed' => $distributed,
            'distributedPct' => $collectedAll > 0 ? round($distributed / $collectedAll * 100, 1) : 0,
            'amilRatio' => $collectedAll > 0 ? round($amil / $collectedAll * 100, 1) : 0,
            'amilLimit' => (float) Setting::get('max_amil_percent'),
            'activeCampaigns' => Campaign::query()->where('is_active', true)->count(),
            'breakdown' => $breakdown,
            'queue' => $queue,
        ];
    }
}
