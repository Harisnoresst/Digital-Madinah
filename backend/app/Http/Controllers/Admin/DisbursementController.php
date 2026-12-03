<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Disbursement;
use App\Models\Donation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DisbursementController extends Controller
{
    public function index(): JsonResponse
    {
        $rows = Disbursement::query()->orderByDesc('disbursed_on')->orderByDesc('id')->limit(500)->get();

        return response()->json($rows->map(fn (Disbursement $d) => $d->toApi()));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'recipient' => ['required', 'string', 'max:255'],
            'asnaf' => ['required', Rule::in(Disbursement::ASNAF)],
            'fund_type' => ['required', Rule::in(Donation::FUND_TYPES)],
            'campaign_id' => ['nullable', 'integer', 'exists:campaigns,id'],
            'program' => ['nullable', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'min:50000', 'max:100000000000'],
            'region' => ['nullable', 'string', 'max:255'],
            'disbursed_on' => ['nullable', 'date'],
        ]);

        $row = Disbursement::create([
            ...$data,
            'region' => $data['region'] ?? 'Jawa Barat',
            'disbursed_on' => $data['disbursed_on'] ?? now()->toDateString(),
            'recorded_by' => $request->user()->id,
        ]);

        AuditLog::record(
            $request->user(),
            'Keuangan',
            "Catat penyaluran {$row->code} ({$row->asnaf}) Rp ".number_format((float) $row->amount, 0, ',', '.')
        );

        return response()->json($row->toApi(), 201);
    }
}
