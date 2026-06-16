<?php

namespace App\Services;

use App\Models\Offer;

class OfferService
{
    public function counter(Offer $offer, float $counterPrice): Offer
    {
        $offer->update([
            'counter_price' => $counterPrice,
            'status'        => 'countered',
        ]);

        return $offer->fresh();
    }

    public function accept(Offer $offer): Offer
    {
        $offer->update([
            'status'     => 'accepted',
            'expires_at' => now()->addHours(24),
        ]);

        return $offer->fresh();
    }

    public function decline(Offer $offer): Offer
    {
        $offer->update(['status' => 'declined']);

        return $offer->fresh();
    }

    public function isValid(Offer $offer): bool
    {
        if ($offer->status !== 'accepted') {
            return false;
        }

        if ($offer->expires_at && $offer->expires_at->isPast()) {
            return false;
        }

        return true;
    }
}
