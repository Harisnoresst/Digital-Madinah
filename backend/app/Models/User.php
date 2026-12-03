<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens;

    public const ROLES = ['donatur', 'amil', 'superadmin'];

    protected $fillable = [
        'name', 'email', 'password', 'role', 'is_active',
        'whatsapp', 'city', 'address', 'avatar', 'anonymous_default', 'last_login_at',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'is_active' => 'boolean',
            'anonymous_default' => 'boolean',
            'last_login_at' => 'datetime',
        ];
    }

    public function isStaff(): bool
    {
        return in_array($this->role, ['amil', 'superadmin'], true);
    }

    /** Bentuk data yang dikirim ke frontend (camelCase sesuai tipe AuthUser). */
    public function toApi(bool $withAvatar = true): array
    {
        $data = [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role,
            'isActive' => $this->is_active,
            'whatsapp' => $this->whatsapp ?? '',
            'city' => $this->city ?? '',
            'address' => $this->address ?? '',
            'anonymousDefault' => $this->anonymous_default,
            'lastLoginAt' => $this->last_login_at?->toIso8601String(),
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
        if ($withAvatar) {
            $data['avatar'] = $this->avatar ?? '';
        }

        return $data;
    }
}
