<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PrivacyRequest extends Model
{
    protected $fillable = ['user_id', 'email', 'type', 'status', 'handled_by', 'handled_at'];

    protected $casts = ['handled_at' => 'datetime'];

    public function toApi(): array
    {
        return [
            'id' => $this->id,
            'code' => 'PDP-'.(100 + $this->id),
            'user' => $this->email,
            'type' => $this->type, // export | delete
            'requestedAt' => $this->created_at?->toIso8601String(),
            'done' => $this->status === 'done',
        ];
    }
}
