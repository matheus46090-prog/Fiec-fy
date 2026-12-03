<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Mail\WelcomeUserMail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

class AuthController extends Controller
{
    public function register(RegisterRequest $request)
    {
        $user = User::create($request->validated());
        try {
            Mail::to($user->email)->send(new WelcomeUserMail($user));
        } catch (\Throwable) { /* o e-mail não bloqueia o cadastro */
        }

        return response()->json(['message' => 'Usuário cadastrado com sucesso!', 'user' => new UserResource($user), 'token' => $user->createToken('fiecfy-app')->plainTextToken], 201);
    }

    public function login(LoginRequest $request)
    {
        $user = User::where('email', $request->validated('email'))->first();
        if (! $user || ! Hash::check($request->validated('password'), $user->password)) {
            return response()->json(['message' => 'E-mail ou senha inválidos.'], 401);
        }

        return response()->json(['message' => 'Login realizado com sucesso!', 'user' => new UserResource($user), 'token' => $user->createToken('fiecfy-app')->plainTextToken]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Logout realizado com sucesso.']);
    }

    public function me(Request $request)
    {
        return new UserResource($request->user());
    }
}
