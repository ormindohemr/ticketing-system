<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\TicketAttachment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class TicketAttachmentController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | LIST ATTACHMENTS
    |--------------------------------------------------------------------------
    */

    public function index($ticketId)
    {
        $user = Auth::user();

        if (!$user) {
            return response()->json([
                'message' => 'Unauthenticated.'
            ], 401);
        }

        $ticket = Ticket::find($ticketId);

        if (!$ticket) {
            return response()->json([
                'message' => 'Ticket not found.'
            ], 404);
        }

if (
    $user->role !== 'admin' &&
    $ticket->user_id != $user->id &&
    $ticket->assigned_to != $user->id
) {
    return response()->json([
        'message' => 'Access denied.'
    ], 403);
}

        $attachments = TicketAttachment::with('user')
            ->where('ticket_id', $ticket->id)
            ->latest()
            ->get();

        return response()->json($attachments);
    }


    /*
    |--------------------------------------------------------------------------
    | UPLOAD ATTACHMENTS
    |--------------------------------------------------------------------------
    */

    public function store(Request $request, $ticketId)
    {
        $user = Auth::user();

        if (!$user) {
            return response()->json([
                'message' => 'Unauthenticated.'
            ], 401);
        }

        $ticket = Ticket::find($ticketId);

        if (!$ticket) {
            return response()->json([
                'message' => 'Ticket not found.'
            ], 404);
        }

if (
    $user->role !== 'admin' &&
    $ticket->user_id != $user->id &&
    $ticket->assigned_to != $user->id
) {
    return response()->json([
        'message' => 'Access denied.'
    ], 403);
}

        $request->validate([
            'attachments' => [
                'required',
                'array',
                'min:1',
                'max:5',
            ],

            'attachments.*' => [
                'required',
                'file',
                'max:10240',
                'mimes:jpg,jpeg,png,webp,pdf,doc,docx,xls,xlsx,txt',
            ],
        ]);

        $uploadedAttachments = [];

        foreach ($request->file('attachments') as $file) {

            $path = $file->store(
                'tickets/attachments',
                'public'
            );

            $attachment = TicketAttachment::create([
                'ticket_id' => $ticket->id,
                'user_id' => $user->id,
                'file_name' => $file->getClientOriginalName(),
                'file_path' => $path,
                'file_type' => $file->getClientMimeType(),
                'file_size' => $file->getSize(),
            ]);

            $attachment->load('user');

            $uploadedAttachments[] = $attachment;
        }

        return response()->json([
            'message' => 'Attachments uploaded successfully.',
            'attachments' => $uploadedAttachments,
        ], 201);
    }


    /*
    |--------------------------------------------------------------------------
    | DELETE ATTACHMENT
    |--------------------------------------------------------------------------
    */

    public function destroy($id)
    {
        $user = Auth::user();

        if (!$user) {
            return response()->json([
                'message' => 'Unauthenticated.'
            ], 401);
        }

        $attachment = TicketAttachment::find($id);

        if (!$attachment) {
            return response()->json([
                'message' => 'Attachment not found.'
            ], 404);
        }

        if (
            $user->role !== 'admin' &&
            $attachment->user_id != $user->id
        ) {
            return response()->json([
                'message' => 'Access denied.'
            ], 403);
        }

        if (
            $attachment->file_path &&
            Storage::disk('public')->exists(
                $attachment->file_path
            )
        ) {
            Storage::disk('public')->delete(
                $attachment->file_path
            );
        }

        $attachment->delete();

        return response()->json([
            'message' => 'Attachment deleted successfully.'
        ]);
    }
}