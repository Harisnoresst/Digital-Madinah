<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Mail\DonationStatusMail;
use App\Models\AuditLog;
use App\Models\Campaign;
use App\Models\Donation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use App\Models\User;

class DonationController extends Controller
{
    private function present(Donation $d): array
    {
        return [
            'id' => $d->id,
            'code' => $d->code,
            'created_at' => $d->created_at?->toIso8601String(),
            'donor_name' => $d->donor_name,
            'donor_contact' => $d->donor_contact,
            'is_anonymous' => $d->is_anonymous,
            'fund_type' => $d->fund_type,
            'program' => $d->campaign?->title,
            'payment_method' => $d->payment_method,
            'amount' => (float) $d->amount,
            'status' => $d->status,
            'note' => $d->note,
            'message' => $d->message,
        ];
    }

   private function notifyDonor(Donation $donation, string $status, ?string $reason = null): void
    {
        $contact = trim((string) $donation->donor_contact);
        $recipientEmail = filter_var($contact, FILTER_VALIDATE_EMAIL) ? $contact : null;

        if (! $recipientEmail && $donation->user_id) {
            $userEmail = trim((string) User::query()->whereKey($donation->user_id)->value('email'));
            if (filter_var($userEmail, FILTER_VALIDATE_EMAIL)) {
                $recipientEmail = $userEmail;
            }
        }

        if (! $recipientEmail) {
            return;
        }

        $programTitle = $donation->campaign?->title
            ?: ('Program ' . ucfirst((string) ($donation->fund_type ?: 'ZISWAF')));

        $rawFrontend = (string) env('FRONTEND_URL', 'http://localhost:5173');
        $primaryFrontend = trim(explode(',', $rawFrontend)[0]);
        $frontendUrl = rtrim($primaryFrontend ?: 'http://localhost:5173', '/');
        $historyUrl = "{$frontendUrl}/#/riwayat";

        try {
            Mail::to($recipientEmail)->send(new DonationStatusMail(
                donorName: (string) ($donation->donor_name ?: 'Sahabat Dermawan'),
                programTitle: $programTitle,
                amount: (float) $donation->amount,
                referenceCode: (string) $donation->code,
                status: $status,
                reason: $reason,
                historyUrl: $historyUrl,
            ));
        } catch (\Throwable $e) {
            report($e);
        }
    }

    public function index(Request $request): JsonResponse
    {
        $q = Donation::query()->with('campaign:id,title')->orderByDesc('created_at')->orderByDesc('id');

        if (in_array($request->query('status'), [Donation::PENDING, Donation::CONFIRMED, Donation::REJECTED], true)) {
            $q->where('status', $request->query('status'));
        }

        return response()->json($q->limit(500)->get()->map(fn ($d) => $this->present($d)));
    }

    public function verify(Request $request, Donation $donation): JsonResponse
    {
        $data = $request->validate(['note' => ['nullable', 'string', 'max:255']]);

        $result = DB::transaction(function () use ($donation, $request, $data) {
            $locked = Donation::query()->lockForUpdate()->findOrFail($donation->id);
            if ($locked->status !== Donation::PENDING) {
                return null;
            }

            $locked->update([
                'status' => Donation::CONFIRMED,
                'note' => $data['note'] ?? null,
                'verified_by' => $request->user()->id,
                'verified_at' => now(),
            ]);

            // Saldo program baru bertambah setelah pembayaran terverifikasi.
            if ($locked->campaign_id) {
                $campaign = Campaign::query()->lockForUpdate()->find($locked->campaign_id);
                $campaign?->increment('collected_amount', (float) $locked->amount);
                $campaign?->increment('donor_count');
            }

            return $locked;
        });

        if (! $result) {
            return response()->json(['message' => 'Transaksi ini sudah diproses sebelumnya.'], 409);
        }

        $result->load('campaign:id,title');

        AuditLog::record($request->user(), 'Keuangan', "Verifikasi {$result->code} sebesar Rp ".number_format((float) $result->amount, 0, ',', '.'));
        $this->notifyDonor($result, 'verified', $result->note);

        return response()->json($this->present($result));
    }

    public function reject(Request $request, Donation $donation): JsonResponse
    {
        $data = $request->validate(['note' => ['nullable', 'string', 'max:255']]);

        $result = DB::transaction(function () use ($donation, $request, $data) {
            $locked = Donation::query()->lockForUpdate()->findOrFail($donation->id);
            if ($locked->status !== Donation::PENDING) {
                return null;
            }

            $locked->update([
                'status' => Donation::REJECTED,
                'note' => $data['note'] ?? 'Bukti transfer tidak valid',
                'verified_by' => $request->user()->id,
                'verified_at' => now(),
            ]);

            return $locked;
        });

        if (! $result) {
            return response()->json(['message' => 'Transaksi ini sudah diproses sebelumnya.'], 409);
        }

        $result->load('campaign:id,title');

        AuditLog::record($request->user(), 'Keuangan', "Menolak {$result->code}: {$result->note}");
        $this->notifyDonor($result, 'rejected', $result->note);

        return response()->json($this->present($result));
    }
}