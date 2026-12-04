<?php

namespace Tests\Feature;

use App\Models\Album;
use App\Models\Artist;
use App\Models\Playlist;
use App\Models\Song;
use App\Models\User;
use Database\Seeders\InitialMusicCatalogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_returns_a_token_and_never_exposes_password(): void
    {
        Mail::fake();

        $response = $this->postJson('/api/register', [
            'name' => 'Teste',
            'email' => 'test@example.test',
            'password' => 'secret123',
        ]);

        $response->assertCreated()
            ->assertJsonStructure(['user' => ['id', 'name', 'email'], 'token'])
            ->assertJsonMissingPath('user.password');
        $this->assertDatabaseHas('users', ['email' => 'test@example.test']);
    }

    public function test_playlist_endpoints_require_authentication(): void
    {
        $this->getJson('/api/playlists')
            ->assertUnauthorized()
            ->assertJsonPath('erro', true);
    }

    public function test_authenticated_user_can_create_a_playlist_with_resource_payload(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'sanctum')
            ->postJson('/api/playlists', ['name' => 'Minha coleção'])
            ->assertCreated()
            ->assertJsonPath('data.name', 'Minha coleção')
            ->assertJsonMissingPath('data.user_id');
    }

    public function test_registration_rejects_crlf_in_email_address(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Teste',
            'email' => "test@example.test\r\nBcc: attacker@example.test",
            'password' => 'secret123',
        ])->assertUnprocessable()->assertJsonStructure(['erros' => ['email']]);
    }

    public function test_a_user_cannot_read_another_users_playlist(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $playlist = Playlist::create(['name' => 'Privada', 'user_id' => $owner->id]);

        $this->actingAs($otherUser, 'sanctum')
            ->getJson('/api/playlists/'.$playlist->id)
            ->assertNotFound();
    }

    public function test_invalid_album_patch_is_rejected_by_form_request(): void
    {
        $artist = Artist::factory()->create();
        $album = Album::factory()->create(['artist_id' => $artist->id]);

        $this->actingAs(User::factory()->create(), 'sanctum')
            ->patchJson('/api/albums/'.$album->id, ['release_year' => 1700])
            ->assertUnprocessable()
            ->assertJsonPath('erro', true);
    }

    public function test_song_search_is_applied_server_side_and_paginated(): void
    {
        Song::factory()->create(['title' => 'FiecSearchSong']);
        Song::factory()->create(['title' => 'DifferentTrack']);

        $this->getJson('/api/songs?search=FiecSearchSong')
            ->assertOk()
            ->assertJsonPath('data.0.title', 'FiecSearchSong')
            ->assertJsonPath('meta.per_page', 15)
            ->assertJsonPath('meta.total', 1);
    }

    public function test_initial_music_catalog_seeds_only_available_tracks_idempotently(): void
    {
        Storage::fake('public');
        foreach (['musica1.mp3', 'musica2.mp3', 'musica3.mp3', 'musica4.mp3', 'musica5.mp3'] as $file) {
            Storage::disk('public')->put('songs/'.$file, 'audio');
        }

        $this->seed(InitialMusicCatalogSeeder::class);
        $this->seed(InitialMusicCatalogSeeder::class);

        $this->assertDatabaseCount('songs', 5);
        $this->assertDatabaseHas('songs', [
            'title' => 'Bohemian Rhapsody',
            'audio_url' => 'http://localhost/api/stream/musica1.mp3',
        ]);
        $this->assertDatabaseHas('songs', [
            'title' => 'Enter Sandman',
            'audio_url' => 'http://localhost/api/stream/musica3.mp3',
        ]);
        $this->assertDatabaseHas('albums', [
            'title' => 'METALLICA',
            'cover_image' => 'https://upload.wikimedia.org/wikipedia/en/2/2c/Metallica_-_Metallica_cover.jpg',
        ]);
        $this->assertDatabaseHas('songs', ['title' => 'Duality']);
    }

    public function test_catalog_mapping_migration_corrects_wrong_audio_and_slipknot_art(): void
    {
        $queen = Artist::factory()->create(['name' => 'Queen']);
        $hotSpace = Album::factory()->create(['title' => 'HOT SPACE', 'artist_id' => $queen->id]);
        $wrongTrack = Song::factory()->create([
            'title' => 'You Don\'t Fool Me',
            'album_id' => $hotSpace->id,
            'audio_url' => 'http://localhost/api/stream/musica3.mp3',
        ]);
        $slipknot = Artist::factory()->create(['name' => 'Slipknot']);
        $slipknotAlbum = Album::factory()->create([
            'title' => 'SLIPKNOT',
            'artist_id' => $slipknot->id,
            'cover_image' => 'https://example.test/old-cover.jpg',
        ]);
        Song::factory()->create(['title' => 'Duality', 'album_id' => $slipknotAlbum->id]);
        Song::factory()->create(['title' => 'Psychosocial', 'album_id' => $slipknotAlbum->id]);

        $environment = app()->environment();
        app()->detectEnvironment(fn () => 'production');
        try {
            $migration = require database_path('migrations/2026_12_04_000001_correct_catalog_track_mappings.php');
            $migration->up();
        } finally {
            app()->detectEnvironment(fn () => $environment);
        }

        $correctedTrack = $wrongTrack->fresh('album.artist');
        $this->assertSame('Enter Sandman', $correctedTrack->title);
        $this->assertSame('Metallica', $correctedTrack->album->artist->name);
        $this->assertSame('http://localhost/api/stream/musica3.mp3', $correctedTrack->audio_url);
        $this->assertDatabaseMissing('songs', ['title' => 'You Don\'t Fool Me']);
        $this->assertDatabaseHas('songs', [
            'title' => 'Psychosocial',
            'cover_image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGUAsFxPGPmdLUYBHcCmT3o7-5xaQgFABO7jPDqrAgnU2C2gAUQvpny6MY&s=10',
        ]);
    }

    public function test_authenticated_user_can_upload_a_song_to_the_stream_route(): void
    {
        Storage::fake('public');
        $artist = Artist::factory()->create();
        $album = Album::factory()->create(['artist_id' => $artist->id]);

        $response = $this->actingAs(User::factory()->create(), 'sanctum')
            ->post('/api/songs', [
                'title' => 'Uploaded from computer',
                'duration' => 180,
                'release_year' => 2025,
                'album_id' => $album->id,
                'audio_file' => UploadedFile::fake()->create('local-track.mp3', 3 * 1024, 'audio/mpeg'),
            ]);

        $response->assertCreated()
            ->assertJsonPath('data.title', 'Uploaded from computer');

        $audioUrl = $response->json('data.audio_url');
        $streamPath = parse_url($audioUrl, PHP_URL_PATH);
        $this->assertMatchesRegularExpression('#^/api/stream/[^/]+\.mp3$#', $streamPath);
        Storage::disk('public')->assertExists('songs/'.basename($streamPath));
        $this->get($streamPath)->assertOk();
    }

    public function test_authenticated_user_can_create_an_album_and_upload_a_song_together(): void
    {
        Storage::fake('public');

        $response = $this->actingAs(User::factory()->create(), 'sanctum')
            ->post('/api/songs', [
                'title' => 'A new track',
                'duration' => 210,
                'release_year' => 2025,
                'album_title' => 'Custom album',
                'album_release_year' => 2024,
                'artist_name' => 'New artist',
                'artist_genre' => 'Rock',
                'album_cover_url' => 'https://example.test/cover.jpg',
                'audio_file' => UploadedFile::fake()->create('new-track.mp3', 10, 'audio/mpeg'),
            ]);

        $response->assertCreated()
            ->assertJsonPath('data.album.title', 'CUSTOM ALBUM')
            ->assertJsonPath('data.album.cover_image', 'https://example.test/cover.jpg')
            ->assertJsonPath('data.album.artist.name', 'New artist')
            ->assertJsonPath('data.cover_image', 'https://example.test/cover.jpg');

        $this->assertDatabaseHas('artists', ['name' => 'New artist', 'genre' => 'Rock']);
        $this->assertDatabaseHas('albums', ['title' => 'CUSTOM ALBUM', 'release_year' => 2024]);
        $this->assertDatabaseHas('songs', ['title' => 'A new track']);
    }
}
