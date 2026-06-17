<?php

namespace App\Jobs;

use App\Models\Offer;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class ExpireAcceptedOffer implements ShouldQueue
{
    use Queueable, InteractsWithQueue, SerializesModels;

    public function __construct(private Offer $offer)
    {
    }

    public function handle(): void
    {
        $offer = Offer::find($this->offer->id);

        if (! $offer || $offer->status !== 'accepted') {
            return;
        }

        $offer->update(['status' => 'expired']);
    }
}
