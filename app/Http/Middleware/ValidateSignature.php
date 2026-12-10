<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Routing\Exceptions\InvalidSignatureException;
use Illuminate\Routing\Middleware\ValidateSignature as BaseValidateSignature;

class ValidateSignature extends BaseValidateSignature
{
    /**
     * Handle an incoming request.
     *
     * Validates cryptographic signature strictly with APP_KEY.
     * Also accommodates host variations (e.g. 127.0.0.1 vs localhost or APP_URL)
     * so legitimate local development links are never rejected with a false-positive 403.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @param  array|null  ...$args
     * @return mixed
     *
     * @throws \Illuminate\Routing\Exceptions\InvalidSignatureException
     */
    public function handle($request, Closure $next, ...$args)
    {
        [$relative, $ignore] = $this->parseArguments($args);

        if (self::hasValidSignatureWithHostAliases($request, $ignore, $relative)) {
            return $next($request);
        }

        throw new InvalidSignatureException;
    }

    /**
     * Determine if a request has a valid cryptographic signature, accounting for
     * local host aliases (localhost <-> 127.0.0.1) and configured APP_URL.
     *
     * @param  array<int, string>  $ignore
     */
    public static function hasValidSignatureWithHostAliases(Request $request, array $ignore = [], bool $relative = false): bool
    {
        // 1. Standard Laravel signature check on the incoming request
        if ($request->hasValidSignatureWhileIgnoring($ignore, ! $relative)) {
            return true;
        }

        if (! $request->query('signature')) {
            return false;
        }

        // 2. Check alternate local host (localhost <-> 127.0.0.1)
        $currentHost = $request->getHost();
        $alternateHost = match ($currentHost) {
            'localhost' => '127.0.0.1',
            '127.0.0.1' => 'localhost',
            default => null,
        };

        if ($alternateHost && self::matchesSignatureForHost($request, $alternateHost, $request->getPort(), $ignore, $relative)) {
            return true;
        }

        // 3. Check against configured APP_URL host
        $appUrl = config('app.url');
        if ($appUrl) {
            $appHost = parse_url($appUrl, PHP_URL_HOST);
            $appPort = parse_url($appUrl, PHP_URL_PORT);

            if ($appHost && ($appHost !== $currentHost || ($appPort && (int) $appPort !== (int) $request->getPort()))) {
                if (self::matchesSignatureForHost($request, $appHost, $appPort ? (int) $appPort : null, $ignore, $relative)) {
                    return true;
                }
            }
        }

        // 4. Relative signature check (when URL was explicitly signed without host)
        return $request->hasValidRelativeSignature($ignore);
    }

    /**
     * Clone request with an alternate host/port and verify signature strictly.
     *
     * @param  array<int, string>  $ignore
     */
    protected static function matchesSignatureForHost(
        Request $request,
        string $host,
        ?int $port,
        array $ignore,
        bool $relative,
    ): bool {
        $clone = $request->duplicate();
        $hostWithPort = $host.($port ? ":{$port}" : '');
        $clone->headers->set('HOST', $hostWithPort);
        $clone->server->set('HTTP_HOST', $hostWithPort);
        $clone->server->set('SERVER_NAME', $host);

        if ($port) {
            $clone->server->set('SERVER_PORT', (string) $port);
        }

        return $clone->hasValidSignatureWhileIgnoring($ignore, ! $relative);
    }
}
