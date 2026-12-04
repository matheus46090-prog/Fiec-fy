<?php

namespace Database\Seeders;

use App\Models\Album;
use App\Models\Artist;
use App\Models\Playlist;
use App\Models\Song;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {
            Song::query()
                ->where('title', 'Enter Sandman')
                ->whereHas('album.artist', fn ($query) => $query->where('name', 'Metallica'))
                ->delete();

            Album::query()
                ->where('title', 'METALLICA')
                ->whereHas('artist', fn ($query) => $query->where('name', 'Metallica'))
                ->delete();

            // Conta técnica usada para manter o catálogo e a playlist de exemplo.
            $user = User::firstOrCreate(
                ['email' => 'seed-owner@fiecfy.invalid'],
                [
                    'name' => 'FiecFy Seed Owner',
                    'password' => Hash::make(Str::random(64)),
                ],
            );

            $catalogo = [
                ['artist' => 'Queen', 'genre' => 'Rock Clássico', 'album' => 'Queen', 'year' => 1975, 'cover' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQCeM0ZbWgM-MUxOt-VcC-4AiVlgjEoOnkTUQl2LpjUgg&s=10', 'song' => 'Bohemian Rhapsody', 'duration' => 354, 'file' => 'musica1.mp3'],
                ['artist' => 'Korn', 'genre' => 'Nu Metal', 'album' => 'Korn', 'year' => 1994, 'cover' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTVI_LGCg7LVW5WYbgZUlTdehT7vyoNHl5yugN75_8AVw&s=10', 'song' => 'Blind', 'duration' => 258, 'file' => 'musica2.mp3'],

                ['artist' => 'Queen', 'genre' => 'pop', 'album' => 'Hot space', 'year' => 1982, 'cover' => 'https://upload.wikimedia.org/wikipedia/pt/9/99/Queen-Hot_Space.jpg?utm_source=pt.wikipedia.org&utm_campaign=index&utm_content=original', 'song' => 'You Don\'t Fool Me', 'duration' => 342, 'file' => 'musica3.mp3'],

                ['artist' => 'Michael Jackson', 'genre' => 'Pop/R&B', 'album' => 'Xscape', 'year' => 2014, 'cover' => 'https://i.scdn.co/image/ab67616d0000b27335f36cb686b0d5a12ab3a9f0', 'song' => 'Chicago', 'duration' => 245, 'file' => 'musica4.mp3'],
                ['artist' => 'Slipknot', 'genre' => 'Nu Metal', 'album' => 'Slipknot', 'year' => 2004, 'cover' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGUAsFxPGPmdLUYBHcCmT3o7-5xaQgFABO7jPDqrAgnU2C2gAUQvpny6MY&s=10', 'song' => 'Duality', 'duration' => 211, 'file' => 'musica5.mp3'],

                
                ['artist' => 'Slayer', 'genre' => 'Thrash Metal', 'album' => 'Reign in Blood', 'year' => 1986, 'cover' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR-fi1RRih0x2txPJrklB1tlxOEgOhaHLPcJnvQITwzXA&s=10', 'song' => 'Raining Blood', 'duration' => 257, 'file' => 'musica6.mp3'],
                ['artist' => 'a-ha', 'genre' => 'Synth-pop', 'album' => 'Hunting High and Low', 'year' => 1985, 'cover' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSRLQ-vu7nHlgggsvq_rUAat2kbB66QDvC00tCOq5cJQQ&s=10', 'song' => 'Take On Me', 'duration' => 228, 'file' => 'musica7.mp3'],
                ['artist' => 'Hall & Oates', 'genre' => 'Pop Rock', 'album' => 'Big Bam Boom', 'year' => 1984, 'cover' => 'https://i.scdn.co/image/ab67616d0000b273f43547de689aabc4c44ab62d', 'song' => 'Out of Touch', 'duration' => 261, 'file' => 'musica8.mp3'],
            ];

            foreach ($catalogo as $item) {
                $artist = Artist::updateOrCreate(
                    ['name' => $item['artist']],
                    [
                        'genre' => $item['genre'],
                        'profile_pic_url' => $item['cover'],
                    ],
                );

                $album = Album::withTrashed()->updateOrCreate(
                    [
                        'title' => mb_strtoupper($item['album'], 'UTF-8'),
                        'artist_id' => $artist->id,
                    ],
                    [
                        'release_year' => $item['year'],
                        'cover_image' => $item['cover'],
                    ],
                );

                if ($album->trashed()) {
                    $album->restore();
                }

                if ($item['song'] === 'Chicago') {
                    Song::query()
                        ->where('title', 'My Generation')
                        ->whereHas('album.artist', fn ($query) => $query->where('name', 'Limp Bizkit'))
                        ->update(['title' => $item['song'], 'album_id' => $album->id]);
                }

                Song::updateOrCreate(
                    [
                        'title' => $item['song'],
                        'album_id' => $album->id,
                    ],
                    [
                        'duration' => $item['duration'],
                        'release_year' => $item['year'],
                        'cover_image' => $item['cover'],
                        'audio_url' => url('/api/stream/'.$item['file']),
                    ],
                );
            }

            Album::query()
                ->where('title', 'LIMP BIZKIT')
                ->whereHas('artist', fn ($query) => $query->where('name', 'Limp Bizkit'))
                ->whereDoesntHave('songs')
                ->delete();

            // Completa exatamente nove artistas no catálogo usando a Factory do projeto.
            $artistsToCreate = max(0, 9 - Artist::count());
            if ($artistsToCreate > 0) {
                Artist::factory()->count($artistsToCreate)->create();
            }

            $playlist = Playlist::withTrashed()->updateOrCreate(
                [
                    'user_id' => $user->id,
                    'name' => 'Músicas curtidas',
                ],
                [
                    'description' => 'Melhores Rocks',
                    'img_url_playlist' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQLtmAsGN5Tk-d9FfJU89dCK_VAtGP-zm65l1G8MbYwVA&s=10',
                ],
            );

            if ($playlist->trashed()) {
                $playlist->restore();
            }

            $songs = Song::orderBy('id')->limit(4)->pluck('id');
            $playlist->songs()->syncWithoutDetaching($songs);
        });
    }
}
