<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $q = User::query()->orderByDesc('created_at')->orderByDesc('id');

        if (in_array($request->query('role'), User::ROLES, true)) {
            $q->where('role', $request->query('role'));
        }
        if ($term = trim((string) $request->query('q', ''))) {
            $q->where(fn ($w) => $w->where('name', 'like', "%{$term}%")->orWhere('email', 'like', "%{$term}%"));
        }

        return response()->json($q->limit(500)->get()->map(fn (User $u) => $u->toApi(false)));
    }

    public function store(Request $request): JsonResponse
    {
        $request->merge(['email' => Str::lower(trim((string) $request->input('email', '')))]);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email:rfc', 'max:255', 'unique:users,email'],
            'role' => ['required', Rule::in(User::ROLES)],
        ]);

        // Kata sandi sementara ditampilkan sekali kepada superadmin untuk diteruskan ke staf.
        $temp = Str::password(10, symbols: false);
        $user = User::create([...$data, 'password' => $temp]);

        AuditLog::record($request->user(), 'RBAC', "Menambah akun {$user->email} dengan role {$user->role}", 'high');

        return response()->json(['user' => $user->toApi(false), 'temporaryPassword' => $temp], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $data = $request->validate([
            'role' => ['sometimes', Rule::in(User::ROLES)],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $actor = $request->user();
        $demotes = isset($data['role']) && $data['role'] !== 'superadmin' && $user->role === 'superadmin';
        $suspends = array_key_exists('is_active', $data) && ! $data['is_active'];

        if ($user->id === $actor->id && ($demotes || $suspends)) {
            return response()->json(['message' => 'Anda tidak dapat menurunkan atau menangguhkan akun Anda sendiri.'], 422);
        }

        if (($demotes || ($suspends && $user->role === 'superadmin'))
            && User::query()->where('role', 'superadmin')->where('is_active', true)->where('id', '!=', $user->id)->doesntExist()) {
            return response()->json(['message' => 'Minimal harus ada satu Superadmin aktif.'], 422);
        }

        $user->update($data);

        if ($suspends || $user->wasChanged('role')) {
            $user->tokens()->delete(); // paksa login ulang dengan hak akses terbaru
        }

        if ($user->wasChanged('role')) {
            AuditLog::record($actor, 'RBAC', "Mengubah role {$user->email} menjadi {$user->role}", 'high');
        }
        if (array_key_exists('is_active', $data)) {
            AuditLog::record($actor, 'RBAC', ($data['is_active'] ? 'Mengaktifkan' : 'Menonaktifkan')." akun {$user->email}", 'high');
        }

        return response()->json($user->fresh()->toApi(false));
    }
}
