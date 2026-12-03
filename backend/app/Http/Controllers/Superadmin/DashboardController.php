<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Donation;
use App\Models\PrivacyRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function summary(): JsonResponse
    {
        $byRole = User::query()->selectRaw('role, COUNT(*) as total')->groupBy('role')->pluck('total', 'role');
        $open = PrivacyRequest::query()->where('status', 'pending');

        return response()->json([
            'users' => [
                'total' => (int) $byRole->sum(),
                'donatur' => (int) ($byRole['donatur'] ?? 0),
                'amil' => (int) ($byRole['amil'] ?? 0),
                'superadmin' => (int) ($byRole['superadmin'] ?? 0),
                'suspended' => User::query()->where('is_active', false)->count(),
            ],
            'privacy' => [
                'open' => (clone $open)->count(),
                'export' => (clone $open)->where('type', 'export')->count(),
                'delete' => (clone $open)->where('type', 'delete')->count(),
            ],
            'transactions' => [
                'confirmed' => Donation::query()->confirmed()->count(),
                'pending' => Donation::query()->where('status', Donation::PENDING)->count(),
            ],
            'events' => AuditLog::query()->latest()->limit(5)->get()->map(fn (AuditLog $l) => $l->toApi()),
        ]);
    }
}
