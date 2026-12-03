<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AlbumResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return ['id' => $this->id, 'title' => $this->title, 'release_year' => $this->release_year, 'cover_image' => $this->cover_image, 'artist' => $this->whenLoaded('artist', fn () => ['id' => $this->artist->id, 'name' => $this->artist->name]), 'songs' => SongResource::collection($this->whenLoaded('songs'))];
    }
}
