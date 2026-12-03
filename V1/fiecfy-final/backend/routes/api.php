<?php

use App\Http\Controllers\AlbumController;
use App\Http\Controllers\ArtistController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PlaylistController;
use App\Http\Controllers\SongController;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

Route::middleware('throttle:6,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});
Route::get('/stream/{filename}', function (string $filename) {
    $path = Storage::disk('public')->path('songs/'.basename($filename));
    abort_unless(is_file($path), 404);

    $contentType = mime_content_type($path) ?: 'application/octet-stream';

    return response()->file($path, ['Content-Type' => $contentType, 'Accept-Ranges' => 'bytes']);
});
Route::get('/artists', [ArtistController::class, 'index']);
Route::get('/artists/{artist}', [ArtistController::class, 'show']);
Route::get('/albums', [AlbumController::class, 'index']);
Route::get('/albums/{album}', [AlbumController::class, 'show']);
Route::get('/songs', [SongController::class, 'index']);
Route::get('/songs/{song}', [SongController::class, 'show']);
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::apiResource('/artists', ArtistController::class)->only(['store', 'update', 'destroy']);
    Route::apiResource('/albums', AlbumController::class)->only(['store', 'update', 'destroy']);
    Route::apiResource('/songs', SongController::class)->only(['store', 'update', 'destroy']);
    Route::apiResource('/playlists', PlaylistController::class);
    Route::post('/playlists/{playlist}/songs', [PlaylistController::class, 'addSong']);
    Route::delete('/playlists/{playlist}/songs/{songId}', [PlaylistController::class, 'removeSong']);
});
