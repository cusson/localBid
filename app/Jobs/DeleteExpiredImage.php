<?php

namespace App\Jobs;

use App\Models\ImageSearch;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Storage;

class DeleteExpiredImage implements ShouldQueue
{
    use Queueable, InteractsWithQueue, SerializesModels;

    public function __construct(private ImageSearch $imageSearch)
    {
    }

    public function handle(): void
    {
        // Reload fresh model in case it was updated
        $imageSearch = ImageSearch::find($this->imageSearch->id);

        if (! $imageSearch) {
            return;
        }

        // Delete from S3
        if ($imageSearch->file_path && Storage::disk('s3')->exists($imageSearch->file_path)) {
            Storage::disk('s3')->delete($imageSearch->file_path);
        }

        // Soft delete the record
        $imageSearch->delete();
    }
}
