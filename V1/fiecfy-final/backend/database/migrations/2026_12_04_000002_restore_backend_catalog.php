<?php

use App\Models\Album;
use App\Models\Artist;
use App\Models\Song;
use Database\Seeders\InitialMusicCatalogSeeder;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (!app()->environment('production')) {
            return;
        }

        DB::transaction(function (): void {
            (new InitialMusicCatalogSeeder())->run();

            Song::query()->where('title', 'Enter Sandman')->delete();
            Album::query()
                ->where('title', 'METALLICA')
                ->whereHas('artist', fn ($query) => $query->where('name', 'Metallica'))
                ->whereDoesntHave('songs')
                ->delete();
            Artist::query()
                ->where('name', 'Metallica')
                ->whereDoesntHave('albums')
                ->delete();

            $slipknot = Artist::query()->where('name', 'Slipknot')->first();
            if ($slipknot) {
                $album = Album::query()
                    ->where('title', 'SLIPKNOT')
                    ->where('artist_id', $slipknot->id)
                    ->first();

                if ($album) {
                    $cover = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGUAsFxPGPmdLUYBHcCmT3o7-5xaQgFABO7jPDqrAgnU2C2gAUQvpny6MY&s=10';
                    $album->update(['cover_image' => $cover]);
                    Song::query()
                        ->where('album_id', $album->id)
                        ->update(['cover_image' => $cover]);
                }
            }
        });
    }

    public function down(): void
    {
    }
};
