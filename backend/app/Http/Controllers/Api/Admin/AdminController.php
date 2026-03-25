<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\BulkEmail;
use App\Models\Message;
use App\Models\Property;
use App\Models\PropertyView;
use App\Models\RentRequest;
use App\Models\User;
use App\Models\VisitRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    /**
     * Dashboard statistics.
     */
    public function stats()
    {
        $stats = [
            'users' => [
                'total' => User::count(),
                'clients' => User::where('role', 'client')->count(),
                'agents' => User::where('role', 'agent')->count(),
                'owners' => User::where('role', 'owner')->count(),
                'new_this_month' => User::whereMonth('created_at', now()->month)->count(),
            ],
            'properties' => [
                'total' => Property::withTrashed()->count(),
                'approved' => Property::where('status', 'approved')->count(),
                'pending' => Property::where('status', 'pending')->count(),
                'rejected' => Property::where('status', 'rejected')->count(),
                'for_sale' => Property::where('listing_type', 'sale')->where('status', 'approved')->count(),
                'for_rent' => Property::where('listing_type', 'rent')->where('status', 'approved')->count(),
                'sold' => Property::where('status', 'sold')->count(),
                'rented' => Property::where('status', 'rented')->count(),
            ],
            'visits' => [
                'total' => VisitRequest::count(),
                'pending' => VisitRequest::where('status', 'pending')->count(),
            ],
            'rent_requests' => [
                'total' => RentRequest::count(),
                'pending' => RentRequest::where('status', 'pending')->count(),
            ],
            'messages' => [
                'total' => Message::count(),
                'unread' => Message::where('is_read', false)->count(),
            ],
        ];

        return response()->json($stats);
    }

    /**
     * Analytics - monthly trends.
     */
    public function analytics()
    {
        // Properties created per month (last 12 months)
        $propertyTrends = Property::select(
            DB::raw('MONTH(created_at) as month'),
            DB::raw('YEAR(created_at) as year'),
            DB::raw('COUNT(*) as count'),
            'listing_type'
        )
        ->where('created_at', '>=', now()->subYear())
        ->groupBy('year', 'month', 'listing_type')
        ->orderBy('year')->orderBy('month')
        ->get();

        // User registrations per month
        $userTrends = User::select(
            DB::raw('MONTH(created_at) as month'),
            DB::raw('YEAR(created_at) as year'),
            DB::raw('COUNT(*) as count')
        )
        ->where('created_at', '>=', now()->subYear())
        ->groupBy('year', 'month')
        ->orderBy('year')->orderBy('month')
        ->get();

        // Top cities
        $topCities = Property::select('city', DB::raw('COUNT(*) as count'))
            ->where('status', 'approved')
            ->groupBy('city')
            ->orderByDesc('count')
            ->limit(10)
            ->get();

        // Property types distribution
        $propertyTypes = Property::select('property_type', DB::raw('COUNT(*) as count'))
            ->where('status', 'approved')
            ->groupBy('property_type')
            ->orderByDesc('count')
            ->get();

        return response()->json([
            'property_trends' => $propertyTrends,
            'user_trends' => $userTrends,
            'top_cities' => $topCities,
            'property_types' => $propertyTypes,
        ]);
    }

    /**
     * List all users.
     */
    public function users(Request $request)
    {
        $query = User::query();

        if ($request->role) $query->where('role', $request->role);
        if ($request->status) $query->where('status', $request->status);
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%');
            });
        }

        $users = $query->withCount('properties')->latest()->paginate(20);
        return response()->json($users);
    }

    /**
     * Update user status/role.
     */
    public function updateUser(Request $request, User $user)
    {
        $validated = $request->validate([
            'status' => 'sometimes|in:active,inactive,pending',
            'role' => 'sometimes|in:admin,agent,owner,client',
            'is_verified' => 'sometimes|boolean',
        ]);

        $user->update($validated);
        return response()->json(['message' => 'Utilisateur mis à jour', 'user' => $user]);
    }

    /**
     * Delete user.
     */
    public function deleteUser(User $user)
    {
        if ($user->isAdmin()) {
            return response()->json(['message' => 'Impossible de supprimer un administrateur'], 422);
        }
        $user->delete();
        return response()->json(['message' => 'Utilisateur supprimé']);
    }

    /**
     * List all properties for admin.
     */
    public function properties(Request $request)
    {
        $query = Property::with(['images', 'user:id,name,email,role']);

        if ($request->status) $query->where('status', $request->status);
        if ($request->city) $query->where('city', $request->city);
        if ($request->listing_type) $query->where('listing_type', $request->listing_type);
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('title', 'like', '%' . $request->search . '%')
                  ->orWhere('city', 'like', '%' . $request->search . '%');
            });
        }

        $properties = $query->latest()->paginate(20);
        return response()->json($properties);
    }

    /**
     * Approve property.
     */
    public function approveProperty(Request $request, Property $property)
    {
        $property->update([
            'status' => 'approved',
            'approved_at' => now(),
            'approved_by' => $request->user()->id,
        ]);

        // Notify owner
        try {
            \Mail::to($property->user->email)->send(new \App\Mail\PropertyApproved($property));
        } catch (\Exception $e) {}

        return response()->json(['message' => 'Propriété approuvée', 'property' => $property]);
    }

    /**
     * Reject property.
     */
    public function rejectProperty(Request $request, Property $property)
    {
        $request->validate(['reason' => 'nullable|string']);

        $property->update(['status' => 'rejected']);

        return response()->json(['message' => 'Propriété rejetée']);
    }

    /**
     * Toggle featured property.
     */
    public function toggleFeatured(Property $property)
    {
        $property->update(['is_featured' => !$property->is_featured]);
        return response()->json([
            'message' => $property->is_featured ? 'Mise en avant activée' : 'Mise en avant désactivée',
            'property' => $property,
        ]);
    }

    /**
     * Send bulk email.
     */
    public function sendBulkEmail(Request $request)
    {
        $validated = $request->validate([
            'subject' => 'required|string|max:255',
            'body' => 'required|string',
            'recipient_roles' => 'required|array',
            'recipient_roles.*' => 'in:admin,agent,owner,client',
        ]);

        $users = User::whereIn('role', $validated['recipient_roles'])
            ->where('status', 'active')
            ->get();

        $sentCount = 0;
        foreach ($users as $user) {
            try {
                \Mail::to($user->email)->send(
                    new \App\Mail\BulkEmail($validated['subject'], $validated['body'], $user)
                );
                $sentCount++;
            } catch (\Exception $e) {}
        }

        BulkEmail::create([
            'admin_id' => $request->user()->id,
            'subject' => $validated['subject'],
            'body' => $validated['body'],
            'recipient_roles' => $validated['recipient_roles'],
            'sent_count' => $sentCount,
        ]);

        return response()->json(['message' => "Email envoyé à {$sentCount} utilisateurs"]);
    }
}
