<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Donation;
use App\Models\PrivacyRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PrivacyController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(
            PrivacyRequest::query()->orderBy('status')->orderByDesc('id')->limit(200)->get()->map(fn ($r) => $r->toApi())
        );
    }

    /**
     * Selesaikan permintaan.
     *  - export: mengembalikan paket data pribadi (JSON) untuk diserahkan ke pemohon.
     *  - delete: menganonimkan akun dan data donasi terkait.
     */
    public function complete(Request $request, PrivacyRequest $privacyRequest): JsonResponse
    {
        if ($privacyRequest->status === 'done') {
            return response()->json(['message' => 'Permintaan ini sudah diproses.'], 409);
        }

        $user = $privacyRequest->user_id ? User::query()->find($privacyRequest->user_id) : null;
        $export = null;

        DB::transaction(function () use ($privacyRequest, $user, $request, &$export) {
            if ($user) {
                if ($privacyRequest->type === 'export') {
                    $export = [
                        'exported_at' => now()->toIso8601String(),
                        'account' => $user->toApi(),
                        'donations' => Donation::query()->where('user_id', $user->id)->orderBy('id')->get()->map(fn ($d) => [
                            'code' => $d->code,
                            'fund_type' => $d->fund_type,
                            'amount' => (float) $d->amount,
                            'status' => $d->status,
                            'payment_method' => $d->payment_method,
                            'message' => $d->message,
                            'created_at' => $d->created_at?->toIso8601String(),
                        ])->all(),
                    ];
                } else {
                    Donation::query()->where('user_id', $user->id)->update([
                        'donor_name' => 'Hamba Allah',
                        'donor_contact' => null,
                        'message' => null,
                        'is_anonymous' => true,
                        'user_id' => null,
                    ]);
                    $user->tokens()->delete();
                    $user->forceFill([
                        'name' => 'Pengguna Terhapus',
                        'email' => 'deleted-'.$user->id.'@anon.invalid',
                        'whatsapp' => null, 'city' => null, 'address' => null, 'avatar' => null,
                        'is_active' => false,
                    ])->save();
                }
            }

            $privacyRequest->update(['status' => 'done', 'handled_by' => $request->user()->id, 'handled_at' => now()]);
        });

        AuditLog::record(
            $request->user(),
            'Privasi',
            'Menyelesaikan '.$privacyRequest->toApi()['code'].' ('.($privacyRequest->type === 'export' ? 'ekspor data' : 'anonimisasi & hapus akun').')',
            'high'
        );

        return response()->json(['request' => $privacyRequest->fresh()->toApi(), 'export' => $export]);
    }
}
