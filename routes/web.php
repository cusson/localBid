<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'success' => true,
        'message' => 'LocalBid API',
        'data'    => [
            'version' => '1.0.0',
            'docs'    => url('/api'),
        ],
    ]);
});
