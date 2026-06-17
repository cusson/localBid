<?php

namespace App\Http\Middleware;

use App\Traits\ApiResponse;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckVendorSubscription
{
    use ApiResponse;

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || ! $user->hasRole('vendor')) {
            return $this->forbiddenResponse('Only vendors can access this resource')->prepare($request);
        }

        if (! $user->subscribed('default')) {
            return $this->errorResponse(
                'An active subscription is required to create product listings.',
                null,
                402
            )->prepare($request);
        }

        return $next($request);
    }
}
