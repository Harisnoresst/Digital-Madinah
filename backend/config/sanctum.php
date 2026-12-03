<?php

return [
    // API murni berbasis token: tidak ada domain "stateful" dan tidak ada guard sesi.
    'stateful' => [],
    'guard' => [],

    // Token kedaluwarsa dalam menit (14 hari).
    'expiration' => 60 * 24 * 14,

    'token_prefix' => env('SANCTUM_TOKEN_PREFIX', ''),

    'middleware' => [
        'authenticate_session' => Laravel\Sanctum\Http\Middleware\AuthenticateSession::class,
        'encrypt_cookies' => Illuminate\Cookie\Middleware\EncryptCookies::class,
        'validate_csrf_token' => Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class,
    ],
];
