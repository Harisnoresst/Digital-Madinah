<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PublicController;
use App\Http\Controllers\Superadmin;
use Illuminate\Support\Facades\Route;

// ---- Publik ----
Route::get('/campaigns', [PublicController::class, 'campaigns']);
Route::get('/donations/recent', [PublicController::class, 'recentDonations']);
Route::get('/stats', [PublicController::class, 'stats']);
Route::get('/settings', [PublicController::class, 'settings']);
Route::post('/donate', [PublicController::class, 'donate'])->middleware('throttle:30,1');

// ---- Autentikasi ----
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('/admin-login', [AuthController::class, 'adminLogin'])->middleware('throttle:10,1');
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:5,1');
    Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:5,1');
});

// ---- Pengguna login (semua role) ----
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
    Route::put('/auth/password', [AuthController::class, 'updatePassword']);
    Route::post('/me/privacy-requests', [AuthController::class, 'requestPrivacy']);
    Route::get('/me/donations', [PublicController::class, 'myDonations']);
});

// ---- Amil & Superadmin ----
Route::middleware(['auth:sanctum', 'role:amil,superadmin'])->prefix('admin')->group(function () {
    Route::get('/summary', [Admin\DashboardController::class, 'summary']);

    Route::get('/donations', [Admin\DonationController::class, 'index']);
    Route::patch('/donations/{donation}/verify', [Admin\DonationController::class, 'verify']);
    Route::patch('/donations/{donation}/reject', [Admin\DonationController::class, 'reject']);

    Route::get('/campaigns', [Admin\CampaignController::class, 'index']);
    Route::post('/campaigns', [Admin\CampaignController::class, 'store']);
    Route::patch('/campaigns/{campaign}', [Admin\CampaignController::class, 'update']);

    Route::get('/disbursements', [Admin\DisbursementController::class, 'index']);
    Route::post('/disbursements', [Admin\DisbursementController::class, 'store']);

    Route::get('/reports', [Admin\ReportController::class, 'show']);
});

// ---- Superadmin ----
Route::middleware(['auth:sanctum', 'role:superadmin'])->prefix('superadmin')->group(function () {
    Route::get('/summary', [Superadmin\DashboardController::class, 'summary']);

    Route::get('/users', [Superadmin\UserController::class, 'index']);
    Route::post('/users', [Superadmin\UserController::class, 'store']);
    Route::patch('/users/{user}', [Superadmin\UserController::class, 'update']);

    Route::get('/audit-logs', [Superadmin\AuditController::class, 'index']);

    Route::get('/privacy-requests', [Superadmin\PrivacyController::class, 'index']);
    Route::patch('/privacy-requests/{privacyRequest}/complete', [Superadmin\PrivacyController::class, 'complete']);

    Route::get('/settings', [Superadmin\SettingController::class, 'show']);
    Route::put('/settings', [Superadmin\SettingController::class, 'update']);
});

Route::get('/storage/{path}', function (string $path) {
    $fullPath = storage_path('app/public/' . $path);
    abort_unless(is_file($fullPath), 404);
    return response()->file($fullPath);
})->where('path', '.*');