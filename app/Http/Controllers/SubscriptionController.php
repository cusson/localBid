<?php

namespace App\Http\Controllers;

use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Laravel\Cashier\Exceptions\IncompletePayment;

class SubscriptionController extends Controller
{
    use ApiResponse;

    public function subscribe(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'plan'             => 'required|string',
            'payment_method'   => 'required|string',
        ]);

        $user = $request->user();

        try {
            $user->createOrGetStripeCustomer();
            $user->updateDefaultPaymentMethod($validated['payment_method']);

            $subscription = $user->newSubscription('default', $validated['plan'])
                ->create($validated['payment_method']);

            return $this->successResponse([
                'subscription_id' => $subscription->id,
                'status'          => $subscription->stripe_status,
                'plan'            => $subscription->stripe_price,
            ], 'Subscription created successfully', 201);
        } catch (IncompletePayment $e) {
            return $this->errorResponse('Payment incomplete: ' . $e->getMessage(), null, 402);
        } catch (\Exception $e) {
            return $this->errorResponse('Subscription failed: ' . $e->getMessage(), null, 500);
        }
    }

    public function unsubscribe(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user->subscribed('default')) {
            return $this->errorResponse('No active subscription found', null, 400);
        }

        $user->subscription('default')->cancel();

        return $this->successResponse(null, 'Subscription cancelled successfully');
    }

    public function status(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user->subscribed('default')) {
            return $this->successResponse([
                'subscribed' => false,
                'status'     => null,
                'plan'       => null,
            ], 'No active subscription');
        }

        $subscription = $user->subscription('default');

        return $this->successResponse([
            'subscribed'      => true,
            'status'          => $subscription->stripe_status,
            'plan'            => $subscription->stripe_price,
            'ends_at'         => $subscription->ends_at,
            'trial_ends_at'   => $subscription->trial_ends_at,
        ], 'Subscription status retrieved');
    }
}
