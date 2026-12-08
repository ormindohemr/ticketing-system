<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\TicketComment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class TicketCommentController extends Controller
{
    /**
     * Load comments for a ticket.
     */

public function index($ticketId)
{
    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    $ticket = Ticket::findOrFail($ticketId);

    // Admin, ticket creator, or assigned user can view comments.
    if (
        $user->role !== 'admin' &&
        (int) $ticket->user_id !== (int) $user->id &&
        (int) $ticket->assigned_to !== (int) $user->id
    ) {
        return response()->json([
            'message' => 'Access denied.'
        ], 403);
    }

    $comments = TicketComment::with('user')
        ->where('ticket_id', $ticket->id)
        ->latest()
        ->get();

    return response()->json($comments);
}


    /**
     * Add a comment to a ticket.
     */

public function store(Request $request, $ticketId)
{
    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    $ticket = Ticket::findOrFail($ticketId);

    // Admin, ticket creator, or assigned user can comment.
    if (
        $user->role !== 'admin' &&
        (int) $ticket->user_id !== (int) $user->id &&
        (int) $ticket->assigned_to !== (int) $user->id
    ) {
        return response()->json([
            'message' => 'Access denied.'
        ], 403);
    }

    $validated = $request->validate([
        'comment' => 'required|string|max:5000',
    ]);

    $comment = TicketComment::create([
        'ticket_id' => $ticket->id,
        'user_id' => $user->id,
        'comment' => $validated['comment'],
    ]);

    $comment->load('user');

    return response()->json([
        'message' => 'Comment added successfully.',
        'comment' => $comment,
    ], 201);
}

}