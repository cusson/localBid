<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'          => $this->id,
            'vendor_id'   => $this->vendor_id,
            'vendor'      => new UserResource($this->whenLoaded('vendor')),
            'name'        => $this->name,
            'description' => $this->description,
            'price'       => $this->price,
            'category'    => $this->category,
            'lat'         => $this->lat,
            'lng'         => $this->lng,
            'images'      => $this->images ?? [],
            'is_active'   => $this->is_active,
            'distance'    => $this->when(isset($this->distance), $this->distance),
            'created_at'  => $this->created_at,
        ];
    }
}
