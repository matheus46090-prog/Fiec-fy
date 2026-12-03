<?php

namespace App\Http\Controllers;

use App\Http\Requests\SongRequest;
use App\Http\Resources\SongResource;
use App\Models\Album;
use App\Models\Artist;
use App\Models\Song;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Throwable;

class SongController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->string('search')->trim()->toString();

        $query = Song::with('album.artist')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('title', 'like', "%{$search}%")
                        ->orWhereHas('album', function ($albumQuery) use ($search) {
                            $albumQuery->where('title', 'like', "%{$search}%")
                                ->orWhereHas('artist', fn ($artistQuery) => $artistQuery->where('name', 'like', "%{$search}%"));
                        });
                });
            })
            ->orderBy('title');

        return SongResource::collection($query->paginate(15)->withQueryString());
    }

    public function store(SongRequest $request)
    {
        $data = $request->validated();
        $storedAudioPath = null;

        try {
            $song = DB::transaction(function () use ($request, &$data, &$storedAudioPath) {
                if (!empty($data['album_title'])) {
                    $artist = Artist::firstOrCreate(
                        ['name' => $data['artist_name']],
                        ['genre' => $data['artist_genre'] ?? null],
                    );
                    $album = Album::withTrashed()->firstOrNew([
                        'title' => mb_strtoupper($data['album_title'], 'UTF-8'),
                        'artist_id' => $artist->id,
                    ]);
                    $album->release_year = $data['album_release_year'];
                    if (!empty($data['album_cover_url'])) {
                        $album->cover_image = $data['album_cover_url'];
                    }
                    $album->save();
                    if ($album->trashed()) {
                        $album->restore();
                    }
                    $data['album_id'] = $album->id;
                    $data['cover_image'] = $album->cover_image;
                } else {
                    $album = Album::findOrFail($data['album_id']);
                    $data['cover_image'] = $data['cover_image'] ?? $album->cover_image;
                }

                unset($data['album_title'], $data['album_release_year'], $data['artist_name'], $data['artist_genre'], $data['album_cover_url']);

                if ($request->hasFile('audio_file')) {
                    $storedAudioPath = $request->file('audio_file')->store('songs', 'public');
                    $data['audio_url'] = url('/api/stream/'.basename($storedAudioPath));
                }

                return Song::create($data)->load('album.artist');
            });
        } catch (Throwable $error) {
            if ($storedAudioPath !== null) {
                Storage::disk('public')->delete($storedAudioPath);
            }
            throw $error;
        }

        return new SongResource($song);
    }

    public function show(Song $song)
    {
        return new SongResource($song->load('album.artist'));
    }

    public function update(SongRequest $request, Song $song)
    {
        $data = $request->validated();
        if ($request->hasFile('audio_file')) {
            $path = $request->file('audio_file')->store('songs', 'public');
            $data['audio_url'] = url('/api/stream/'.basename($path));
        }
        $song->update($data);

        return new SongResource($song->fresh('album.artist'));
    }

    public function destroy(Song $song)
    {
        $song->delete();

        return response()->json(['message' => 'Música excluída com sucesso.']);
    }
}
