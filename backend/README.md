# Backend — Digital Madinah (Laravel 11 + Sanctum)

API untuk platform ZISWAF Digital Madinah. Autentikasi memakai Bearer token (Laravel Sanctum), dengan tiga role: `donatur`, `amil`, `superadmin`.

## Menjalankan

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
# atur DB_* di .env, buat database-nya, lalu:
php artisan migrate:fresh --seed
php artisan serve
```

API: `http://localhost:8000/api`. Frontend mengaturnya lewat `VITE_API_URL` (lihat `.env.example` di root).
`FRONTEND_URL` di `.env` backend harus berisi asal frontend (default `http://localhost:5173`) agar CORS lolos.

> Skema database berubah dari versi sebelumnya (tabel baru + kolom donasi). Gunakan `migrate:fresh --seed` pada database pengembangan.

## Akun demo (hasil seeder — ganti sebelum produksi)

| Role       | Email                | Kata sandi      | Masuk lewat       |
|------------|----------------------|-----------------|-------------------|
| Superadmin | superadmin@zakat.id  | superadmin123   | `#/admin/login`   |
| Amil       | amil@zakat.id        | amil123         | `#/admin/login`   |
| Donatur    | donatur@zakat.id     | donatur123      | `#/login`         |

## Endpoint

**Publik**

| Method | Path                    | Fungsi |
|--------|-------------------------|--------|
| GET    | /api/campaigns          | Program aktif |
| GET    | /api/donations/recent   | 6 donasi terverifikasi terbaru (nama dimasking sesuai pengaturan) |
| GET    | /api/stats              | Statistik transparansi (angka dasar + live) |
| GET    | /api/settings           | Nisab, harga emas, rekening, mode pemeliharaan |
| POST   | /api/donate             | Catat donasi (status `pending`; ditautkan ke akun bila ada token) |
| POST   | /api/auth/register      | Daftar donatur |
| POST   | /api/auth/login         | Login (semua role) |
| POST   | /api/auth/admin-login   | Login portal internal (hanya amil/superadmin) |

**Login (token)**: `POST /auth/logout`, `GET /auth/me`, `PUT /auth/profile`, `PUT /auth/password`, `GET /me/donations`, `POST /me/privacy-requests`

**Amil & Superadmin** (`/api/admin/...`): `summary`, `donations` (+`PATCH {id}/verify`, `PATCH {id}/reject`), `campaigns` (GET/POST/PATCH), `disbursements` (GET/POST), `reports?period=YYYY-MM`

**Superadmin** (`/api/superadmin/...`): `summary`, `users` (GET/POST/PATCH), `audit-logs`, `privacy-requests` (+`PATCH {id}/complete`), `settings` (GET/PUT)

## Alur donasi

1. Donatur mengirim `POST /donate` → donasi berstatus `pending` (saldo program belum berubah).
2. Amil memverifikasi di panel → status `confirmed`, saldo & jumlah donatur program bertambah, tercatat di audit log.
3. Donasi yang ditolak berstatus `rejected` dan tidak menambah saldo.
