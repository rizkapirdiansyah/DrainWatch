<?php

namespace App\Http\Responses;

use App\Http\Responses\Concerns\RedirectsToCurrentTeam;
use Illuminate\Http\JsonResponse;
use Laravel\Fortify\Contracts\RegisterResponse as RegisterResponseContract;
use Laravel\Fortify\Fortify;
use Symfony\Component\HttpFoundation\Response;

class RegisterResponse implements RegisterResponseContract
{
    use RedirectsToCurrentTeam;

    public function toResponse($request): Response
    {
        $targetUrl = $this->determineRedirectTarget($request, Fortify::redirects('register'));

        return $request->wantsJson()
            ? new JsonResponse(['two_factor' => false, 'redirect' => $targetUrl], 201)
            : redirect()->to($targetUrl);
    }
}
