<?php

namespace Database\Seeders;

use App\Models\AuditLog;
use App\Models\Campaign;
use App\Models\Disbursement;
use App\Models\Donation;
use App\Models\PrivacyRequest;
use App\Models\Setting;
use App\Models\TransparencyStat;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedUsers();
        $this->seedCampaigns();
        $this->seedStats();
        $this->seedDemoActivity();
        Setting::put(array_diff_key(Setting::DEFAULTS, Setting::query()->pluck('value', 'name')->all()));
    }

    private function seedUsers(): void
    {
        // Akun demo. GANTI kata sandi ini sebelum dipakai di server publik.
        $users = [
            ['name' => 'Nadia Rahmawati', 'email' => 'superadmin@zakat.id', 'password' => 'superadmin123', 'role' => 'superadmin'],
            ['name' => 'Ust. Hendra Wijaya', 'email' => 'amil@zakat.id', 'password' => 'amil123', 'role' => 'amil'],
            ['name' => 'Ahmad Fauzi', 'email' => 'donatur@zakat.id', 'password' => 'donatur123', 'role' => 'donatur'],
        ];
        foreach ($users as $u) {
            User::query()->firstOrCreate(['email' => $u['email']], $u);
        }
    }

   private function seedCampaigns(): void
    {
        $campaigns = [
            [
                'slug' => 'zakat-pengembangan-madinah',
                'title' => 'Zakat Pengembangan Ummat',
                'category' => 'Zakat',
                'description' => 'Salurkan zakat Anda untuk memberdayakan ekonomi ummat, mendukung dakwah digital, dan pendidikan generasi madinah.',
                'image_url' => '/images/umat.jpg',
                'target_amount' => 500000000,
                'collected_amount' => 342500000,
                'donor_count' => 1284,
                'deadline' => '2026-12-31',
            ],
            [
                'slug' => 'sedekah-jumat-berkah',
                'title' => 'Sedekah Jumat Berkah',
                'category' => 'Sedekah',
                'description' => 'Nasi berkah setiap Jumat untuk para dhuafa, fakir miskin, dan musafir di sekitar masjid.',
                'image_url' => '/images/jumber.jpg',
                'target_amount' => 50000000,
                'collected_amount' => 38750000,
                'donor_count' => 2140,
                'deadline' => '2027-01-31',
            ],
            [
                'slug' => 'wakaf-sumur-ummat',
                'title' => 'Wakaf Sumur Ummat',
                'category' => 'Wakaf',
                'description' => 'Bangun sumur bor air bersih untuk desa-desa yang kesulitan air. Satu sumur, jutaan pahala yang terus mengalir.',
                'image_url' => '/images/sumur.jpg',
                'target_amount' => 150000000,
                'collected_amount' => 62400000,
                'donor_count' => 486,
                'deadline' => '2027-03-31',
            ],
            [
                'slug' => 'infak-beasiswa-yatim',
                'title' => 'Beasiswa Yatim & Dhuafa',
                'category' => 'Infak',
                'description' => 'Dukung pendidikan anak yatim dan keluarga dhuafa melalui beasiswa sekolah dan pelatihan keterampilan.',
                'image_url' => '/images/panti.jpg',
                'target_amount' => 300000000,
                'collected_amount' => 178900000,
                'donor_count' => 973,
                'deadline' => '2027-06-30',
            ],
            [
                'slug' => 'sedekah-berbagi-takjil',
                'title' => 'Berbagi Takjil Ramadhan',
                'category' => 'Sedekah',
                'description' => 'Bagi-bagi takjil gratis setiap sore di bulan Ramadhan untuk pemacu jalan, buruh, dan musafir.',
                'image_url' => '/images/berbagi.jpg',
                'target_amount' => 75000000,
                'collected_amount' => 75000000,
                'donor_count' => 1820,
                'deadline' => '2026-03-20',
            ],
            [
                'slug' => 'wakaf-perpustakaan',
                'title' => 'Wakaf Perpustakaan Digital',
                'category' => 'Wakaf',
                'description' => 'Wakaf buku, komputer, dan ruang belajar untuk membangun perpustakaan digital Islamic center.',
                'image_url' => '/images/wakaf1.jpg',
                'target_amount' => 200000000,
                'collected_amount' => 145200000,
                'donor_count' => 311,
                'deadline' => '2027-09-30',
            ],
        ];

        foreach ($campaigns as $campaign) {
            Campaign::query()->updateOrCreate(['slug' => $campaign['slug']], $campaign);
        }
    }

    private function seedStats(): void
    {
        if (TransparencyStat::query()->count() === 0) {
            TransparencyStat::create([
                'total_collected' => 16500000000,
                'total_donors' => 84215,
                'total_campaigns_funded' => 156,
                'total_distributed' => 9800000000,
            ]);
        }
    }

    /** Data contoh agar panel Amil/Superadmin dan Riwayat tidak kosong. Hanya jika belum ada donasi. */
    private function seedDemoActivity(): void
    {
        if (Donation::query()->exists()) {
            return;
        }

        $donor = User::query()->where('email', 'donatur@zakat.id')->first();
        $amil = User::query()->where('email', 'amil@zakat.id')->first();
        $super = User::query()->where('email', 'superadmin@zakat.id')->first();
        $camp = fn (string $slug) => Campaign::query()->where('slug', $slug)->value('id');

        // [kode, user, campaign, nama, kontak, nominal, jenis, anonim, metode, status, catatan, menit lalu]
        $rows = [
            ['DM-DEMO01', $donor, 'zakat-pengembangan-madinah', 'Ahmad Fauzi', 'donatur@zakat.id', 16500000, 'Zakat', true, 'transfer', 'pending', null, 10],
            ['DM-DEMO02', null, 'infak-beasiswa-yatim', 'Rina Kusuma', 'rina@example.com', 1500000, 'Infak', false, 'qris', 'pending', null, 28],
            ['DM-DEMO03', null, 'wakaf-sumur-ummat', 'PT Berkah Nusantara', 'finance@berkah.example', 20000000, 'Wakaf', false, 'transfer', 'pending', null, 60],
            ['DM-DEMO04', $donor, 'sedekah-jumat-berkah', 'Ahmad Fauzi', 'donatur@zakat.id', 500000, 'Sedekah', false, 'ewallet', 'confirmed', null, 60 * 24 * 2],
            ['DM-DEMO05', $donor, 'infak-beasiswa-yatim', 'Ahmad Fauzi', 'donatur@zakat.id', 300000, 'Infak', true, 'qris', 'confirmed', null, 60 * 24 * 9],
            ['DM-DEMO06', null, 'zakat-pengembangan-madinah', 'Siti Aisyah', 'siti@example.com', 2500000, 'Zakat', false, 'transfer', 'confirmed', null, 60 * 24 * 20],
            ['DM-DEMO07', null, 'wakaf-perpustakaan', 'Hamba Allah', null, 1000000, 'Wakaf', true, 'qris', 'confirmed', null, 60 * 24 * 20],
            ['DM-DEMO08', null, 'infak-beasiswa-yatim', 'Dina Marlina', 'dina@example.com', 750000, 'Infak', false, 'transfer', 'rejected', 'Nominal mutasi tidak sesuai', 60 * 24 * 3],
        ];

        foreach ($rows as [$code, $user, $slug, $name, $contact, $amount, $fund, $anon, $method, $status, $note, $minutesAgo]) {
            $at = now()->subMinutes($minutesAgo);
            (new Donation)->forceFill([
                'code' => $code,
                'user_id' => $user?->id,
                'campaign_id' => $camp($slug),
                'donor_name' => $name,
                'donor_contact' => $contact,
                'amount' => $amount,
                'fund_type' => $fund,
                'is_anonymous' => $anon,
                'payment_method' => $method,
                'status' => $status,
                'note' => $note,
                'verified_by' => $status === 'pending' ? null : $amil?->id,
                'verified_at' => $status === 'pending' ? null : $at->copy()->addHours(2),
                'created_at' => $at,
                'updated_at' => $at,
            ])->save();
        }

        $disb = [
            ['Pesantren Tahfidz Al-Huda (45 Santri)', 'Fisabilillah', 'Zakat', 'Beasiswa Santri Tahfidz', 35000000, 'Kab. Bandung', 1],
            ['120 KK Warga Desa Cikajang', 'Miskin', 'Sedekah', 'Sedekah Pangan Dhuafa', 24000000, 'Garut', 4],
            ['Ibu Siti Aminah (Bantuan Medis)', 'Fakir', 'Zakat', 'Zakat Mal Penghasilan', 6500000, 'Kota Bandung', 8],
            ['Hak Amil periode November', 'Amil', 'Zakat', 'Operasional Amil', 2500000, 'Kota Bandung', 16],
        ];
        foreach ($disb as [$recipient, $asnaf, $fund, $program, $amount, $region, $daysAgo]) {
            Disbursement::create([
                'recipient' => $recipient, 'asnaf' => $asnaf, 'fund_type' => $fund, 'program' => $program,
                'amount' => $amount, 'region' => $region, 'disbursed_on' => now()->subDays($daysAgo)->toDateString(),
                'recorded_by' => $amil?->id,
            ]);
        }

        PrivacyRequest::create(['user_id' => null, 'email' => 'farhan.m@example.com', 'type' => 'export']);
        PrivacyRequest::create(['user_id' => null, 'email' => 'dewi.lestari@example.com', 'type' => 'delete']);

        AuditLog::record($amil, 'Keuangan', 'Verifikasi DM-DEMO04 sebesar Rp 500.000');
        AuditLog::record($super, 'Sistem', 'Memperbarui pengaturan sistem (gold_price_per_gram)', 'high');
        AuditLog::record(null, 'Privasi', 'Masking nomor WhatsApp pada laporan ekspor bulanan', 'normal', 'Privacy Engine');
        AuditLog::record(null, 'Sistem', 'Percobaan login gagal pada akun amil@zakat.id', 'warn', 'Auth Guard');
    }
}
