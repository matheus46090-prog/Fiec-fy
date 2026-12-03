<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SongResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'duration' => $this->duration,
            'duration_formatted' => $this->formatted_duration,
            'release_year' => $this->release_year,
            'cover_image' => $this->cover_image,
            'audio_url' => $this->audio_url,
            'album' => $this->whenLoaded('album', fn () => [
                'id' => $this->album->id,
                'title' => $this->album->title,
                'cover_image' => $this->album->cover_image,
                'artist' => $this->album->relationLoaded('artist') ? [
                    'id' => $this->album->artist->id,
                    'name' => $this->album->artist->name,
                ] : null,
            ]),
        ];
    }
}
