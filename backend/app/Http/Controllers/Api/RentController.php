<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Models\RentRequest;
use Illuminate\Http\Request;

class RentController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'property_id' => 'required|exists:properties,id',
            'desired_start_date' => 'required|date|after:today',
            'duration_months' => 'nullable|integer|min:1|max:120',
            'message' => 'nullable|string|max:1000',
        ]);

        $property = Property::findOrFail($validated['property_id']);
        if ($property->listing_type !== 'rent') {
            return response()->json(['message' => 'Cette propriété n\'est pas disponible à la location'], 422);
        }

        $existing = RentRequest::where('property_id', $validated['property_id'])
            ->where('client_id', $request->user()->id)
            ->whereIn('status', ['pending', 'approved', 'active'])
            ->exists();

        if ($existing) {
            return response()->json(['message' => 'Vous avez déjà une demande en cours pour cette propriété'], 422);
        }

        $rentRequest = RentRequest::create([
            ...$validated,
            'client_id' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'Demande de location envoyée',
            'rent_request' => $rentRequest->load('property:id,title,city,price'),
        ], 201);
    }

    public function myRentRequests(Request $request)
    {
        $requests = RentRequest::where('client_id', $request->user()->id)
            ->with(['property:id,title,city,address,price', 'property.images'])
            ->latest()->paginate(10);
        return response()->json($requests);
    }

    public function updateStatus(Request $request, RentRequest $rentRequest)
    {
        $user = $request->user();
        $property = $rentRequest->property;

        if ($user->id !== $property->user_id && !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'status' => 'required|in:approved,rejected,active,ended',
        ]);

        $rentRequest->update($validated);
        return response()->json(['message' => 'Statut mis à jour', 'rent_request' => $rentRequest]);
    }
}
