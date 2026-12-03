<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Angka dasar (historis) sebelum platform ini dipakai. Angka live ditambahkan dari tabel donasi & penyaluran.
        Schema::create('transparency_stats', function (Blueprint $table) {
            $table->id();
            $table->decimal('total_collected', 16, 2)->default(0);
            $table->unsignedBigInteger('total_donors')->default(0);
            $table->unsignedBigInteger('total_campaigns_funded')->default(0);
            $table->decimal('total_distributed', 16, 2)->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transparency_stats');
    }
};
