<?php

namespace App\Notifications;

use App\Models\ImageSearch;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

class ImageSearchAlert extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        private ImageSearch $imageSearch,
        private User $customer
    ) {
    }

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toArray($notifiable): array
    {
        return [
            'type'            => 'image_search',
            'title'           => 'Image Search Alert!',
            'body'            => 'A customer performed an image search for automotive parts.',
            'customer_name'   => $this->customer->name,
            'image_search_id' => $this->imageSearch->id,
        ];
    }

    public function toFcm($notifiable): array
    {
        return [
            'title' => 'Image Search Alert!',
            'body'  => 'A customer is searching for automotive parts via image.',
            'data'  => [
                'type'            => 'image_search',
                'image_search_id' => (string) $this->imageSearch->id,
            ],
        ];
    }
}
