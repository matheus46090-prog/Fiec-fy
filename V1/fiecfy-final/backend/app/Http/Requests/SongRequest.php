<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SongRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('POST') ? 'required' : 'sometimes';

        return [
            'title' => [$required, 'string', 'max:255'],
            'duration' => [$required, 'integer', 'min:1'],
            'release_year' => [$required, 'integer', 'min:1900', 'max:2100'],
            'album_id' => ['nullable', 'required_without:album_title', 'exists:albums,id'],
            'album_title' => ['nullable', 'required_without:album_id', 'string', 'max:255'],
            'album_release_year' => ['nullable', 'required_with:album_title', 'integer', 'min:1900', 'max:2100'],
            'artist_name' => ['nullable', 'required_with:album_title', 'string', 'min:2', 'max:255'],
            'artist_genre' => ['nullable', 'string', 'max:100'],
            'album_cover_url' => ['nullable', 'url', 'max:500'],
            'cover_image' => ['sometimes', 'nullable', 'string', 'max:500'],
            'audio_file' => ['sometimes', 'nullable', 'file', 'mimes:mp3,wav,ogg', 'max:15360'],
            'audio_url' => ['sometimes', 'nullable', 'string', 'max:500'],
        ];
    }
}
