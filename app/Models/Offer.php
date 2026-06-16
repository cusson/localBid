<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Offer extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_id',
        'customer_id',
        'offer_price',
        'counter_price',
        'status',
        'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'offer_price'   => 'decimal:2',
            'counter_price' => 'decimal:2',
            'expires_at'    => 'datetime',
        ];
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function customer()
    {
        return $this->belongsTo(User::class, 'customer_id');
    }
}
