<?php

namespace App\Http\Controllers;

use App\Http\Resources\OfferResource;
use App\Jobs\ExpireAcceptedOffer;
use App\Models\Offer;
use App\Models\Product;
use App\Notifications\NewOfferNotification;
use App\Notifications\OfferStatusNotification;
use App\Services\OfferService;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redis;

class OfferController extends Controller
{
    use ApiResponse;

    public function __construct(private OfferService $offerService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->hasRole('customer')) {
            $offers = Offer::with(['product.vendor', 'customer'])
                ->where('customer_id', $user->id)
                ->latest()
                ->paginate(20);
        } else {
            $offers = Offer::with(['product', 'customer'])
                ->whereHas('product', fn ($q) => $q->where('vendor_id', $user->id))
                ->latest()
                ->paginate(20);
        }

        return $this->successResponse(OfferResource::collection($offers), 'Offers retrieved');
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_id'  => 'required|exists:products,id',
            'offer_price' => 'required|numeric|min:0',
        ]);

        $product = Product::findOrFail($validated['product_id']);

        if (! $product->is_active) {
            return $this->errorResponse('This product is not available', null, 400);
        }

        $existingOffer = Offer::where('product_id', $product->id)
            ->where('customer_id', $request->user()->id)
            ->whereIn('status', ['pending', 'countered'])
            ->first();

        if ($existingOffer) {
            return $this->errorResponse('You already have an active offer on this product', null, 400);
        }

        $offer = Offer::create([
            'product_id'  => $validated['product_id'],
            'customer_id' => $request->user()->id,
            'offer_price' => $validated['offer_price'],
            'status'      => 'pending',
        ]);

        // Notify vendor about the new offer
        $vendor = $product->vendor;
        if ($vendor && $vendor->fcm_token) {
            $vendor->notify(new NewOfferNotification($offer->load(['product', 'customer'])));
        }

        return $this->successResponse(new OfferResource($offer->load(['product', 'customer'])), 'Offer submitted successfully', 201);
    }

    public function counter(Request $request, Offer $offer): JsonResponse
    {
        $user = $request->user();

        if ($offer->product->vendor_id !== $user->id) {
            return $this->forbiddenResponse('You do not own this product');
        }

        if (! in_array($offer->status, ['pending', 'countered'])) {
            return $this->errorResponse('Offer cannot be countered in its current state', null, 400);
        }

        $validated = $request->validate([
            'counter_price' => 'required|numeric|min:0',
        ]);

        $offer = $this->offerService->counter($offer, $validated['counter_price']);

        // Notify customer
        $customer = $offer->customer;
        if ($customer && $customer->fcm_token) {
            $customer->notify(new OfferStatusNotification($offer->load('product'), 'countered'));
        }

        return $this->successResponse(new OfferResource($offer->load(['product', 'customer'])), 'Counter offer submitted');
    }

    public function accept(Request $request, Offer $offer): JsonResponse
    {
        $user = $request->user();

        if ($offer->product->vendor_id !== $user->id) {
            return $this->forbiddenResponse('You do not own this product');
        }

        if (! in_array($offer->status, ['pending', 'countered'])) {
            return $this->errorResponse('Offer cannot be accepted in its current state', null, 400);
        }

        $offer = $this->offerService->accept($offer);

        // Set Redis TTL for 24 hours
        Redis::setex("offer:accepted:{$offer->id}", 86400, 'active');

        // Dispatch expiry job after 24 hours
        ExpireAcceptedOffer::dispatch($offer)->delay(now()->addHours(24));

        // Notify customer
        $customer = $offer->customer;
        if ($customer && $customer->fcm_token) {
            $customer->notify(new OfferStatusNotification($offer->load('product'), 'accepted'));
        }

        return $this->successResponse(new OfferResource($offer->load(['product', 'customer'])), 'Offer accepted');
    }

    public function decline(Request $request, Offer $offer): JsonResponse
    {
        $user = $request->user();

        if ($offer->product->vendor_id !== $user->id) {
            return $this->forbiddenResponse('You do not own this product');
        }

        if (! in_array($offer->status, ['pending', 'countered'])) {
            return $this->errorResponse('Offer cannot be declined in its current state', null, 400);
        }

        $offer = $this->offerService->decline($offer);

        // Notify customer
        $customer = $offer->customer;
        if ($customer && $customer->fcm_token) {
            $customer->notify(new OfferStatusNotification($offer->load('product'), 'declined'));
        }

        return $this->successResponse(new OfferResource($offer->load(['product', 'customer'])), 'Offer declined');
    }

    public function contact(Request $request, Offer $offer): JsonResponse
    {
        $user = $request->user();

        if ($offer->customer_id !== $user->id) {
            return $this->forbiddenResponse('You do not own this offer');
        }

        if ($offer->status !== 'accepted') {
            return $this->errorResponse('Contact details are only available for accepted offers', null, 403);
        }

        if ($offer->expires_at && $offer->expires_at->isPast()) {
            return $this->errorResponse('This offer has expired', null, 410);
        }

        $vendor  = $offer->product->vendor;
        $product = $offer->product;

        return $this->successResponse([
            'vendor_name'  => $vendor->name,
            'vendor_phone' => $vendor->phone,
            'product_name' => $product->name,
            'lat'          => $product->lat,
            'lng'          => $product->lng,
        ], 'Contact details retrieved');
    }
}
