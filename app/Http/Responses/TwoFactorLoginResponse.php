<?php

namespace App\Http\Responses;

use App\Http\Responses\Concerns\RedirectsToCurrentTeam;
use Illuminate\Http\JsonResponse;
use Laravel\Fortify\Contracts\TwoFactorLoginResponse as TwoFactorLoginResponseContract;
use Laravel\Fortify\Fortify;
use Symfony\Component\HttpFoundation\Response;

class TwoFactorLoginResponse implements TwoFactorLoginResponseContract
{
    use RedirectsToCurrentTeam;

    public function toResponse($request): Response
    {
        $targetUrl = $this->determineRedirectTarget($request, Fortify::redirects('login'));

        return $request->wantsJson()
            ? new JsonResponse(['two_factor' => false, 'redirect' => $targetUrl], 200)
            : redirect()->to($targetUrl);
    }
}
