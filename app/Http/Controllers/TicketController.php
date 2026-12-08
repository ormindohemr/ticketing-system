<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\Category;
use App\Models\Department;
use App\Models\TicketHistory;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use App\Models\TicketAttachment;

class TicketController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | LIST TICKETS
    |--------------------------------------------------------------------------
    */

    public function index()
    {
        $tickets = Ticket::with([
            'user',
            'category',
            'department',
            'facility',
            'assignedUser',
        ])->latest()->get();

        return response()->json($tickets);
    }


    /*
    |--------------------------------------------------------------------------
    | CREATE TICKET
    |--------------------------------------------------------------------------
    */

public function store(Request $request)
{
    // VALIDATION
    $validated = $request->validate([
        'email' => 'required|email|max:255',
        'fullname' => 'required|string|max:255',
        'facility_id' => 'required|exists:facilities,id',
        'title' => 'required|string|max:255',
        'description' => 'required|string',
        'category_id' => 'nullable|exists:categories,id',
        'department_id' => 'nullable|exists:departments,id',
        'priority' => 'required|string|max:255',
        'remote_access' => 'nullable|string|max:1000',

        // Existing system error image
        'system_error_image' =>
            'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',

        // MULTIPLE ATTACHMENTS
        'attachments' => 'nullable|array|max:5',
        'attachments.*' =>
            'file|mimes:jpg,jpeg,png,webp,pdf,doc,docx|max:10240',
    ]);

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'You must be logged in to create a ticket.'
        ], 401);
    }

    /*
    |--------------------------------------------------------------------------
    | UPLOAD SYSTEM ERROR IMAGE
    |--------------------------------------------------------------------------
    */

    $imagePath = null;

    if ($request->hasFile('system_error_image')) {
        $imagePath = $request->file('system_error_image')
            ->store('tickets/errors', 'public');
    }

    /*
    |--------------------------------------------------------------------------
    | CREATE TICKET
    |--------------------------------------------------------------------------
    */

    $ticket = Ticket::create([
        'title' => $validated['title'],
        'description' => $validated['description'],
        'priority' => $validated['priority'],
        'status' => 'open',
        'user_id' => $user->id,
        'email' => $validated['email'],
        'fullname' => $validated['fullname'],
        'facility_id' => $validated['facility_id'],
        'category_id' => $validated['category_id'] ?? null,
        'department_id' => $validated['department_id'] ?? null,
        'remote_access' => $validated['remote_access'] ?? null,
        'system_error_image' => $imagePath,
        'assigned_to' => null,
    ]);

    /*
    |--------------------------------------------------------------------------
    | UPLOAD MULTIPLE ATTACHMENTS
    |--------------------------------------------------------------------------
    */

    if ($request->hasFile('attachments')) {

        foreach ($request->file('attachments') as $file) {

            $path = $file->store('tickets/attachments', 'public');

            TicketAttachment::create([
    'ticket_id' => $ticket->id,
    'user_id' => $user->id,
    'file_name' => $file->getClientOriginalName(),
    'file_path' => $path,
    'file_size' => $file->getSize(),
]);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | RESPONSE
    |--------------------------------------------------------------------------
    */

    return response()->json([
        'message' => 'Ticket created successfully.',
        'ticket' => $ticket,
    ], 201);
}

    /*
    |--------------------------------------------------------------------------
    | SHOW TICKET
    |--------------------------------------------------------------------------
    */


public function show($id)
{
    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    $ticket = Ticket::with([
        'user',
        'facility',
        'category',
        'department',
        'assignedUser',
        'histories.user',
    ])->find($id);

    if (!$ticket) {
        return response()->json([
            'message' => 'Ticket not found.'
        ], 404);
    }

    // Admin can view all tickets.
    // Regular users can view tickets they created
    // or tickets assigned to them.
    if (
        $user->role !== 'admin' &&
        (int) $ticket->user_id !== (int) $user->id &&
        (int) $ticket->assigned_to !== (int) $user->id
    ) {
        return response()->json([
            'message' => 'You are not allowed to view this ticket.'
        ], 403);
    }

    return response()->json($ticket);
}



    /*
    |--------------------------------------------------------------------------
    | DELETE TICKET
    |--------------------------------------------------------------------------
    */

    public function destroy(Ticket $ticket)
    {
        $ticket->delete();

        return response()->json([
            'message' => 'Ticket deleted'
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | UPDATE TICKET
    |--------------------------------------------------------------------------
    */

public function update(Request $request, $id)
{
    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    $ticket = Ticket::find($id);

    if (!$ticket) {
        return response()->json([
            'message' => 'Ticket not found.'
        ], 404);
    }

    /*
    |--------------------------------------------------------------------------
    | Authorization
    |--------------------------------------------------------------------------
    */
    if (
        $user->role !== 'admin' &&
        $ticket->assigned_to != $user->id
    ) {
        return response()->json([
            'message' => 'Access denied.'
        ], 403);
    }

    /*
    |--------------------------------------------------------------------------
    | Validation
    |--------------------------------------------------------------------------
    */
    $validated = $request->validate([
        'email' => 'nullable|email|max:255',

        'fullname' => 'nullable|string|max:255',

        'facility_id' => [
            'nullable',
            'exists:facilities,id',
        ],

        'title' => 'required|string|max:255',

        'description' => 'required|string',

        'category_id' => [
            'nullable',
            'exists:categories,id',
        ],

        'department_id' => [
            'nullable',
            'exists:departments,id',
        ],

        'priority' => [
            'required',
            'in:low,medium,high,critical',
        ],

        'status' => [
            'required',
            'in:open,in_progress,resolved,closed',
        ],

        'remote_access' => 'nullable|string|max:5000',

        'system_error_image' => [
            'nullable',
            'image',
            'mimes:jpg,jpeg,png,webp',
            'max:5120',

        ],

                    // Multiple attachments
            'attachments' => 'nullable|array|max:5',

'attachments.*' =>
    'file|mimes:jpg,jpeg,png,webp,pdf,doc,docx|max:10240',

        'assigned_to' => [
            'nullable',
            'exists:users,id',
        ],
    ]);

    /*
    |--------------------------------------------------------------------------
    | Validate assigned user
    |--------------------------------------------------------------------------
    */
    if ($user->role === 'admin' && !empty($validated['assigned_to'])) {

        $assignedUser = User::find($validated['assigned_to']);

        if (!$assignedUser) {
            return response()->json([
                'message' => 'Assigned user not found.'
            ], 422);
        }

        if (isset($assignedUser->status) && $assignedUser->status !== 'active') {
            return response()->json([
                'message' => 'Cannot assign a ticket to an inactive user.'
            ], 422);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Store old values for history
    |--------------------------------------------------------------------------
    */
    $oldStatus = $ticket->status;
    $oldPriority = $ticket->priority;
    $oldAssignedTo = $ticket->assigned_to;

    /*
    |--------------------------------------------------------------------------
    | Update basic ticket information
    |--------------------------------------------------------------------------
    */
    $ticket->email = $validated['email'] ?? null;
    $ticket->fullname = $validated['fullname'] ?? null;
    $ticket->facility_id = $validated['facility_id'] ?? null;

    $ticket->title = $validated['title'];
    $ticket->description = $validated['description'];

    $ticket->category_id =
        $validated['category_id'] ?? null;

    $ticket->department_id =
        $validated['department_id'] ?? null;

    $ticket->priority =
        $validated['priority'];

    $ticket->status =
        $validated['status'];

    $ticket->remote_access =
        $validated['remote_access'] ?? null;

    /*
    |--------------------------------------------------------------------------
    | Assignment
    |--------------------------------------------------------------------------
    */
    if ($user->role === 'admin') {

        // Admin can assign, reassign, or unassign the ticket.
        $ticket->assigned_to =
            $validated['assigned_to'] ?? null;

    } else {

        // Regular users cannot change ticket assignment.
        $ticket->assigned_to = $oldAssignedTo;
    }

    /*
    |--------------------------------------------------------------------------
    | Upload new system error image
    |--------------------------------------------------------------------------
    */


    /*
|--------------------------------------------------------------------------
| Upload new attachments
|--------------------------------------------------------------------------
*/

if ($request->hasFile('attachments')) {

    foreach ($request->file('attachments') as $file) {

        $path = $file->store(
            'tickets/attachments',
            'public'
        );

        TicketAttachment::create([
            'ticket_id' => $ticket->id,
            'user_id' => $user->id,
            'file_name' => $file->getClientOriginalName(),
            'file_path' => $path,
            'file_size' => $file->getSize(),
        ]);
    }
}


    if ($request->hasFile('system_error_image')) {

        $imagePath = $request->file(
            'system_error_image'
        )->store(
            'tickets/errors',
            'public'
        );

        $ticket->system_error_image =
            $imagePath;
    }

    /*
    |--------------------------------------------------------------------------
    | Save
    |--------------------------------------------------------------------------
    */
    $ticket->save();

    /*
    |--------------------------------------------------------------------------
    | Ticket History
    |--------------------------------------------------------------------------
    */

    // Status changed
    if ($oldStatus !== $ticket->status) {

        TicketHistory::create([
            'ticket_id' => $ticket->id,
            'user_id' => $user->id,
            'action' => 'status_changed',
            'description' => "Status changed from {$oldStatus} to {$ticket->status}.",
        ]);

        // Notify assigned user
        if ($ticket->assigned_to) {

            $this->createNotification(
                $ticket->assigned_to,
                $ticket->id,
                'status_changed',
                'Ticket Status Updated',
                "Ticket #{$ticket->id} status changed to {$ticket->status}."
            );
        }
    }

    // Priority changed
    if ($oldPriority !== $ticket->priority) {

        TicketHistory::create([
            'ticket_id' => $ticket->id,
            'user_id' => $user->id,
            'action' => 'priority_changed',
            'description' =>
                "Priority changed from {$oldPriority} to {$ticket->priority}.",
        ]);

        // Notify assigned user
        if ($ticket->assigned_to) {

            $this->createNotification(
                $ticket->assigned_to,
                $ticket->id,
                'priority_changed',
                'Ticket Priority Updated',
                "Ticket #{$ticket->id} priority changed to {$ticket->priority}."
            );
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Assignment changed
    |--------------------------------------------------------------------------
    */
    if ($oldAssignedTo != $ticket->assigned_to) {

        // New assignment
        if (!$oldAssignedTo && $ticket->assigned_to) {

            TicketHistory::create([
                'ticket_id' => $ticket->id,
                'user_id' => $user->id,
                'action' => 'assigned',
                'description' =>
                    "Ticket assigned to user ID {$ticket->assigned_to}.",
            ]);

            $this->createNotification(
                $ticket->assigned_to,
                $ticket->id,
                'ticket_assigned',
                'New Ticket Assigned',
                "Ticket #{$ticket->id} has been assigned to you."
            );
        }

        // Reassignment
        elseif (
            $oldAssignedTo &&
            $ticket->assigned_to
        ) {

            TicketHistory::create([
                'ticket_id' => $ticket->id,
                'user_id' => $user->id,
                'action' => 'reassigned',
                'description' =>
                    "Ticket reassigned from user ID {$oldAssignedTo} to user ID {$ticket->assigned_to}.",
            ]);

            $this->createNotification(
                $ticket->assigned_to,
                $ticket->id,
                'ticket_reassigned',
                'Ticket Reassigned',
                "Ticket #{$ticket->id} has been reassigned to you."
            );
        }

        // Unassigned
        elseif (
            $oldAssignedTo &&
            !$ticket->assigned_to
        ) {

            TicketHistory::create([
                'ticket_id' => $ticket->id,
                'user_id' => $user->id,
                'action' => 'unassigned',
                'description' =>
                    "Ticket was unassigned.",
            ]);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Return updated ticket
    |--------------------------------------------------------------------------
    */
    $ticket->load([
        'user',
        'facility',
        'category',
        'department',
        'assignedUser',
        'histories.user',
    ]);

return response()->json([
    'message' => 'Ticket updated successfully.',
    'ticket' => $ticket,
]);
}


    /*
    |--------------------------------------------------------------------------
    | CREATE NOTIFICATION
    |--------------------------------------------------------------------------
    */

    private function createNotification(
        $userId,
        $ticketId,
        $type,
        $title,
        $message
    ) {

        if (!$userId) {
            return;
        }

        Notification::create([
            'user_id' => $userId,

            'ticket_id' => $ticketId,

            'type' => $type,

            'title' => $title,

            'message' => $message,

            'is_read' => false,
        ]);
    }
}