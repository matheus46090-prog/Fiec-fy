<?php

namespace Database\Factories;

use App\Models\Album;
use App\Models\Song;
use Illuminate\Database\Eloquent\Factories\Factory;

class SongFactory extends Factory
{
    protected $model = Song::class;

    public function definition(): array
    {
        return ['title' => fake()->words(4, true), 'duration' => fake()->numberBetween(150, 360), 'release_year' => fake()->numberBetween(1990, 2026), 'cover_image' => fake()->imageUrl(500, 500, 'music'), 'audio_url' => null, 'album_id' => Album::factory()];
    }
}
