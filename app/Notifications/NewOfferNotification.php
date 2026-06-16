<?php

namespace App\Notifications;

use App\Models\Offer;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

class NewOfferNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(private Offer $offer)
    {
    }

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toArray($notifiable): array
    {
        return [
            'type'          => 'new_offer',
            'title'         => 'New Offer Received!',
            'body'          => "You have received a new offer of \${$this->offer->offer_price} on {$this->offer->product->name}.",
            'offer_id'      => $this->offer->id,
            'product_name'  => $this->offer->product->name ?? null,
            'offer_price'   => $this->offer->offer_price,
            'customer_name' => $this->offer->customer->name ?? null,
        ];
    }

    public function toFcm($notifiable): array
    {
        return [
            'title' => 'New Offer Received!',
            'body'  => "New offer of \${$this->offer->offer_price} on {$this->offer->product->name}.",
            'data'  => [
                'type'     => 'new_offer',
                'offer_id' => (string) $this->offer->id,
            ],
        ];
    }
}
