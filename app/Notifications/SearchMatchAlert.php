<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

class SearchMatchAlert extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        private $products,
        private $customer
    ) {
    }

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toArray($notifiable): array
    {
        return [
            'type'          => 'search_match',
            'title'         => 'New Search Match!',
            'body'          => "A customer searched and found {$this->products->count()} of your product(s).",
            'customer_name' => $this->customer->name,
            'product_count' => $this->products->count(),
            'product_ids'   => $this->products->pluck('id')->toArray(),
        ];
    }

    public function toFcm($notifiable): array
    {
        return [
            'title' => 'New Search Match!',
            'body'  => "A customer found {$this->products->count()} of your product(s) in a search.",
            'data'  => [
                'type'          => 'search_match',
                'product_count' => (string) $this->products->count(),
            ],
        ];
    }
}
