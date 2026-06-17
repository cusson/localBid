<?php

namespace App\Http\Middleware;

use App\Models\ImageSearch;
use App\Traits\ApiResponse;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckImageSearchLimit
{
    use ApiResponse;

    public const FREE_DAILY_LIMIT = 3;

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || ! $user->hasRole('customer')) {
            return $this->forbiddenResponse('Only customers can perform image searches')->prepare($request);
        }

        // Paid subscribers get unlimited image searches
        if ($user->subscribed('default')) {
            return $next($request);
        }

        // Count today's image searches for free tier
        $todayCount = ImageSearch::where('user_id', $user->id)
            ->whereDate('created_at', today())
            ->count();

        if ($todayCount >= self::FREE_DAILY_LIMIT) {
            return $this->errorResponse(
                'You have reached your daily limit of ' . self::FREE_DAILY_LIMIT . ' free image searches. Please subscribe for unlimited searches.',
                ['searches_used' => $todayCount, 'daily_limit' => self::FREE_DAILY_LIMIT],
                429
            )->prepare($request);
        }

        return $next($request);
    }
}
