<?php

namespace App\Http\Controllers;

use App\Http\Requests\ArtistRequest;
use App\Http\Resources\ArtistResource;
use App\Models\Artist;
use Illuminate\Http\Request;

class ArtistController extends Controller
{
    public function index(Request $request)
    {
        $query = Artist::with('albums')->orderBy('name');
        if ($request->filled('search')) {
            $term = $request->string('search')->trim()->toString();
            $query->where('name', 'like', "%{$term}%");
        }

        return ArtistResource::collection($query->paginate(15));
    }

    public function store(ArtistRequest $request)
    {
        return (new ArtistResource(Artist::create($request->validated())))
            ->response()->setStatusCode(201);
    }

    public function show(Artist $artist)
    {
        return new ArtistResource($artist->load('albums.songs'));
    }

    public function update(ArtistRequest $request, Artist $artist)
    {
        $artist->update($request->validated());

        return new ArtistResource($artist->fresh('albums'));
    }

    public function destroy(Artist $artist)
    {
        $artist->delete();

        return response()->json(['message' => 'Artista excluído com sucesso.']);
    }
}
