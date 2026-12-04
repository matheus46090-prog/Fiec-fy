<?php

use Database\Seeders\InitialMusicCatalogSeeder;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        if (app()->environment('production')) {
            (new InitialMusicCatalogSeeder())->run();
        }
    }

    public function down(): void
    {
    }
};
