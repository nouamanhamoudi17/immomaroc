<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Models\PropertyImage;
use App\Models\PropertyView;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PropertyController extends Controller
{
    /**
     * List approved properties with filters.
     */
    public function index(Request $request)
    {
        $query = Property::with(['images', 'user:id,name,phone,avatar,role,agency_name'])
            ->approved();

        // Filters
        if ($request->listing_type) {
            $query->where('listing_type', $request->listing_type);
        }
        if ($request->property_type) {
            $query->where('property_type', $request->property_type);
        }
        if ($request->city) {
            $query->where('city', $request->city);
        }
        if ($request->min_price) {
            $query->where('price', '>=', $request->min_price);
        }
        if ($request->max_price) {
            $query->where('price', '<=', $request->max_price);
        }
        if ($request->bedrooms) {
            $query->where('bedrooms', '>=', $request->bedrooms);
        }
        if ($request->min_area) {
            $query->where('area', '>=', $request->min_area);
        }
        if ($request->max_area) {
            $query->where('area', '<=', $request->max_area);
        }
        if ($request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhere('address', 'like', "%{$search}%")
                  ->orWhere('city', 'like', "%{$search}%");
            });
        }
        if ($request->is_furnished) {
            $query->where('is_furnished', true);
        }
        if ($request->has_pool) {
            $query->where('has_pool', true);
        }

        // Sort
        $sortBy = $request->sort_by ?? 'created_at';
        $sortDir = $request->sort_dir ?? 'desc';
        $query->orderBy($sortBy === 'featured' ? 'is_featured' : $sortBy, $sortDir);

        $properties = $query->paginate($request->per_page ?? 12);

        return response()->json($properties);
    }

    /**
     * Get featured properties.
     */
    public function featured()
    {
        $properties = Property::with(['images', 'user:id,name,phone,avatar,role,agency_name'])
            ->approved()
            ->featured()
            ->latest()
            ->take(8)
            ->get();

        return response()->json($properties);
    }

    /**
     * Show single property.
     */
    public function show(Request $request, Property $property)
    {
        if ($property->status !== 'approved') {
            $user = $request->user();
            if (!$user || ($user->id !== $property->user_id && !$user->isAdmin())) {
                return response()->json(['message' => 'Property not found'], 404);
            }
        }

        // Record view
        $this->recordView($request, $property);

        $property->load([
            'images',
            'user:id,name,phone,avatar,role,agency_name,city,bio',
        ]);

        return response()->json($property);
    }

    /**
     * Create new property.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'title_ar' => 'nullable|string|max:255',
            'title_fr' => 'nullable|string|max:255',
            'title_en' => 'nullable|string|max:255',
            'description' => 'required|string',
            'description_ar' => 'nullable|string',
            'description_fr' => 'nullable|string',
            'description_en' => 'nullable|string',
            'listing_type' => 'required|in:rent,sale',
            'property_type' => 'required|in:apartment,villa,house,shop,office,land,warehouse,riad,studio,duplex',
            'price' => 'required|numeric|min:0',
            'price_negotiable' => 'boolean',
            'area' => 'required|numeric|min:1',
            'bedrooms' => 'required|integer|min:0',
            'bathrooms' => 'required|integer|min:0',
            'address' => 'required|string',
            'city' => 'required|string',
            'district' => 'nullable|string',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'has_pool' => 'boolean',
            'has_garden' => 'boolean',
            'has_garage' => 'boolean',
            'has_elevator' => 'boolean',
            'has_security' => 'boolean',
            'has_balcony' => 'boolean',
            'has_terrace' => 'boolean',
            'has_air_conditioning' => 'boolean',
            'is_furnished' => 'boolean',
            'video_url' => 'nullable|url',
            'images' => 'required|array|min:1',
            'images.*' => 'image|max:5120', // 5MB each
        ]);

        $property = $request->user()->properties()->create([
            ...$validated,
            'status' => 'pending',
        ]);

        // Handle image uploads
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $index => $image) {
                $path = $image->store('properties/' . $property->id, 'public');
                PropertyImage::create([
                    'property_id' => $property->id,
                    'path' => $path,
                    'is_primary' => $index === 0,
                    'sort_order' => $index,
                ]);
            }
        }

        return response()->json([
            'message' => 'Propriété soumise pour approbation',
            'property' => $property->load('images'),
        ], 201);
    }

    /**
     * Update property.
     */
    public function update(Request $request, Property $property)
    {
        $user = $request->user();
        if ($user->id !== $property->user_id && !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'listing_type' => 'sometimes|in:rent,sale',
            'property_type' => 'sometimes|in:apartment,villa,house,shop,office,land,warehouse,riad,studio,duplex',
            'price' => 'sometimes|numeric|min:0',
            'area' => 'sometimes|numeric|min:1',
            'bedrooms' => 'sometimes|integer|min:0',
            'bathrooms' => 'sometimes|integer|min:0',
            'address' => 'sometimes|string',
            'city' => 'sometimes|string',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'video_url' => 'nullable|url',
        ]);

        // Reset to pending if not admin editing
        if (!$user->isAdmin()) {
            $validated['status'] = 'pending';
        }

        $property->update($validated);

        // Handle new images
        if ($request->hasFile('new_images')) {
            foreach ($request->file('new_images') as $index => $image) {
                $path = $image->store('properties/' . $property->id, 'public');
                PropertyImage::create([
                    'property_id' => $property->id,
                    'path' => $path,
                    'is_primary' => false,
                    'sort_order' => $property->images()->count() + $index,
                ]);
            }
        }

        return response()->json([
            'message' => 'Propriété mise à jour',
            'property' => $property->load('images'),
        ]);
    }

    /**
     * Delete property.
     */
    public function destroy(Request $request, Property $property)
    {
        $user = $request->user();
        if ($user->id !== $property->user_id && !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Delete images from storage
        foreach ($property->images as $image) {
            Storage::disk('public')->delete($image->path);
        }

        $property->delete();

        return response()->json(['message' => 'Propriété supprimée']);
    }

    /**
     * Get user's own properties.
     */
    public function myProperties(Request $request)
    {
        $properties = $request->user()
            ->properties()
            ->with('images')
            ->latest()
            ->paginate(12);

        return response()->json($properties);
    }

    /**
     * Delete a property image.
     */
    public function deleteImage(Request $request, PropertyImage $image)
    {
        $user = $request->user();
        $property = $image->property;

        if ($user->id !== $property->user_id && !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        Storage::disk('public')->delete($image->path);
        $image->delete();

        return response()->json(['message' => 'Image supprimée']);
    }

    /**
     * Record property view.
     */
    private function recordView(Request $request, Property $property)
    {
        $userId = $request->user()?->id;
        $ip = $request->ip();

        // Prevent duplicate views within 1 hour
        $exists = PropertyView::where('property_id', $property->id)
            ->where(function ($q) use ($userId, $ip) {
                if ($userId) {
                    $q->where('user_id', $userId);
                } else {
                    $q->where('ip_address', $ip);
                }
            })
            ->where('created_at', '>=', now()->subHour())
            ->exists();

        if (!$exists) {
            PropertyView::create([
                'property_id' => $property->id,
                'user_id' => $userId,
                'ip_address' => $ip,
            ]);
            $property->increment('views_count');
        }
    }
}
