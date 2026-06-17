<?php

namespace App\Notifications;

use App\Models\Offer;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

class OfferStatusNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        private Offer $offer,
        private string $newStatus
    ) {
    }

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toArray($notifiable): array
    {
        $messages = [
            'accepted'  => 'Your offer has been accepted! You can now view vendor contact details.',
            'countered' => 'The vendor has made a counter offer.',
            'declined'  => 'Your offer has been declined.',
        ];

        return [
            'type'          => 'offer_status',
            'title'         => 'Offer Update',
            'body'          => $messages[$this->newStatus] ?? "Your offer status has been updated to {$this->newStatus}.",
            'offer_id'      => $this->offer->id,
            'status'        => $this->newStatus,
            'product_name'  => $this->offer->product->name ?? null,
            'counter_price' => $this->offer->counter_price,
            'expires_at'    => $this->offer->expires_at,
        ];
    }

    public function toFcm($notifiable): array
    {
        return [
            'title' => 'Offer Update',
            'body'  => "Your offer has been {$this->newStatus}.",
            'data'  => [
                'type'     => 'offer_status',
                'offer_id' => (string) $this->offer->id,
                'status'   => $this->newStatus,
            ],
        ];
    }
}
