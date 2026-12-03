<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuditController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $q = AuditLog::query()->orderByDesc('created_at')->orderByDesc('id');

        if ($term = trim((string) $request->query('q', ''))) {
            $q->where(fn ($w) => $w->where('actor_name', 'like', "%{$term}%")
                ->orWhere('detail', 'like', "%{$term}%")->orWhere('module', 'like', "%{$term}%"));
        }

        return response()->json($q->limit(300)->get()->map(fn (AuditLog $l) => $l->toApi()));
    }
}
