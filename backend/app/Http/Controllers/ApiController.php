<?php

namespace App\Http\Controllers;

use App\Models\Campaign;
use App\Models\Donation;
use App\Models\TransparencyStat;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ApiController extends Controller
{
    public function campaigns(): JsonResponse
    {
        $campaigns = Campaign::query()
            ->where('is_active', true)
            ->orderBy('created_at')
            ->get();

        return response()->json($campaigns);
    }

    public function donate(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'campaign_id' => ['nullable', 'integer', 'exists:campaigns,id'],
            'donor_name' => ['nullable', 'string', 'max:255'],
            'donor_contact' => ['nullable', 'string', 'max:255'],
            'amount' => ['required', 'integer', 'min:10000'],
            'fund_type' => ['required', 'string', 'in:Zakat,Infak,Sedekah,Wakaf'],
            'message' => ['nullable', 'string', 'max:2000'],
            'is_anonymous' => ['nullable', 'boolean'],
            'payment_method' => ['required', 'string', 'in:transfer,qris,ewallet'],
        ]);

        $donation = DB::transaction(function () use ($validated, $request) {
            $campaign = null;
            if (!empty($validated['campaign_id'])) {
                $campaign = Campaign::lockForUpdate()->find($validated['campaign_id']);
            }

            $donation = Donation::create([
                'campaign_id' => $campaign?->id,
                'donor_name' => $request->boolean('is_anonymous')
                    ? 'Hamba Allah'
                    : ($validated['donor_name'] ?? 'Hamba Allah'),
                'donor_contact' => $validated['donor_contact'] ?? null,
                'amount' => $validated['amount'],
                'fund_type' => $validated['fund_type'],
                'message' => $validated['message'] ?? null,
                'is_anonymous' => $request->boolean('is_anonymous'),
                'payment_method' => $validated['payment_method'],
            ]);

            if ($campaign) {
                $campaign->increment('collected_amount', $validated['amount']);
                $campaign->increment('donor_count');
            }

            $stat = TransparencyStat::query()->firstOrNew();
            $stat->total_collected = (float) $stat->total_collected + $validated['amount'];
            $stat->total_donors += 1;
            $stat->save();

            return $donation;
        });

        return response()->json([
            'message' => 'Donasi berhasil dicatat',
            'donation' => $donation,
        ], 201);
    }

    public function recentDonations(): JsonResponse
    {
        $donations = Donation::query()
            ->orderByDesc('created_at')
            ->limit(6)
            ->get(['id', 'donor_name', 'amount', 'fund_type', 'is_anonymous', 'created_at']);

        return response()->json($donations);
    }

    public function stats(): JsonResponse
    {
        $stat = TransparencyStat::query()->first();

        return response()->json($stat ?? [
            'total_collected' => 0,
            'total_donors' => 0,
            'total_campaigns_funded' => 0,
            'total_distributed' => 0,
        ]);
    }
}
