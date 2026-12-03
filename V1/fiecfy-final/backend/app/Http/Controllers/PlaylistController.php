<?php

namespace App\Http\Controllers;

use App\Http\Requests\PlaylistRequest;
use App\Http\Resources\PlaylistResource;
use App\Models\Playlist;
use Illuminate\Http\Request;

class PlaylistController extends Controller
{
    private function owned(Request $request)
    {
        return Playlist::with(['songs.album.artist'])
            ->where('user_id', $request->user()->id);
    }

    private function authorizeOwner(Request $request, Playlist $playlist): void
    {
        abort_unless($playlist->user_id === $request->user()->id, 404);
    }

    public function index(Request $request)
    {
        return PlaylistResource::collection($this->owned($request)->latest()->paginate(15));
    }

    public function store(PlaylistRequest $request)
    {
        $data = $request->validated();
        $playlist = Playlist::create([
            ...$data,
            'user_id' => $request->user()->id,
        ]);

        return (new PlaylistResource($playlist->load('songs.album.artist')))
            ->response()->setStatusCode(201);
    }

    public function update(PlaylistRequest $request, Playlist $playlist)
    {
        $this->authorizeOwner($request, $playlist);
        $playlist->update($request->validated());

        return new PlaylistResource($playlist->fresh('songs.album.artist'));
    }

    public function show(Request $request, Playlist $playlist)
    {
        $this->authorizeOwner($request, $playlist);

        return new PlaylistResource($playlist->load('songs.album.artist'));
    }

    public function destroy(Request $request, Playlist $playlist)
    {
        $this->authorizeOwner($request, $playlist);
        $playlist->delete();

        return response()->json(['message' => 'Playlist removida com sucesso.']);
    }

    public function addSong(Request $request, Playlist $playlist)
    {
        $this->authorizeOwner($request, $playlist);
        $data = $request->validate(['song_id' => ['required', 'exists:songs,id']]);
        $playlist->songs()->syncWithoutDetaching([$data['song_id']]);

        return new PlaylistResource($playlist->load('songs.album.artist'));
    }

    public function removeSong(Request $request, Playlist $playlist, int $songId)
    {
        $this->authorizeOwner($request, $playlist);
        $playlist->songs()->detach($songId);

        return new PlaylistResource($playlist->load('songs.album.artist'));
    }
}
