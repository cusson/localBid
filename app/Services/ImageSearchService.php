<?php

namespace App\Services;

use Google\Cloud\Vision\V1\ImageAnnotatorClient;

class ImageSearchService
{
    private ?ImageAnnotatorClient $client = null;

    public function __construct()
    {
        $credentialsPath = config('services.google_vision.credentials_path');

        if ($credentialsPath && file_exists($credentialsPath)) {
            $this->client = new ImageAnnotatorClient([
                'credentials' => $credentialsPath,
            ]);
        }
    }

    /**
     * Analyze an image URL using Google Vision API and return labels.
     *
     * @param  string  $imageUrl
     * @return array
     */
    public function analyzeImage(string $imageUrl): array
    {
        if (! $this->client) {
            // Return empty labels if Vision API is not configured
            return [];
        }

        try {
            $image    = (new \Google\Cloud\Vision\V1\Image())->setSource(
                (new \Google\Cloud\Vision\V1\ImageSource())->setImageUri($imageUrl)
            );

            $response = $this->client->labelDetection($image);
            $labels   = $response->getLabelAnnotations();

            $result = [];
            foreach ($labels as $label) {
                if ($label->getScore() >= 0.6) {
                    $result[] = $label->getDescription();
                }
            }

            return $result;
        } catch (\Exception $e) {
            report($e);
            return [];
        } finally {
            if ($this->client) {
                $this->client->close();
            }
        }
    }
}
