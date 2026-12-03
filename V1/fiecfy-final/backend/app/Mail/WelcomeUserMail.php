<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class WelcomeUserMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public User $user) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Bem-vindo ao fiecCfy! 🎵');
    }

    public function content(): Content
    {
        return new Content(
            htmlString: "<h1>Olá, {$this->user->name}!</h1><p>Sua conta no <strong>fiecCfy</strong> foi criada com sucesso. Aproveite suas músicas e playlists!</p>"
        );
    }
}
