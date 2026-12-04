<?php

use App\Models\Album;
use App\Models\Artist;
use App\Models\Song;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (!app()->environment('production')) {
            return;
        }

        $metallicaCover = 'https://upload.wikimedia.org/wikipedia/en/2/2c/Metallica_-_Metallica_cover.jpg';
        $slipknotCover = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGUAsFxPGPmdLUYBHcCmT3o7-5xaQgFABO7jPDqrAgnU2C2gAUQvpny6MY&s=10';

        DB::transaction(function () use ($metallicaCover, $slipknotCover): void {
            $metallica = Artist::firstOrCreate(
                ['name' => 'Metallica'],
                ['genre' => 'Heavy Metal'],
            );
            $metallicaAlbum = Album::withTrashed()->firstOrCreate(
                ['title' => 'METALLICA', 'artist_id' => $metallica->id],
                ['release_year' => 1991, 'cover_image' => $metallicaCover],
            );
            if ($metallicaAlbum->trashed()) {
                $metallicaAlbum->restore();
            }
            $metallicaAlbum->update([
                'release_year' => 1991,
                'cover_image' => $metallicaCover,
            ]);

            Song::query()
                ->where('title', 'You Don\'t Fool Me')
                ->whereHas('album.artist', fn ($query) => $query->where('name', 'Queen'))
                ->first()
                ?->update([
                    'title' => 'Enter Sandman',
                    'duration' => 331,
                    'release_year' => 1991,
                    'cover_image' => $metallicaCover,
                    'audio_url' => url('/api/stream/musica3.mp3'),
                    'album_id' => $metallicaAlbum->id,
                ]);

            Song::updateOrCreate(
                ['title' => 'Enter Sandman', 'album_id' => $metallicaAlbum->id],
                [
                    'duration' => 331,
                    'release_year' => 1991,
                    'cover_image' => $metallicaCover,
                    'audio_url' => url('/api/stream/musica3.mp3'),
                ],
            );

            Album::query()
                ->where('title', 'HOT SPACE')
                ->whereHas('artist', fn ($query) => $query->where('name', 'Queen'))
                ->whereDoesntHave('songs')
                ->delete();

            $slipknot = Artist::query()->where('name', 'Slipknot')->first();
            if (!$slipknot) {
                return;
            }

            $slipknotAlbum = Album::withTrashed()
                ->where('title', 'SLIPKNOT')
                ->where('artist_id', $slipknot->id)
                ->first();
            if (!$slipknotAlbum) {
                return;
            }

            if ($slipknotAlbum->trashed()) {
                $slipknotAlbum->restore();
            }
            $slipknotAlbum->update(['cover_image' => $slipknotCover]);
            Song::query()
                ->where('album_id', $slipknotAlbum->id)
                ->update(['cover_image' => $slipknotCover]);
        });
    }

    public function down(): void
    {
    }
};
