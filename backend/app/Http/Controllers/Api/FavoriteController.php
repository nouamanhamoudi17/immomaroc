<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Favorite;
use App\Models\Message;
use App\Models\Property;
use App\Models\RentRequest;
use App\Models\VisitRequest;
use Illuminate\Http\Request;

// ─── Favorites ───────────────────────────────────────────────────────────────

class FavoriteController extends Controller
{
    public function index(Request $request)
    {
        $favorites = $request->user()
            ->favorites()
            ->with(['images', 'user:id,name,phone'])
            ->latest('favorites.created_at')
            ->paginate(12);
        return response()->json($favorites);
    }

    public function toggle(Request $request, Property $property)
    {
        $user = $request->user();
        $exists = $user->favorites()->where('property_id', $property->id)->exists();

        if ($exists) {
            $user->favorites()->detach($property->id);
            $property->decrement('favorites_count');
            return response()->json(['favorited' => false, 'message' => 'Retiré des favoris']);
        } else {
            $user->favorites()->attach($property->id);
            $property->increment('favorites_count');
            return response()->json(['favorited' => true, 'message' => 'Ajouté aux favoris']);
        }
    }

    public function check(Request $request, Property $property)
    {
        $favorited = $request->user()
            ->favorites()
            ->where('property_id', $property->id)
            ->exists();
        return response()->json(['favorited' => $favorited]);
    }
}
