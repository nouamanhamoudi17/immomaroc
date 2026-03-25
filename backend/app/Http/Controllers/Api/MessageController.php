<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MessageController extends Controller
{
    /**
     * Get list of conversations for the authenticated user.
     */
    public function conversations(Request $request)
    {
        $userId = $request->user()->id;

        // Get unique conversation partners
        $conversations = Message::where('sender_id', $userId)
            ->orWhere('receiver_id', $userId)
            ->select(DB::raw("
                CASE
                    WHEN sender_id = {$userId} THEN receiver_id
                    ELSE sender_id
                END as partner_id
            "), 'property_id', DB::raw('MAX(created_at) as last_message_at'))
            ->groupBy('partner_id', 'property_id')
            ->orderByDesc('last_message_at')
            ->with([])
            ->get();

        // Enrich with partner user data and last message
        $result = $conversations->map(function ($conv) use ($userId) {
            $partner = User::find($conv->partner_id);
            $lastMsg = Message::where(function ($q) use ($userId, $conv) {
                $q->where('sender_id', $userId)->where('receiver_id', $conv->partner_id);
            })->orWhere(function ($q) use ($userId, $conv) {
                $q->where('sender_id', $conv->partner_id)->where('receiver_id', $userId);
            })
            ->when($conv->property_id, fn($q) => $q->where('property_id', $conv->property_id))
            ->latest()->first();

            $unreadCount = Message::where('sender_id', $conv->partner_id)
                ->where('receiver_id', $userId)
                ->where('is_read', false)
                ->count();

            return [
                'partner' => $partner ? [
                    'id' => $partner->id,
                    'name' => $partner->name,
                    'avatar_url' => $partner->avatar_url,
                    'role' => $partner->role,
                ] : null,
                'last_message' => $lastMsg,
                'unread_count' => $unreadCount,
                'property_id' => $conv->property_id,
            ];
        })->filter(fn($c) => $c['partner'] !== null)->values();

        return response()->json($result);
    }

    /**
     * Get messages between two users (for a property).
     */
    public function thread(Request $request, User $user)
    {
        $myId = $request->user()->id;

        $query = Message::where(function ($q) use ($myId, $user) {
            $q->where('sender_id', $myId)->where('receiver_id', $user->id);
        })->orWhere(function ($q) use ($myId, $user) {
            $q->where('sender_id', $user->id)->where('receiver_id', $myId);
        });

        if ($request->property_id) {
            $query->where('property_id', $request->property_id);
        }

        $messages = $query->with(['sender:id,name,avatar', 'property:id,title'])
            ->orderBy('created_at')
            ->get();

        // Mark as read
        Message::where('sender_id', $user->id)
            ->where('receiver_id', $myId)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->json($messages);
    }

    /**
     * Send a message.
     */
    public function send(Request $request)
    {
        $validated = $request->validate([
            'receiver_id' => 'required|exists:users,id',
            'property_id' => 'nullable|exists:properties,id',
            'body' => 'required|string|max:2000',
        ]);

        if ($validated['receiver_id'] == $request->user()->id) {
            return response()->json(['message' => 'Vous ne pouvez pas vous envoyer un message'], 422);
        }

        $message = Message::create([
            ...$validated,
            'sender_id' => $request->user()->id,
        ]);

        $message->load('sender:id,name,avatar', 'property:id,title');

        return response()->json($message, 201);
    }

    /**
     * Unread message count.
     */
    public function unreadCount(Request $request)
    {
        $count = Message::where('receiver_id', $request->user()->id)
            ->where('is_read', false)
            ->count();
        return response()->json(['count' => $count]);
    }
}
