<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProductResource;
use App\Jobs\DeleteExpiredImage;
use App\Models\ImageSearch;
use App\Models\Product;
use App\Models\User;
use App\Notifications\ImageSearchAlert;
use App\Services\ImageSearchService;
use App\Services\LocationService;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ImageSearchController extends Controller
{
    use ApiResponse;

    public function __construct(
        private ImageSearchService $imageSearchService,
        private LocationService $locationService
    ) {
    }

    public function search(Request $request): JsonResponse
    {
        $request->validate([
            'image' => 'required|image|max:10240',
            'lat'   => 'nullable|numeric|between:-90,90',
            'lng'   => 'nullable|numeric|between:-180,180',
        ]);

        $user = $request->user();

        // Upload image to S3
        $path = $request->file('image')->store('image-searches', 's3');

        // Create image search record
        $imageSearch = ImageSearch::create([
            'user_id'    => $user->id,
            'file_path'  => $path,
            'expires_at' => now()->addMinutes(5),
        ]);

        // Dispatch deletion job after 5 minutes
        DeleteExpiredImage::dispatch($imageSearch)->delay(now()->addMinutes(5));

        // Send to Google Vision API
        $labels = $this->imageSearchService->analyzeImage(
            Storage::disk('s3')->url($path)
        );

        // Search products in automotive category
        $baseQuery     = Product::with('vendor')->where('category', 'automotive')->where('is_active', true);
        $matchedIds    = $this->searchProductsByLabels(clone $baseQuery, $labels)->pluck('id');

        // Sort by proximity if lat/lng provided, otherwise return matched products
        if ($request->filled('lat') && $request->filled('lng')) {
            $products = $this->locationService->getProductsByProximity(
                Product::with('vendor')->whereIn('id', $matchedIds),
                $request->lat,
                $request->lng,
                null
            );
        } else {
            $products = Product::with('vendor')->whereIn('id', $matchedIds)->get();
        }

        // Update image search with results
        $imageSearch->update(['search_results' => $products->pluck('id')->toArray()]);

        // Notify automotive vendors
        $vendorIds = $products->pluck('vendor_id')->unique();
        $vendors   = User::whereIn('id', $vendorIds)->whereNotNull('fcm_token')->get();

        foreach ($vendors as $vendor) {
            $vendor->notify(new ImageSearchAlert($imageSearch, $user));
        }

        return $this->successResponse([
            'image_search_id' => $imageSearch->id,
            'labels'          => $labels,
            'products'        => ProductResource::collection($products),
            'expires_at'      => $imageSearch->expires_at,
        ], 'Image search completed');
    }

    private function searchProductsByLabels($query, array $labels)
    {
        if (empty($labels)) {
            return $query->limit(20)->get();
        }

        return $query->where(function ($q) use ($labels) {
            foreach ($labels as $label) {
                $q->orWhere('name', 'LIKE', "%{$label}%")
                  ->orWhere('description', 'LIKE', "%{$label}%");
            }
        })->limit(20)->get();
    }
}
