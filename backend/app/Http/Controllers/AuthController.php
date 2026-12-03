<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\PrivacyRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    private function normalizeEmail(Request $request): void
    {
        $request->merge(['email' => Str::lower(trim((string) $request->input('email', '')))]);
    }

    private function issue(User $user): JsonResponse
    {
        $user->forceFill(['last_login_at' => now()])->save();

        return response()->json([
            'user' => $user->toApi(),
            'token' => $user->createToken('web')->plainTextToken,
        ]);
    }

    public function register(Request $request): JsonResponse
    {
        $this->normalizeEmail($request);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email:rfc', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6', 'max:100'],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'],
            'role' => 'donatur',
        ]);

        return $this->issue($user)->setStatusCode(201);
    }

    /** Login donatur (juga menerima staf; frontend mengarahkan sesuai role). */
    public function login(Request $request): JsonResponse
    {
        return $this->attempt($request, false);
    }

    /** Login portal internal: hanya Amil / Superadmin. */
    public function adminLogin(Request $request): JsonResponse
    {
        return $this->attempt($request, true);
    }

    private function attempt(Request $request, bool $staffOnly): JsonResponse
    {
        $this->normalizeEmail($request);
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::query()->where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            if ($user && $user->isStaff()) {
                AuditLog::record(null, 'Sistem', "Percobaan login gagal pada akun {$user->email}", 'warn', 'Auth Guard');
            }

            return response()->json(['message' => 'Email atau kata sandi salah.'], 401);
        }

        if (! $user->is_active) {
            return response()->json(['message' => 'Akun Anda sedang ditangguhkan. Hubungi administrator.'], 403);
        }

        if ($staffOnly && ! $user->isStaff()) {
            return response()->json(['message' => 'Akses ditolak. Akun ini bukan Amil atau Superadmin.'], 403);
        }

        if ($user->isStaff()) {
            AuditLog::record($user, 'Sistem', "Login berhasil ke portal ({$user->role})");
        }

        return $this->issue($user);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Berhasil keluar.']);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => $request->user()->toApi()]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $this->normalizeEmail($request);
        $user = $request->user();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email:rfc', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'whatsapp' => ['nullable', 'string', 'max:30'],
            'city' => ['nullable', 'string', 'max:100'],
            'address' => ['nullable', 'string', 'max:500'],
            'avatar' => ['nullable', 'string', 'max:3000000'],
            'anonymousDefault' => ['nullable', 'boolean'],
        ]);

        $user->update([
            'name' => $data['name'],
            'email' => $data['email'],
            'whatsapp' => $data['whatsapp'] ?? null,
            'city' => $data['city'] ?? null,
            'address' => $data['address'] ?? null,
            'avatar' => $data['avatar'] ?? null,
            'anonymous_default' => $request->boolean('anonymousDefault'),
        ]);

        return response()->json(['user' => $user->fresh()->toApi()]);
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:6', 'max:100'],
        ]);

        $user = $request->user();

        if (! Hash::check($data['current_password'], $user->password)) {
            return response()->json([
                'message' => 'Kata sandi saat ini tidak sesuai.',
                'errors' => ['current_password' => ['Kata sandi saat ini tidak sesuai.']],
            ], 422);
        }

        $user->update(['password' => $data['password']]);

        // Cabut sesi di perangkat lain, pertahankan sesi ini.
        $current = $request->user()->currentAccessToken();
        $user->tokens()->where('id', '!=', $current?->id)->delete();

        return response()->json(['message' => 'Kata sandi berhasil diperbarui.']);
    }

    /** Hak subjek data (UU PDP): ajukan ekspor data atau penghapusan akun. */
    public function requestPrivacy(Request $request): JsonResponse
    {
        $data = $request->validate(['type' => ['required', 'in:export,delete']]);
        $user = $request->user();

        $existing = PrivacyRequest::query()
            ->where('user_id', $user->id)->where('type', $data['type'])->where('status', 'pending')->first();

        if ($existing) {
            return response()->json(['message' => 'Permintaan Anda sudah tercatat dan sedang diproses.', 'request' => $existing->toApi()]);
        }

        $req = PrivacyRequest::create(['user_id' => $user->id, 'email' => $user->email, 'type' => $data['type']]);
        AuditLog::record($user, 'Privasi', 'Pengajuan permintaan '.($data['type'] === 'export' ? 'ekspor data pribadi' : 'penghapusan akun'));

        return response()->json(['message' => 'Permintaan diterima. Tim kami akan memprosesnya.', 'request' => $req->toApi()], 201);
    }
}
