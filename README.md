# 🕌 Digital Madinah — Privacy-First ZISWAF Management Platform

[![Live Demo](https://img.shields.io/badge/Live_Demo-digital--madinah.page.gd-0F5132?style=for-the-badge&logo=vercel&logoColor=white)](https://digital-madinah.page.gd/)
[![Frontend](https://img.shields.io/badge/Frontend-React_18_%2B_TypeScript-1E3A8A?style=for-the-badge&logo=react&logoColor=white)](#%EF%B8%8F-arsitektur-teknologi--struktur-proyek)
[![Backend](https://img.shields.io/badge/Backend-Laravel_REST_API-DC2626?style=for-the-badge&logo=laravel&logoColor=white)](#%EF%B8%8F-arsitektur-teknologi--struktur-proyek)
[![Compliance](https://img.shields.io/badge/Syariah-Digital_Amanah_%26_Maqashid-B48A3E?style=for-the-badge)](#-integrasi-etika-islam--maqashid-syariah)

> **Tugas Besar Mata Kuliah ICT dan Islam — Kelompok 9**  
> **Topik D:** Perancangan Aplikasi *Privacy-First* Berbasis Prinsip *Digital Amanah*  
> Jurusan Teknik Informatika, Fakultas Sains dan Teknologi, UIN Sunan Gunung Djati Bandung (2026)

🌐 **Live Demo Aplikasi:** [https://digital-madinah.page.gd/](https://digital-madinah.page.gd/)

---

## 📋 Daftar Isi
- [Tentang Proyek](#-tentang-proyek)
- [Struktur Tim Pengembang (Kelompok 9)](#-struktur-tim-pengembang-kelompok-9)
- [Integrasi Etika Islam & Maqashid Syariah](#-integrasi-etika-islam--maqashid-syariah)
- [Fitur Utama Aplikasi](#-fitur-utama-aplikasi)
- [Arsitektur Teknologi & Struktur Proyek](#%EF%B8%8F-arsitektur-teknologi--struktur-proyek)
- [Skema Basis Data Relasional](#-skema-basis-data-relasional)
- [Dokumentasi Ringkas REST API](#-dokumentasi-ringkas-rest-api)
- [Panduan Instalasi & Menjalankan Secara Lokal](#-panduan-instalasi--menjalankan-secara-lokal)
- [Integritas Akademik & Atribusi AI](#-integritas-akademik--atribusi-ai)

---

## 📖 Tentang Proyek

**Digital Madinah** adalah purwarupa platform pengelolaan Zakat, Infaq, Shadaqah, dan Wakaf (ZISWAF) berbasis *Progressive Web App* (PWA) yang dirancang dengan paradigma ***Privacy by Design*** serta mengintegrasikan prinsip **Digital Amanah**, **Maqashid Syariah**, dan kepatuhan terhadap **Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)**.

Platform layanan keumatan konvensional sering kali mengumpulkan data pribadi donatur secara berlebihan (*over-collection*) dan membiarkan catatan doa pribadi terbaca secara terbuka oleh pengelola basis data (*tajassus*). Digital Madinah menjawab persoalan tersebut melalui minimalisasi data pendaftaran (**reduksi 63,6%** atribut wajib), donasi anonim bawaan (**"Hamba Allah"**), enkripsi *end-to-end* berbasis kunci pengguna (*zero-knowledge E2EE*) pada pesan doa, pembatasan hak akses berbasis peran (**RBAC**), serta dasbor kedaulatan data mandiri.

---

## 👥 Struktur Tim Pengembang (Kelompok 9)

| Nama Lengkap | NIM | Peran | Tanggung Jawab Utama |
| :--- | :---: | :--- | :--- |
| **Muhammad Haris Nur Fadillah** | `1247050090` | **Project Leader & Sharia Compliance Analyst** | Mengoordinasikan pekerjaan kelompok, menyusun kajian syariah, serta memetakan prinsip *Digital Amanah* dan *Maqashid Syariah* terhadap fitur sistem. |
| **Muhammad Rifqi Alawi** | `1247050110` | **Data Engineer & Quality Assurance** | Merancang basis data, melakukan *Black Box Testing*, serta mengevaluasi fungsionalitas dan performa sistem. |
| **Naila Aghna Auliya Prayitno** | `1247050051` | **UI/UX & Technical Writer** | Merancang antarmuka, *user flow*, dan *design system* menggunakan Figma, serta menyusun dokumentasi dan artikel ilmiah. |
| **Naufal Dzaki** | `1247050082` | **Lead Software Engineer / AI Developer** | Mengembangkan *frontend* dan *backend*, mengimplementasikan RBAC dan enkripsi sisi klien pada pesan doa, serta melakukan integrasi sistem dan *debugging*. |

---

## 🕌 Integrasi Etika Islam & Maqashid Syariah

Setiap kontrol privasi dan keamanan di dalam kode program Digital Madinah diturunkan langsung dari dalil Al-Qur'an, Hadis, dan kaidah fikih:

| Pilar Etika / Fitur | Dalil Al-Qur'an, Hadis, & Kaidah Fikih | Maqashid Syariah | Implementasi Teknis pada Sistem |
| :--- | :--- | :---: | :--- |
| **Amanah Data** | **QS. An-Nisa: 58** *(Menyampaikan amanah kepada yang berhak menerimanya)* | `Hifz al-Nafs` & `Hifz al-Irdh` | Enkripsi data pribadi saat disimpan menggunakan **AES-256** (*encryption at rest*), E2EE doa, serta hak akses, unduh, dan hapus data secara mandiri. |
| **Kerahasiaan Munajat & Doa** | **QS. Al-A'raf: 55** *(Berdoalah dengan berendah diri & suara lembut/rahasia)* | `Hifz al-Irdh` | *Client-Side End-to-End Encryption* (*Zero-Knowledge E2EE*) pada pesan doa berbasis *passphrase* pengguna sehingga staf maupun server tidak dapat membacanya. |
| **Menutupi Aib & Anonimitas Donatur** | **QS. Al-Baqarah: 271** & **HR. Muslim No. 2699** *(Menutupi aib seorang muslim)* | `Hifz al-Irdh` | Donasi tanpa nama (**"Hamba Allah"**), penyamaran nama di daftar publik secara bawaan, serta anonimisasi menyeluruh saat pengguna menghapus akun. |
| **Larangan *Tajassus*** | **QS. Al-Hujurat: 12** & **HR. Muslim No. 2563** | `Hifz al-Irdh` | Pembatasan tampilan identitas donatur anonim dan isi doa terenkripsi pada antarmuka panel Amil dan Superadmin. |
| **Tanggung Jawab Peran (RBAC)** | **HR. Bukhari No. 893 & Muslim No. 1829** *(Setiap kalian adalah pemimpin dan akan dimintai pertanggungjawaban)* | `Hifz al-Irdh` & `Hifz al-Mal` | Tiga peran terpisah dengan hak akses minimum (**Donatur**, **Amil**, **Superadmin**), pencabutan token otomatis saat perubahan peran/penangguhan akun + *audit log*, serta validasi wajib minimal **1 Superadmin aktif**. |
| **Pencatatan & Transparansi Dana** | **QS. Al-Baqarah: 282** *(Janganlah kamu bosan menuliskannya, baik kecil maupun besar)* | `Hifz al-Mal` | Verifikasi dua pihak (donasi baru menambah saldo setelah diverifikasi Amil), pencatatan `audit_logs` untuk verifikasi/penyaluran/perubahan hak akses, serta halaman transparansi keuangan 8 Asnaf. |
| **Mencegah Mudarat & Kadar Kebutuhan** | **HR. Ibnu Majah & Ahmad (Arbain No. 32)** (*Lā dharara wa lā dhirāra*) & Kaidah ***Adh-dharuratu tuqaddaru biqadariha*** | `Hifz al-Nafs` & `Hifz al-Mal` | Tanpa pelacak (*tracker*), tanpa *cookie* iklan pihak ketiga, pemaksaan HTTPS pada produksi, *rate limiting*, kedaluwarsa token **8 jam**, pemisahan email akun dari data donasi, serta perintah *scheduler* `privacy:purge`. |

---

## ✨ Fitur Utama Aplikasi

1. **Katalog Program ZISWAF & Kalkulator Zakat Interaktif:**
   - Menghitung Zakat Maal, Zakat Penghasilan/Profesi, dan Zakat Emas secara otomatis berdasarkan nisab terkini.
2. **Donasi *Privacy-First* dengan *Zero-Knowledge E2EE* Doa:**
   - Opsi donasi anonim (**Hamba Allah**) aktif secara bawaan.
   - Pesan doa dienkripsi langsung di browser donatur menggunakan *passphrase* pribadi sebelum dikirim ke server, dan hanya dapat didekripsi kembali di sisi klien melalui tombol **Buka Doa**.
3. **Dasbor Transparansi Publik 8 Asnaf *Real-Time*:**
   - Menampilkan total penghimpunan dan distribusi dana kepada **Fakir, Miskin, Amil, Muallaf, Riqab, Gharimin, Fisabilillah, dan Ibnu Sabil** secara akuntabel.
4. **Dasbor Kedaulatan Data Mandiri (`PrivasiPage.tsx`):**
   - **Hak Akses Data:** Melihat seluruh atribut akun yang tersimpan di server.
   - **Hak Portabilitas:** Ekspor salinan riwayat transaksi dan pengunduhan bukti kuitansi **PDF** langsung dari sisi klien (`receiptPdf.ts`).
   - **Pengaturan Masa Retensi (`retention_months`):** Kontrol mandiri lama penyimpanan data pribadi, didukung perintah terjadwal `privacy:purge`.
   - **Hak Hapus Akun (*Right to be Forgotten*):** Penghapusan data pribadi akun dan anonimisasi riwayat donasi secara permanen.
5. **Panel Kerja Amil & Superadmin:**
   - **Amil:** Verifikasi mutasi dana masuk dan pencatatan penyaluran dana 8 Asnaf.
   - **Superadmin:** Pemrosesan permohonan ekspor/penghapusan data subjek serta pemantauan jejak audit (`audit_logs`).
6. **Dukungan *Progressive Web App* (PWA):**
   - Dapat diinstal langsung di perangkat seluler maupun desktop dengan *caching* aset statis melalui Workbox Service Worker.

---

## 🏗️ Arsitektur Teknologi & Struktur Proyek

### Arsitektur Sistem (*Decoupled Client-Server*)
```text
┌─────────────────────────────────────────────────────────────────────────┐
│               LAPISAN KLIEN — REACT 18 + TYPESCRIPT PWA                 │
│  • Modul Publik: Katalog ZISWAF, Kalkulator Zakat, Transparansi 8 Asnaf │
│  • Client-Side E2EE Doa (Passphrase -> Ciphertext) & PDF Receipt        │
│  • Dasbor Kedaulatan Data (Akses, Ekspor, Retensi, Hapus Akun)          │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ HTTPS / REST API JSON (Bearer Token 8h)
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│             LAPISAN API & KEAMANAN — LARAVEL REST API                   │
│  • Zero-Knowledge Storage: Menyimpan prayer_cipher tanpa kunci dekripsi │
│  • Middleware RBAC (Donatur | Amil | Superadmin) & Rate Limiting        │
│  • Encryption at Rest (AES-256), Audit Logs, & Scheduler privacy:purge  │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ Eloquent ORM (Parameterized Queries)
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│              LAPISAN PENYIMPANAN — MYSQL RELATIONAL DB                  │
│  [users]  |  [campaigns]  |  [donations]  |  [asnaf_distributions]      │
│  [audit_logs]  |  [privacy_requests]                                    │
└─────────────────────────────────────────────────────────────────────────┘
```

### Struktur Direktori
```text
digital-madinah/
├── backend/                        # Layanan REST API (Laravel PHP 8.2+)
│   ├── app/
│   │   ├── Console/Commands/       # Perintah terjadwal privacy:purge
│   │   ├── Http/Controllers/Api/   # Auth, Campaign, Donation, Privacy, Admin
│   │   ├── Http/Middleware/        # Middleware RBAC & Security Headers
│   │   └── Models/                 # User, Campaign, Donation, AsnafDistribution, AuditLog
│   ├── config/cors.php             # Konfigurasi CORS ketat
│   ├── database/migrations/        # Skema tabel & kolom prayer_cipher
│   └── routes/api.php              # Definisi rute API Sanctum
├── frontend/                       # Antarmuka Klien (React 18 + TypeScript + Vite PWA)
│   ├── public/images/              # Aset gambar program ZISWAF lokal
│   ├── src/
│   │   ├── components/             # Modal Donasi E2EE, Navbar, Footer, Grafik
│   │   ├── pages/                  # Beranda, Kalkulator, Transparansi, Riwayat, Privasi, Panel Amil/Admin
│   │   └── utils/                  # Kriptografi E2EE doa & generator PDF (receiptPdf.ts)
│   └── vite.config.ts              # Konfigurasi Vite & PWA Workbox
└── README.md
```

---

## 🗄️ Skema Basis Data Relasional

| Entitas | Atribut Utama | Fungsi *Privacy-First* |
| :--- | :--- | :--- |
| `users` | `id`, `name`, `email`, `password`, `role`, `retention_months` | Identitas minimal terenkripsi AES-256 & Bcrypt, peran RBAC, serta batas retensi data. |
| `campaigns` | `id`, `title`, `category`, `target_amount`, `collected_amount` | Katalog program ZISWAF dan akumulasi saldo terkumpul *real-time*. |
| `donations` | `id`, `user_id`, `campaign_id`, `amount`, `is_anonymous`, `prayer_cipher`, `status` | Transaksi tanpa nomor rekening & tanpa salinan email akun; doa tersimpan sebagai *ciphertext* E2EE. |
| `asnaf_distributions` | `id`, `campaign_id`, `asnaf_category`, `amount` | Pencatatan penyaluran dana terverifikasi ke 8 golongan Asnaf. |
| `audit_logs` | `id`, `user_id`, `module`, `action`, `ip_address` | Jejak akuntabilitas verifikasi mutasi, perubahan peran, dan eksekusi hak privasi. |

---

## 🔌 Dokumentasi Ringkas REST API

| Method | Endpoint | Peran | Deskripsi |
| :---: | :--- | :---: | :--- |
| `POST` | `/api/register` & `/api/login` | Publik | Registrasi minimalis dan penerbitan token Sanctum (kedaluwarsa 8 jam). |
| `GET` | `/api/campaigns` | Publik | Mengambil daftar program ZISWAF aktif beserta progres dana. |
| `GET` | `/api/transparency` | Publik | Mengambil statistik penghimpunan dan penyaluran 8 Asnaf *real-time*. |
| `POST` | `/api/donations` | Donatur | Mengirim donasi baru (mendukung mode anonim & *ciphertext* doa E2EE). |
| `GET` | `/api/privacy` | Donatur | Menampilkan atribut pribadi tersimpan (Hak Akses Data UU PDP). |
| `POST` | `/api/privacy/export` | Donatur | Mengajukan permohonan ekspor portabilitas data transaksi. |
| `DELETE` | `/api/privacy/account` | Donatur | Menghapus akun secara permanen & menganonimkan riwayat donasi. |
| `POST` | `/api/amil/donations/{id}/verify` | Amil | Memverifikasi mutasi donasi masuk & mencatat log audit. |
| `POST` | `/api/amil/distributions` | Amil | Mencatat realisasi penyaluran dana ke golongan Asnaf. |
| `GET` | `/api/admin/audit-logs` | Superadmin | Memantau log audit sistem, perubahan peran, dan eksekusi retensi/hapus data. |

---

## 🚀 Panduan Instalasi & Menjalankan Secara Lokal

### Prasyarat Lingkungan
- **PHP** >= 8.2 & **Composer**
- **Node.js** >= 18.x & **NPM**
- **MySQL** / MariaDB (XAMPP / Laragon)

### 1. Menjalankan Backend (Laravel API)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```
Atur kredensial database MySQL pada file `.env`, lalu jalankan migrasi dan *seeder*:
```bash
php artisan migrate --seed
php artisan serve --port=8000
```

### 2. Menjalankan Frontend (React TypeScript PWA)
```bash
cd frontend
npm install
npm run dev
```
Aplikasi berjalan di `http://localhost:5173` (atau jalankan `npm run build && npm run preview` pada port `4173`).

---

## 📜 Integritas Akademik & Atribusi AI

- **Prinsip Kejujuran Ilmiah (*Al-Shidq*):** Seluruh arsitektur sistem, basis data, pengujian *black-box*, dan pemetaan syariat merupakan karya autentik **Kelompok 9** Jurusan Teknik Informatika UIN Sunan Gunung Djati Bandung.
- **Atribusi Penggunaan AI:** Perangkat *Generative AI* dimanfaatkan secara terbatas sebagai asisten dalam penelusuran konfigurasi teknis (*debugging* CORS dan optimasi *precache* PWA Workbox), pembuatan diagram arsitektur, serta penyuntingan dokumentasi. Seluruh implementasi akhir dan verifikasi dalil dipertanggungjawabkan penuh oleh seluruh anggota tim.
