<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    protected $fillable = ['user_id', 'actor_name', 'actor_role', 'module', 'level', 'detail', 'ip'];

    /**
     * Catat satu aktivitas penting.
     * $actor null = aktor sistem / tidak dikenal (mis. percobaan login gagal).
     */
    public static function record(
        ?User $actor,
        string $module,
        string $detail,
        string $level = 'normal',
        ?string $actorName = null,
    ): self {
        return self::create([
            'user_id' => $actor?->id,
            'actor_name' => $actor?->name ?? $actorName ?? 'Sistem',
            'actor_role' => $actor?->role ?? 'system',
            'module' => $module,
            'level' => $level,
            'detail' => $detail,
            'ip' => request()?->ip(),
        ]);
    }

    public function toApi(): array
    {
        return [
            'id' => $this->id,
            'code' => 'AUD-'.(900 + $this->id),
            'timestamp' => $this->created_at?->toIso8601String(),
            'actor' => $this->actor_name,
            'role' => $this->actor_role,
            'module' => $this->module,
            'level' => $this->level,
            'detail' => $this->detail,
            'ip' => $this->ip,
        ];
    }
}
