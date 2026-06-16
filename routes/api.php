<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ImageSearchController;
use App\Http\Controllers\OfferController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\SubscriptionController;
use Illuminate\Support\Facades\Route;
use Laravel\Cashier\Http\Controllers\WebhookController as CashierWebhookController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Public product listing (search)
Route::get('/products', [ProductController::class, 'index']);

// Stripe Webhook (public, no auth — Cashier handles signature verification)
Route::post('/stripe/webhook', [CashierWebhookController::class, 'handleWebhook'])
    ->name('cashier.webhook');

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::patch('/user/fcm-token', [AuthController::class, 'updateFcmToken']);

    // Products - vendor only (subscription required for create)
    Route::middleware(['role:vendor', 'check.vendor.subscription'])->group(function () {
        Route::post('/products', [ProductController::class, 'store']);
    });

    Route::middleware('role:vendor')->group(function () {
        Route::put('/products/{product}', [ProductController::class, 'update']);
        Route::delete('/products/{product}', [ProductController::class, 'destroy']);
    });

    // Offers
    Route::get('/offers', [OfferController::class, 'index']);
    Route::post('/offers', [OfferController::class, 'store'])->middleware('role:customer');
    Route::put('/offers/{offer}/counter', [OfferController::class, 'counter'])->middleware('role:vendor');
    Route::put('/offers/{offer}/accept', [OfferController::class, 'accept'])->middleware('role:vendor');
    Route::put('/offers/{offer}/decline', [OfferController::class, 'decline'])->middleware('role:vendor');
    Route::get('/offers/{offer}/contact', [OfferController::class, 'contact'])->middleware('role:customer');

    // Image Search - customer only
    Route::post('/image-search', [ImageSearchController::class, 'search'])
        ->middleware(['role:customer', 'check.image.search.limit']);

    // Subscriptions
    Route::post('/subscribe', [SubscriptionController::class, 'subscribe']);
    Route::post('/unsubscribe', [SubscriptionController::class, 'unsubscribe']);
    Route::get('/subscription/status', [SubscriptionController::class, 'status']);
});
