<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Models\User;
use App\Notifications\SearchMatchAlert;
use App\Services\LocationService;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    use ApiResponse;

    public function __construct(private LocationService $locationService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'keyword' => 'nullable|string|max:255',
            'lat'     => 'nullable|numeric|between:-90,90',
            'lng'     => 'nullable|numeric|between:-180,180',
            'radius'  => 'nullable|numeric|min:0',
            'page'    => 'nullable|integer|min:1',
        ]);

        $query = Product::with('vendor')->where('is_active', true);

        if ($request->filled('keyword')) {
            $keyword = $request->keyword;
            $query->where(function ($q) use ($keyword) {
                $q->where('name', 'LIKE', "%{$keyword}%")
                  ->orWhere('description', 'LIKE', "%{$keyword}%");
            });
        }

        if ($request->filled('lat') && $request->filled('lng')) {
            $lat    = $request->lat;
            $lng    = $request->lng;
            $radius = $request->input('radius', 50000); // default 50km in meters

            $products = $this->locationService->getProductsByProximity($query, $lat, $lng, $radius);

            // Notify vendors whose products appear in search results
            if ($products->count() > 0 && Auth::check()) {
                $vendorIds = $products->pluck('vendor_id')->unique();
                $vendors   = User::whereIn('id', $vendorIds)->whereNotNull('fcm_token')->get();

                foreach ($vendors as $vendor) {
                    $vendorProducts = $products->where('vendor_id', $vendor->id);
                    $vendor->notify(new SearchMatchAlert($vendorProducts->values(), Auth::user()));
                }
            }

            return $this->successResponse(ProductResource::collection($products), 'Products retrieved');
        }

        $products = $query->paginate(20);

        return $this->successResponse(ProductResource::collection($products), 'Products retrieved');
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'        => 'required|string|max:255',
            'description' => 'required|string',
            'price'       => 'required|numeric|min:0',
            'category'    => 'required|in:automotive,electronics,furniture,clothing,other',
            'lat'         => 'required|numeric|between:-90,90',
            'lng'         => 'required|numeric|between:-180,180',
            'images'      => 'nullable|array',
            'images.*'    => 'nullable|string',
        ]);

        $validated['vendor_id'] = $request->user()->id;
        $validated['is_active'] = true;

        $product = Product::create($validated);

        return $this->successResponse(new ProductResource($product->load('vendor')), 'Product created successfully', 201);
    }

    public function update(Request $request, Product $product): JsonResponse
    {
        if ($product->vendor_id !== $request->user()->id) {
            return $this->forbiddenResponse('You do not own this product');
        }

        $validated = $request->validate([
            'name'        => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'price'       => 'sometimes|numeric|min:0',
            'category'    => 'sometimes|in:automotive,electronics,furniture,clothing,other',
            'lat'         => 'sometimes|numeric|between:-90,90',
            'lng'         => 'sometimes|numeric|between:-180,180',
            'images'      => 'nullable|array',
            'images.*'    => 'nullable|string',
            'is_active'   => 'sometimes|boolean',
        ]);

        $product->update($validated);

        return $this->successResponse(new ProductResource($product->load('vendor')), 'Product updated successfully');
    }

    public function destroy(Request $request, Product $product): JsonResponse
    {
        if ($product->vendor_id !== $request->user()->id) {
            return $this->forbiddenResponse('You do not own this product');
        }

        $product->delete();

        return $this->successResponse(null, 'Product deleted successfully');
    }
}
