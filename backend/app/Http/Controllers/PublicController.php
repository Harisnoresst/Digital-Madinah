<?php

namespace App\Http\Controllers;

use App\Mail\DonationPendingMail;
use App\Models\Campaign;
use App\Models\Disbursement;
use App\Models\Donation;
use App\Models\Setting;
use App\Models\TransparencyStat;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;

class PublicController extends Controller
{
    public function campaigns(): JsonResponse
    {
        return response()->json(
            Campaign::query()->where('is_active', true)->orderBy('created_at')->orderBy('id')->get()
        );
    }

    public function recentDonations(): JsonResponse
    {
        $maskAll = (bool) Setting::get('auto_anonymize_public');

        $donations = Donation::query()->confirmed()
            ->orderByDesc('verified_at')->orderByDesc('id')->limit(6)->get()
            ->map(fn (Donation $d) => [
                'id' => $d->id,
                'donor_name' => ($maskAll || $d->is_anonymous) ? 'Hamba Allah' : $d->donor_name,
                'amount' => $d->amount,
                'fund_type' => $d->fund_type,
                'is_anonymous' => $maskAll || $d->is_anonymous,
                'created_at' => ($d->verified_at ?? $d->created_at)?->toIso8601String(),
            ]);

        return response()->json($donations);
    }

    /** Angka dasar historis + data live dari donasi terverifikasi dan penyaluran. */
    public function stats(): JsonResponse
    {
        $base = TransparencyStat::query()->first();
        $confirmed = Donation::query()->confirmed();

        return response()->json([
            'total_collected' => (float) ($base->total_collected ?? 0) + (float) (clone $confirmed)->sum('amount'),
            'total_donors' => (int) ($base->total_donors ?? 0) + (clone $confirmed)->count(),
            'total_campaigns_funded' => (int) ($base->total_campaigns_funded ?? 0),
            'total_distributed' => (float) ($base->total_distributed ?? 0)
                + (float) Disbursement::query()->where('asnaf', '!=', 'Amil')->sum('amount'),
        ]);
    }

    /** Pengaturan yang aman dipublikasikan (nisab, rekening, mode pemeliharaan). */
    public function settings(): JsonResponse
    {
        $s = Setting::values();
        $gold = (float) $s['gold_price_per_gram'];

        return response()->json([
            'org_name' => $s['org_name'],
            'gold_price_per_gram' => $gold,
            'nisab' => $gold * 85,
            'bank_account' => $s['bank_account'],
            'maintenance_mode' => (bool) $s['maintenance_mode'],
        ]);
    }

    /** Donasi boleh tanpa login; bila ada token valid, donasi ditautkan ke akun. */
    public function donate(Request $request): JsonResponse
    {
        if (Setting::get('maintenance_mode')) {
            return response()->json(['message' => 'Platform sedang dalam masa pemeliharaan. Silakan coba lagi nanti.'], 503);
        }

        $data = $request->validate([
            'campaign_id' => ['nullable', 'integer', Rule::exists('campaigns', 'id')->where('is_active', true)],
            'donor_name' => ['nullable', 'string', 'max:255'],
            'donor_contact' => ['nullable', 'string', 'max:255'],
            'amount' => ['required', 'integer', 'min:10000', 'max:10000000000'],
            'fund_type' => ['required', 'string', Rule::in(Donation::FUND_TYPES)],
            'message' => ['nullable', 'string', 'max:2000'],
            'is_anonymous' => ['nullable', 'boolean'],
            'payment_method' => ['required', 'string', 'in:transfer,qris,ewallet'],
        ]);

        $user = $request->user('sanctum');

        $donation = Donation::create([
            'code' => Donation::generateCode(),
            'user_id' => $user?->id,
            'campaign_id' => $data['campaign_id'] ?? null,
            'donor_name' => $data['donor_name'] ?? $user?->name ?? 'Hamba Allah',
            'donor_contact' => $data['donor_contact'] ?? $user?->email,
            'amount' => $data['amount'],
            'fund_type' => $data['fund_type'],
            'message' => $data['message'] ?? null,
            'is_anonymous' => $request->boolean('is_anonymous'),
            'payment_method' => $data['payment_method'],
            'status' => Donation::PENDING,
        ]);

        $contact = trim((string) $donation->donor_contact);
        $recipientEmail = filter_var($contact, FILTER_VALIDATE_EMAIL)
            ? $contact
            : ($user && filter_var($user->email, FILTER_VALIDATE_EMAIL) ? $user->email : null);

        if ($recipientEmail) {
            $donation->load('campaign:id,title');
            $programTitle = $donation->campaign?->title
                ?: ('Program ' . ucfirst((string) ($donation->fund_type ?: 'ZISWAF')));

            $rawFrontend = (string) env('FRONTEND_URL', 'http://localhost:5173');
            $primaryFrontend = trim(explode(',', $rawFrontend)[0]);
            $frontendUrl = rtrim($primaryFrontend ?: 'http://localhost:5173', '/');

            try {
                Mail::to($recipientEmail)->send(new DonationPendingMail(
                    donorName: (string) ($donation->donor_name ?: 'Sahabat Dermawan'),
                    programTitle: $programTitle,
                    amount: (float) $donation->amount,
                    referenceCode: (string) $donation->code,
                    paymentMethod: (string) $donation->payment_method,
                    bankAccount: (string) (Setting::get('bank_account') ?: '7189-2034-55 a.n. Yayasan Digital Madinah'),
                    historyUrl: "{$frontendUrl}/#/riwayat",
                ));
            } catch (\Throwable $e) {
                report($e);
            }
        }

        return response()->json([
            'message' => 'Donasi berhasil dicatat dan menunggu verifikasi pembayaran.',
            'donation' => [
                'id' => $donation->id,
                'code' => $donation->code,
                'amount' => (float) $donation->amount,
                'fund_type' => $donation->fund_type,
                'payment_method' => $donation->payment_method,
                'status' => $donation->status,
                'created_at' => $donation->created_at?->toIso8601String(),
            ],
        ], 201);
    }

    /** Riwayat donasi milik akun yang sedang login. */
    public function myDonations(Request $request): JsonResponse
    {
        $rows = Donation::query()->with('campaign:id,title')
            ->where('user_id', $request->user()->id)
            ->orderByDesc('created_at')->orderByDesc('id')->limit(500)->get()
            ->map(fn (Donation $d) => [
                'id' => $d->id,
                'code' => $d->code,
                'program' => $d->campaign?->title,
                'fund_type' => $d->fund_type,
                'amount' => (float) $d->amount,
                'payment_method' => $d->payment_method,
                'status' => $d->status,
                'note' => $d->note,
                'is_anonymous' => $d->is_anonymous,
                'message' => $d->message,
                'created_at' => $d->created_at?->toIso8601String(),
            ]);

        return response()->json($rows);
    }
}