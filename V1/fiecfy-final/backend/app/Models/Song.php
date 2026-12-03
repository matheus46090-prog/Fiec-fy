<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Song extends Model
{
    use HasFactory;

    protected $table = 'songs';

    protected $fillable = ['title', 'duration', 'release_year', 'cover_image', 'audio_url', 'album_id'];

    // Accessor: converte duração em segundos para MM:SS
    protected function formattedDuration(): Attribute
    {
        return Attribute::make(
            get: fn () => sprintf('%02d:%02d', floor($this->duration / 60), $this->duration % 60),
        );
    }

    public function album()
    {
        return $this->belongsTo(Album::class);
    }

    public function playlists()
    {
        return $this->belongsToMany(Playlist::class, 'playlist_song', 'song_id', 'playlist_id')->withTimestamps();
    }
}
