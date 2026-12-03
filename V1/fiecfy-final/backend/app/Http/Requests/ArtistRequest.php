<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ArtistRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('POST') ? 'required' : 'sometimes';

        return [
            'name' => [$required, 'string', 'min:2', 'max:255'],
            'genre' => ['sometimes', 'nullable', 'string', 'max:100'],
            'profile_pic_url' => ['sometimes', 'nullable', 'string', 'max:500'],
        ];
    }
}
