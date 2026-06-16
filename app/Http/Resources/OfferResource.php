<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OfferResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'            => $this->id,
            'product'       => new ProductResource($this->whenLoaded('product')),
            'customer'      => new UserResource($this->whenLoaded('customer')),
            'offer_price'   => $this->offer_price,
            'counter_price' => $this->counter_price,
            'status'        => $this->status,
            'expires_at'    => $this->expires_at,
            'created_at'    => $this->created_at,
        ];
    }
}
