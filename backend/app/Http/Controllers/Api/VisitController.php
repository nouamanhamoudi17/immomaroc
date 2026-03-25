<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Models\VisitRequest;
use Illuminate\Http\Request;


class VisitController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'property_id' => 'required|exists:properties,id',
            'requested_date' => 'required|date|after:now',
            'notes' => 'nullable|string|max:500',
        ]);

        $existing = VisitRequest::where('property_id', $validated['property_id'])
            ->where('client_id', $request->user()->id)
            ->whereIn('status', ['pending', 'approved'])
            ->exists();

        if ($existing) {
            return response()->json(['message' => 'Vous avez déjà une demande de visite en cours'], 422);
        }

        $visit = VisitRequest::create([
            ...$validated,
            'client_id' => $request->user()->id,
        ]);

        return response()->json(['message' => 'Demande de visite envoyée', 'visit' => $visit->load('property:id,title,city,address')], 201);
    }

    public function myVisits(Request $request)
    {
        $visits = VisitRequest::where('client_id', $request->user()->id)
            ->with(['property:id,title,city,address,price,listing_type', 'property.images'])
            ->latest()->paginate(10);
        return response()->json($visits);
    }

    public function propertyVisits(Request $request, Property $property)
    {
        $user = $request->user();
        if ($user->id !== $property->user_id && !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $visits = VisitRequest::where('property_id', $property->id)
            ->with('client:id,name,email,phone,avatar')
            ->latest()->get();
        return response()->json($visits);
    }

    public function updateStatus(Request $request, VisitRequest $visit)
    {
        $user = $request->user();
        $property = $visit->property;

        if ($user->id !== $property->user_id && !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'status' => 'required|in:approved,rejected,completed',
            'rejection_reason' => 'nullable|string',
        ]);

        $visit->update($validated);
        return response()->json(['message' => 'Statut mis à jour', 'visit' => $visit]);
    }
}
