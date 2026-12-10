<?php

namespace App\Http\Responses\Concerns;

use App\Http\Middleware\ValidateSignature;
use App\Models\Team;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;

trait RedirectsToCurrentTeam
{
    /**
     * Resolve the appropriate, sanitized redirect target URL for the authenticated user.
     * Prevents stale signatures, invalid hosts, redirect loops, and cross-role leaks.
     */
    protected function determineRedirectTarget(Request $request, string $fallback = '/dashboard'): string
    {
        $user = $request->user();

        // 1. Calculate default role-based redirect
        if ($user && ($user->role === 'admin' || (method_exists($user, 'isAdmin') && $user->isAdmin()))) {
            $defaultUrl = route('admin.dashboard', absolute: false);
        } else {
            $defaultUrl = $this->redirectPathForCurrentTeam($request, $fallback);
        }

        // 2. Inspect session url.intended
        $intended = $request->session()->get('url.intended');

        if (! $intended || ! is_string($intended)) {
            $request->session()->forget('url.intended');

            return $defaultUrl;
        }

        // Parse path and query
        $parsed = parse_url($intended);
        $path = $parsed['path'] ?? '/';
        $query = $parsed['query'] ?? '';

        // Discard any auth or root paths
        if (in_array(rtrim($path, '/'), ['', '/login', '/register', '/forgot-password', '/reset-password'], true)) {
            $request->session()->forget('url.intended');

            return $defaultUrl;
        }

        // Discard verification or signed URLs if user is already verified or if user is admin
        $isSignedOrVerification = str_contains($query, 'signature=') || str_contains($path, 'email/verify');
        if ($isSignedOrVerification) {
            if (! $user || $user->hasVerifiedEmail() || $user->role === 'admin') {
                $request->session()->forget('url.intended');

                return $defaultUrl;
            }

            // If not verified, check if signature is still valid (allowing local host aliases)
            $intendedReq = Request::create($intended);
            if (! ValidateSignature::hasValidSignatureWithHostAliases($intendedReq)) {
                // If invalid or expired, forget intended to prevent 403
                $request->session()->forget('url.intended');

                return $defaultUrl;
            }
        }

        // Role authorization check for intended URL
        if ($user && ($user->role === 'admin' || (method_exists($user, 'isAdmin') && $user->isAdmin()))) {
            // Admins should stay within /admin paths unless explicitly allowed
            if (! str_starts_with($path, '/admin')) {
                $request->session()->forget('url.intended');

                return $defaultUrl;
            }
        } else {
            // Regular citizens must not be redirected to admin paths
            if (str_starts_with($path, '/admin')) {
                $request->session()->forget('url.intended');

                return $defaultUrl;
            }
        }

        $request->session()->forget('url.intended');

        // Normalize internal/local hosts to a relative path so Laravel keeps the current browser origin
        if (! isset($parsed['host'])) {
            return $path.($query ? '?'.$query : '');
        }

        $allowedHosts = array_filter([
            $request->getHost(),
            'localhost',
            '127.0.0.1',
            parse_url((string) config('app.url'), PHP_URL_HOST) ?: null,
        ]);

        if (in_array($parsed['host'], $allowedHosts, true)) {
            return $path.($query ? '?'.$query : '');
        }

        // Reject untrusted external intended hosts
        return $defaultUrl;
    }

    protected function redirectPathForCurrentTeam(Request $request, string $redirect): string
    {
        $team = $this->currentTeam($request);

        if (! $team) {
            return $redirect;
        }

        URL::defaults(['current_team' => $team->slug]);

        return "/{$team->slug}{$redirect}";
    }

    protected function currentTeam(Request $request): ?Team
    {
        $user = $request->user();

        if (! $user) {
            return null;
        }

        return $user->currentTeam ?? $user->personalTeam();
    }
}
