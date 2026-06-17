<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'vendor_id',
        'name',
        'description',
        'price',
        'category',
        'lat',
        'lng',
        'images',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'images'    => 'array',
            'price'     => 'decimal:2',
            'lat'       => 'decimal:7',
            'lng'       => 'decimal:7',
            'is_active' => 'boolean',
        ];
    }

    public function vendor()
    {
        return $this->belongsTo(User::class, 'vendor_id');
    }

    public function offers()
    {
        return $this->hasMany(Offer::class);
    }
}
