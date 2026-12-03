<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = ['name', 'value'];

    public const DEFAULTS = [
        'org_name' => 'LAZ Digital Madinah',
        'gold_price_per_gram' => 1520000,
        'max_amil_percent' => 12.5,
        'bank_account' => '7189-2034-55 a.n. Yayasan Digital Madinah',
        'retention_months' => 60,
        'auto_anonymize_public' => true,
        'maintenance_mode' => false,
    ];

    /** Semua pengaturan (nilai tersimpan menimpa nilai bawaan). */
    public static function values(): array
    {
        $stored = static::query()->pluck('value', 'name')
            ->map(fn ($v) => json_decode((string) $v, true))
            ->all();

        return array_merge(self::DEFAULTS, $stored);
    }

    public static function get(string $name): mixed
    {
        return static::values()[$name] ?? null;
    }

    public static function put(array $values): void
    {
        foreach ($values as $name => $value) {
            static::query()->updateOrCreate(['name' => $name], ['value' => json_encode($value)]);
        }
    }
}
