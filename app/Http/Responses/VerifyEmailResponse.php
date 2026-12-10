<?php

namespace App\Http\Responses;

use App\Http\Responses\Concerns\RedirectsToCurrentTeam;
use Illuminate\Http\JsonResponse;
use Laravel\Fortify\Contracts\VerifyEmailResponse as VerifyEmailResponseContract;
use Laravel\Fortify\Fortify;
use Symfony\Component\HttpFoundation\Response;

class VerifyEmailResponse implements VerifyEmailResponseContract
{
    use RedirectsToCurrentTeam;

    public function toResponse($request): Response
    {
        // Clear any residual email/verify intended URL so it doesn't loop
        $intended = $request->session()->get('url.intended');
        if ($intended && str_contains($intended, 'email/verify')) {
            $request->session()->forget('url.intended');
        }

        $user = $request->user();
        if ($user && ($user->role === 'admin' || (method_exists($user, 'isAdmin') && $user->isAdmin()))) {
            $targetUrl = route('admin.dashboard', absolute: false).'?verified=1';
        } else {
            $targetUrl = $this->redirectPathForCurrentTeam($request, Fortify::redirects('email-verification')).'?verified=1';
        }

        return $request->wantsJson()
            ? new JsonResponse('', 204)
            : redirect()->to($targetUrl);
    }
}
