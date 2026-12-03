<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json(Setting::values());
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'org_name' => ['required', 'string', 'max:255'],
            'gold_price_per_gram' => ['required', 'numeric', 'min:1000', 'max:100000000'],
            'max_amil_percent' => ['required', 'numeric', 'min:0', 'max:12.5'],
            'bank_account' => ['required', 'string', 'max:255'],
            'retention_months' => ['required', 'integer', 'min:12', 'max:120'],
            'auto_anonymize_public' => ['required', 'boolean'],
            'maintenance_mode' => ['required', 'boolean'],
        ]);

        $before = Setting::values();
        Setting::put($data);

        $changes = collect($data)->filter(fn ($v, $k) => $before[$k] != $v)->keys()->implode(', ');
        $detail = $changes ? "Memperbarui pengaturan sistem ({$changes})" : 'Menyimpan pengaturan sistem (tanpa perubahan)';
        if (($before['gold_price_per_gram'] ?? null) != $data['gold_price_per_gram']) {
            $detail .= ' — harga emas nisab Rp '.number_format((float) $data['gold_price_per_gram'], 0, ',', '.').'/gr';
        }
        AuditLog::record($request->user(), 'Sistem', $detail, 'high');

        return response()->json(Setting::values());
    }
}
