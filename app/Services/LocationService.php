<?php

namespace App\Services;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class LocationService
{
    /**
     * Get products ordered by proximity using MariaDB ST_Distance_Sphere.
     *
     * @param  Builder  $query
     * @param  float  $lat
     * @param  float  $lng
     * @param  float|null  $radius  Radius in meters (null = no limit)
     * @return Collection
     */
    public function getProductsByProximity(Builder $query, float $lat, float $lng, ?float $radius = null): Collection
    {
        $query->selectRaw(
            'products.*, ST_Distance_Sphere(POINT(lng, lat), POINT(?, ?)) AS distance',
            [$lng, $lat]
        )->orderBy('distance');

        if ($radius !== null) {
            $query->havingRaw('distance <= ?', [$radius]);
        }

        return $query->get();
    }

    /**
     * Calculate distance in meters between two coordinates.
     */
    public function calculateDistance(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $earthRadius = 6371000; // meters

        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);

        $a = sin($dLat / 2) * sin($dLat / 2)
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2))
            * sin($dLng / 2) * sin($dLng / 2);

        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        return $earthRadius * $c;
    }
}
