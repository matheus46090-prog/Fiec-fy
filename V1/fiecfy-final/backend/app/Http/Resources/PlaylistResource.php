<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PlaylistResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'img_url_playlist' => $this->img_url_playlist,
            'created_at' => $this->created_at,
            'songs' => SongResource::collection($this->whenLoaded('songs')),
        ];
    }
}
