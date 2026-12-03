<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAlbumRequest;
use App\Http\Resources\AlbumResource;
use App\Models\Album;
use Illuminate\Http\Request;

class AlbumController extends Controller
{
    public function index(Request $request)
    {
        $query = Album::with(['artist', 'songs']);
        if ($request->filled('search')) {
            $term = $request->string('search')->trim()->toString();
            $query->where('title', 'like', "%{$term}%");
        }

        return AlbumResource::collection($query->latest()->paginate(12));
    }

    public function store(StoreAlbumRequest $request)
    {
        $data = $request->validated();
        if ($request->hasFile('cover_image')) {
            $path = $request->file('cover_image')->store('covers', 'public');
            $data['cover_image'] = asset('storage/'.$path);
        }

        return (new AlbumResource(Album::create($data)->load(['artist', 'songs'])))
            ->response()->setStatusCode(201);
    }

    public function show(Album $album)
    {
        return new AlbumResource($album->load(['artist', 'songs']));
    }

    public function update(StoreAlbumRequest $request, Album $album)
    {
        $data = $request->validated();
        if ($request->hasFile('cover_image')) {
            $path = $request->file('cover_image')->store('covers', 'public');
            $data['cover_image'] = asset('storage/'.$path);
        }
        $album->update($data);

        return new AlbumResource($album->fresh(['artist', 'songs']));
    }

    public function destroy(Album $album)
    {
        $album->delete();

        return response()->json(['message' => 'Álbum movido para a lixeira com sucesso.']);
    }
}
