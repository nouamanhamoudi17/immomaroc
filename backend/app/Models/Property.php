<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Property extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id', 'title', 'title_ar', 'title_fr', 'title_en',
        'description', 'description_ar', 'description_fr', 'description_en',
        'listing_type', 'property_type', 'status', 'price', 'price_currency',
        'price_negotiable', 'area', 'bedrooms', 'bathrooms', 'floors',
        'floor_number', 'parking_spaces', 'year_built',
        'address', 'city', 'district', 'zip_code', 'latitude', 'longitude',
        'has_pool', 'has_garden', 'has_garage', 'has_elevator', 'has_security',
        'has_balcony', 'has_terrace', 'has_air_conditioning', 'is_furnished',
        'video_url', 'virtual_tour_url', 'views_count', 'favorites_count',
        'is_featured', 'approved_at', 'approved_by',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'area' => 'decimal:2',
        'price_negotiable' => 'boolean',
        'has_pool' => 'boolean',
        'has_garden' => 'boolean',
        'has_garage' => 'boolean',
        'has_elevator' => 'boolean',
        'has_security' => 'boolean',
        'has_balcony' => 'boolean',
        'has_terrace' => 'boolean',
        'has_air_conditioning' => 'boolean',
        'is_furnished' => 'boolean',
        'is_featured' => 'boolean',
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'approved_at' => 'datetime',
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function images()
    {
        return $this->hasMany(PropertyImage::class)->orderBy('sort_order');
    }

    public function primaryImage()
    {
        return $this->hasOne(PropertyImage::class)->where('is_primary', true);
    }

    public function favoritedBy()
    {
        return $this->belongsToMany(User::class, 'favorites')->withTimestamps();
    }

    public function messages()
    {
        return $this->hasMany(Message::class);
    }

    public function visitRequests()
    {
        return $this->hasMany(VisitRequest::class);
    }

    public function rentRequests()
    {
        return $this->hasMany(RentRequest::class);
    }

    public function views()
    {
        return $this->hasMany(PropertyView::class);
    }

    public function approvedBy()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    // Scopes
    public function scopeApproved($query)
    {
        return $query->where('status', 'approved');
    }

    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    public function scopeForRent($query)
    {
        return $query->where('listing_type', 'rent');
    }

    public function scopeForSale($query)
    {
        return $query->where('listing_type', 'sale');
    }

    public function scopeInCity($query, string $city)
    {
        return $query->where('city', $city);
    }

    // Helpers
    public function getFormattedPriceAttribute(): string
    {
        return number_format($this->price, 0, '.', ' ') . ' MAD';
    }

    public function getPrimaryImageUrlAttribute(): string
    {
        $primary = $this->primaryImage;
        if ($primary) {
            return asset('storage/' . $primary->path);
        }
        $first = $this->images->first();
        return $first ? asset('storage/' . $first->path) : asset('images/property-placeholder.jpg');
    }
}
