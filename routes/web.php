<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Http\Request;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\TicketController;
use App\Http\Controllers\TicketCommentController;
use App\Models\Ticket;
use App\Models\User;
use App\Models\Category;
use App\Models\Department;
use App\Http\Controllers\AnalyticsExportController;

use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

use App\Models\Facility;

use App\Http\Controllers\TicketAttachmentController;



/*
|--------------------------------------------------------------------------
| AUTHENTICATION
|--------------------------------------------------------------------------
*/

Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout']);
Route::get('/user', [AuthController::class, 'user']);
Route::post('/register', [AuthController::class, 'register']);


/*
|--------------------------------------------------------------------------
| DASHBOARD
|--------------------------------------------------------------------------
*/

// Dashboard statistics
Route::get('/dashboard-stats', function () {

    return response()->json([
        'total' => Ticket::count(),

        'open' => Ticket::where('status', 'open')
            ->count(),

        'in_progress' => Ticket::where('status', 'in_progress')
            ->count(),

        'resolved' => Ticket::where('status', 'resolved')
            ->count(),
    ]);

});


// Dashboard statistics - authenticated
Route::get('/dashboard/stats', function () {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if (!in_array($user->role, ['admin', 'user'])) {
        return response()->json([
            'message' => 'Access denied.'
        ], 403);
    }

    $query = Ticket::query();

// Regular users can see tickets they created
// OR tickets assigned to them.
if ($user->role === 'user') {
    $query->where(function ($q) use ($user) {
        $q->where('user_id', $user->id)
          ->orWhere('assigned_to', $user->id);
    });
}

    return response()->json([

        'total' => (clone $query)->count(),

        'open' => (clone $query)
            ->whereRaw(
                "LOWER(REPLACE(status, '_', ' ')) = 'open'"
            )
            ->count(),

        'pending' => (clone $query)
            ->whereRaw(
                "LOWER(REPLACE(status, '_', ' ')) = 'pending'"
            )
            ->count(),

        'in_progress' => (clone $query)
            ->whereRaw(
                "LOWER(REPLACE(status, '_', ' ')) = 'in progress'"
            )
            ->count(),

        'resolved' => (clone $query)
            ->whereRaw(
                "LOWER(REPLACE(status, '_', ' ')) = 'resolved'"
            )
            ->count(),

        'closed' => (clone $query)
            ->whereRaw(
                "LOWER(REPLACE(status, '_', ' ')) = 'closed'"
            )
            ->count(),

    ]);

});


// Recent tickets
Route::get('/dashboard/recent-tickets', function () {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if (!in_array($user->role, ['admin', 'user'])) {
        return response()->json([
            'message' => 'Access denied.'
        ], 403);
    }

    $query = Ticket::with([
        'category',
        'department'
    ]);

    // Regular users only see tickets assigned to them
    if ($user->role === 'user') {
        $query->where('assigned_to', $user->id);
    }

    $tickets = $query
        ->latest()
        ->take(5)
        ->get();

    return response()->json($tickets);

});


/*
|--------------------------------------------------------------------------
| USERS
|--------------------------------------------------------------------------
*/

// Get users
Route::get('/users', function () {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if ($user->role !== 'admin') {
        return response()->json([
            'message' => 'You are not allowed to view users.'
        ], 403);
    }

    return response()->json(
        User::select(
            'id',
            'name',
            'email',
            'role',
            'status'
        )
        ->orderBy('name')
        ->get()
    );

});


// User management page
Route::get('/users/manage', function () {

    $user = Auth::user();

    if (!$user) {
        return redirect('/');
    }

    if ($user->role !== 'admin') {
        abort(403, 'You are not allowed to manage users.');
    }

    return view('app');

});


// Add user page
Route::get('/users/create', function () {

    $user = Auth::user();

    if (!$user) {
        return redirect('/');
    }

    if ($user->role !== 'admin') {
        abort(403, 'You are not allowed to access Add User.');
    }

    return view('app');

});


// Create user
Route::post('/users', function (Request $request) {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if ($user->role !== 'admin') {
        return response()->json([
            'message' => 'You are not allowed to create users.'
        ], 403);
    }

    return app(AuthController::class)
        ->createUser($request);

});


// View user
Route::get('/users/{id}', function ($id) {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if ($user->role !== 'admin') {
        return response()->json([
            'message' => 'You are not allowed to view users.'
        ], 403);
    }

    $targetUser = User::find($id);

    if (!$targetUser) {
        return response()->json([
            'message' => 'User not found.'
        ], 404);
    }

    return response()->json($targetUser);

});


// Edit user page
Route::get('/users/{id}/edit', function ($id) {

    $user = Auth::user();

    if (!$user) {
        return redirect('/');
    }

    if ($user->role !== 'admin') {
        abort(403, 'You are not allowed to edit users.');
    }

    $targetUser = User::find($id);

    if (!$targetUser) {
        abort(404, 'User not found.');
    }

    return view('app');

});


// Update user
Route::put('/users/{id}', function (Request $request, $id) {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if ($user->role !== 'admin') {
        return response()->json([
            'message' => 'You are not allowed to update users.'
        ], 403);
    }

    // Prevent admin from editing their own account
    if ((int) $id === (int) $user->id) {
        return response()->json([
            'message' =>
                'You cannot edit your own account from User Management.'
        ], 409);
    }

    $targetUser = User::find($id);

    if (!$targetUser) {
        return response()->json([
            'message' => 'User not found.'
        ], 404);
    }

    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'email' =>
            'required|email|max:255|unique:users,email,' . $id,
        'role' => 'required|in:user,admin',
        'status' => 'required|in:active,inactive',
        'password' => 'nullable|string|min:8',
    ]);

    $targetUser->name = $validated['name'];
    $targetUser->email = $validated['email'];
    $targetUser->role = $validated['role'];
    $targetUser->status = $validated['status'];

    if (!empty($validated['password'])) {

        $targetUser->password = Hash::make(
            $validated['password']
        );

    }

    $targetUser->save();

    return response()->json([
        'message' => 'User updated successfully.',
        'user' => $targetUser,
    ]);

});


// Delete user
Route::delete('/users/{id}', function ($id) {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if ($user->role !== 'admin') {
        return response()->json([
            'message' => 'You are not allowed to delete users.'
        ], 403);
    }

    $targetUser = User::find($id);

    if (!$targetUser) {
        return response()->json([
            'message' => 'User not found.'
        ], 404);
    }

    // Prevent deleting yourself
    if ((int) $targetUser->id === (int) $user->id) {

        return response()->json([
            'message' => 'You cannot delete your own account.'
        ], 409);

    }

    // Check if user is assigned to any ticket
    $hasAssignedTickets = Ticket::where(
        'assigned_to',
        $id
    )->exists();

    if ($hasAssignedTickets) {

        return response()->json([
            'message' =>
                'Cannot delete this user because they are assigned to one or more tickets.'
        ], 409);

    }

    $targetUser->delete();

    return response()->json([
        'message' => 'User deleted successfully.'
    ]);

});


// Change user status
Route::put('/users/{id}/status', function (
    Request $request,
    $id
) {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if ($user->role !== 'admin') {
        return response()->json([
            'message' =>
                'You are not allowed to change user status.'
        ], 403);
    }

    $targetUser = User::find($id);

    if (!$targetUser) {
        return response()->json([
            'message' => 'User not found.'
        ], 404);
    }

    if ((int) $targetUser->id === (int) $user->id) {

        return response()->json([
            'message' =>
                'You cannot change your own account status.'
        ], 409);

    }

    $validated = $request->validate([
        'status' => 'required|in:active,inactive',
    ]);

    $targetUser->update([
        'status' => $validated['status'],
    ]);

    return response()->json([
        'message' => 'User status updated successfully.',
        'user' => $targetUser,
    ]);

});


/*
|--------------------------------------------------------------------------
| CATEGORIES
|--------------------------------------------------------------------------
*/

// Get categories
Route::get('/categories', function () {

    return response()->json(
        Category::orderBy('name')->get()
    );

});


// Category management page
Route::get('/categories/manage', function () {

    $user = Auth::user();

    if (!$user) {
        return redirect('/');
    }

    if ($user->role !== 'admin') {
        abort(403, 'You are not allowed to manage categories.');
    }

    return view('app');

});


// Add category
Route::post('/categories', function (Request $request) {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if ($user->role !== 'admin') {
        return response()->json([
            'message' =>
                'You are not allowed to create categories.'
        ], 403);
    }

    $validated = $request->validate([
        'name' =>
            'required|string|max:255|unique:categories,name',
    ]);

    $category = Category::create([
        'name' => $validated['name'],
    ]);

    return response()->json([
        'message' => 'Category created successfully.',
        'category' => $category,
    ], 201);

});


// Edit category
Route::put('/categories/{id}', function (
    Request $request,
    $id
) {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if ($user->role !== 'admin') {
        return response()->json([
            'message' =>
                'You are not allowed to edit categories.'
        ], 403);
    }

    $category = Category::find($id);

    if (!$category) {
        return response()->json([
            'message' => 'Category not found.'
        ], 404);
    }

    $validated = $request->validate([
        'name' =>
            'required|string|max:255|unique:categories,name,' . $id,
    ]);

    $category->update([
        'name' => $validated['name'],
    ]);

    return response()->json([
        'message' => 'Category updated successfully.',
        'category' => $category,
    ]);

});


// Delete category
Route::delete('/categories/{id}', function ($id) {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if ($user->role !== 'admin') {
        return response()->json([
            'message' =>
                'You are not allowed to delete categories.'
        ], 403);
    }

    $category = Category::find($id);

    if (!$category) {
        return response()->json([
            'message' => 'Category not found.'
        ], 404);
    }

    // Check if category is being used by a ticket
    $hasTickets = Ticket::where(
        'category_id',
        $id
    )->exists();

    if ($hasTickets) {

        return response()->json([
            'message' =>
                'Cannot delete this category because it is being used by a ticket.'
        ], 409);

    }

    $category->delete();

    return response()->json([
        'message' => 'Category deleted successfully.'
    ]);

});


/*
|--------------------------------------------------------------------------
| DEPARTMENTS
|--------------------------------------------------------------------------
*/

// Get departments
Route::get('/departments', function () {

    return response()->json(
        Department::orderBy('name')->get()
    );

});


// Department management page
Route::get('/departments/manage', function () {

    $user = Auth::user();

    if (!$user) {
        return redirect('/');
    }

    if ($user->role !== 'admin') {
        abort(403, 'You are not allowed to manage departments.');
    }

    return view('app');

});


// Add department
Route::post('/departments', function (Request $request) {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if ($user->role !== 'admin') {
        return response()->json([
            'message' =>
                'You are not allowed to create departments.'
        ], 403);
    }

    $validated = $request->validate([
        'name' =>
            'required|string|max:255|unique:departments,name',
    ]);

    $department = Department::create([
        'name' => $validated['name'],
    ]);

    return response()->json([
        'message' => 'Department created successfully.',
        'department' => $department,
    ], 201);

});


// Edit department
Route::put('/departments/{id}', function (
    Request $request,
    $id
) {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if ($user->role !== 'admin') {
        return response()->json([
            'message' =>
                'You are not allowed to edit departments.'
        ], 403);
    }

    $department = Department::find($id);

    if (!$department) {
        return response()->json([
            'message' => 'Department not found.'
        ], 404);
    }

    $validated = $request->validate([
        'name' =>
            'required|string|max:255|unique:departments,name,' . $id,
    ]);

    $department->update([
        'name' => $validated['name'],
    ]);

    return response()->json([
        'message' => 'Department updated successfully.',
        'department' => $department,
    ]);

});


// Delete department
Route::delete('/departments/{id}', function ($id) {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if ($user->role !== 'admin') {
        return response()->json([
            'message' =>
                'You are not allowed to delete departments.'
        ], 403);
    }

    $department = Department::find($id);

    if (!$department) {
        return response()->json([
            'message' => 'Department not found.'
        ], 404);
    }

    // Check if department is being used by a ticket
    $hasTickets = Ticket::where(
        'department_id',
        $id
    )->exists();

    if ($hasTickets) {

        return response()->json([
            'message' =>
                'Cannot delete this department because it is being used by a ticket.'
        ], 409);

    }

    $department->delete();

    return response()->json([
        'message' => 'Department deleted successfully.'
    ]);

});


/*
|--------------------------------------------------------------------------
| TICKETS
|--------------------------------------------------------------------------
*/

// Create Ticket page
Route::get('/tickets/create', function () {

    $user = Auth::user();

    if (!$user) {
        return redirect('/');
    }

    if (!in_array($user->role, ['admin', 'user'])) {
        abort(403, 'You are not allowed to create tickets.');
    }

    return view('app');

});


// All Tickets - ADMIN ONLY
Route::get('/tickets', function () {

    $user = Auth::user();

    if (!$user) {
        return redirect('/');
    }

    if ($user->role !== 'admin') {
        abort(403, 'You are not allowed to access All Tickets.');
    }

    $tickets = Ticket::with([
        'category',
        'department'
    ])
        ->latest()
        ->get();

    $users = User::select(
        'id',
        'name',
        'email',
        'role'
    )
        ->orderBy('name')
        ->get();

    return view('app', [
        'tickets' => $tickets,
        'users' => $users,
    ]);

});


// Save ticket
Route::post('/tickets', [
    TicketController::class,
    'store'
]);


// Update ticket
Route::put('/tickets/{id}', [
    TicketController::class,
    'update'
]);


// My Tickets
Route::get('/my-tickets', function () {

    $user = Auth::user();

    if (!$user) {
        return redirect('/');
    }

    if (!in_array($user->role, ['admin', 'user'])) {
        abort(403, 'You are not allowed to access My Tickets.');
    }

    if ($user->role === 'admin') {

        $tickets = Ticket::with([
            'category',
            'department'
        ])
            ->latest()
            ->get();

    } else {

        $tickets = Ticket::with([
    'category',
    'department'
])
    ->where(function ($q) use ($user) {
        $q->where('user_id', $user->id)
          ->orWhere('assigned_to', $user->id);
    })
    ->latest()
    ->get();

    }

    $users = User::select(
        'id',
        'name',
        'email',
        'role'
    )
        ->orderBy('name')
        ->get();

    return view('app', [
        'tickets' => $tickets,
        'users' => $users,
    ]);

});


// View Ticket Details
// ==================================================
// TICKET DETAILS PAGE
// ==================================================

// ==========================================================
// VIEW TICKET PAGE
// ==========================================================

Route::get('/tickets/{id}', function ($id) {

    $user = Auth::user();

    if (!$user) {
        return redirect('/');
    }

    return view('app');

});


// ==================================================
// TICKET DETAILS API
// ==================================================

Route::get('/api/tickets/{id}', function ($id) {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if (!in_array($user->role, ['admin', 'user'])) {
        return response()->json([
            'message' => 'Access denied.'
        ], 403);
    }

$ticket = Ticket::with([
    'category',
    'department',
    'user',
    'assignedUser',
    'histories.user',
])->find($id);

    if (!$ticket) {
        return response()->json([
            'message' => 'Ticket not found.'
        ], 404);
    }

    // Admin can view any ticket
    if ($user->role === 'admin') {

        // allowed

    }

    // Regular user can only view assigned tickets
    elseif (
        $user->role === 'user' &&
        (int) $ticket->assigned_to !== (int) $user->id
    ) {

        return response()->json([
            'message' =>
                'You are not allowed to view this ticket.'
        ], 403);

    }

    return response()->json($ticket);

});


/*
|--------------------------------------------------------------------------
| FRONTEND FALLBACK
|--------------------------------------------------------------------------
|
| IMPORTANT:
| This must ALWAYS be the LAST route.
|
*/

// ==================================================
// ROOT PAGE
// ==================================================

Route::get('/', function () {

    return view('app');

});


Route::get('/tickets/{id}/edit', function ($id) {

    $user = Auth::user();

    if (!$user) {
        return redirect('/');
    }

    if (!in_array($user->role, ['admin', 'user'])) {
        abort(403, 'You are not allowed to edit tickets.');
    }

    return view('app');
});


/*
|--------------------------------------------------------------------------
| NOTIFICATIONS
|--------------------------------------------------------------------------
*/

Route::get('/notifications', function () {

    $user = \Illuminate\Support\Facades\Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if (!in_array($user->role, ['admin', 'user'])) {
        return response()->json([
            'message' => 'Access denied.'
        ], 403);
    }

    $notifications = \App\Models\Notification::with([
        'ticket'
    ])
        ->where('user_id', $user->id)
        ->latest()
        ->get();

    return response()->json($notifications);
});


Route::get('/notifications/unread-count', function () {

    $user = \Illuminate\Support\Facades\Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if (!in_array($user->role, ['admin', 'user'])) {
        return response()->json([
            'message' => 'Access denied.'
        ], 403);
    }

    $count = \App\Models\Notification::where(
        'user_id',
        $user->id
    )
        ->where('is_read', false)
        ->count();

    return response()->json([
        'count' => $count
    ]);
});

Route::put('/notifications/{id}/read', function ($id) {

    $user = \Illuminate\Support\Facades\Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if (!in_array($user->role, ['admin', 'user'])) {
        return response()->json([
            'message' => 'Access denied.'
        ], 403);
    }

    $notification = \App\Models\Notification::where(
        'id',
        $id
    )
        ->where('user_id', $user->id)
        ->first();

    if (!$notification) {
        return response()->json([
            'message' => 'Notification not found.'
        ], 404);
    }

    $notification->update([
        'is_read' => true
    ]);

    return response()->json([
        'message' => 'Notification marked as read.'
    ]);
});

Route::put('/notifications/mark-all-read', function () {

    $user = \Illuminate\Support\Facades\Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if (!in_array($user->role, ['admin', 'user'])) {
        return response()->json([
            'message' => 'Access denied.'
        ], 403);
    }

    \App\Models\Notification::where('user_id', $user->id)
        ->where('is_read', false)
        ->update([
            'is_read' => true
        ]);

    return response()->json([
        'message' => 'All notifications marked as read.'
    ]);
});


Route::get('/tickets/{ticketId}/comments', [
    TicketCommentController::class,
    'index'
]);

Route::post('/tickets/{ticketId}/comments', [
    TicketCommentController::class,
    'store'
]);

Route::get('/facilities', function () {

    $user = \Illuminate\Support\Facades\Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    return response()->json(
        \App\Models\Facility::orderBy('name')->get()
    );

});

Route::put('/tickets/{ticket}', [
    TicketController::class,
    'update'
]);

Route::get('/api/tickets/{id}', [
    TicketController::class,
    'show'
]);

/*
|--------------------------------------------------------------------------
| TICKET HISTORY
|--------------------------------------------------------------------------
*/

Route::get('/api/tickets/{ticketId}/history', function ($ticketId) {

    $user = \Illuminate\Support\Facades\Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    $ticket = \App\Models\Ticket::find($ticketId);

    if (!$ticket) {
        return response()->json([
            'message' => 'Ticket not found.'
        ], 404);
    }

    // Admin can view any ticket history
    if ($user->role === 'admin') {

        // allowed

    }

    // Regular user can only view assigned ticket history
elseif (
    $user->role === 'user' &&
    (int) $ticket->user_id !== (int) $user->id &&
    (int) $ticket->assigned_to !== (int) $user->id
) {
    return response()->json([
        'message' => 'Access denied.'
    ], 403);
}

    $history = \App\Models\TicketHistory::with('user')
        ->where('ticket_id', $ticketId)
        ->latest()
        ->get();

    return response()->json($history);
});

// ==========================================================
// DASHBOARD ANALYTICS
// ==========================================================

Route::get('/dashboard/analytics', function () {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if (!in_array($user->role, ['admin', 'user'])) {
        return response()->json([
            'message' => 'Access denied.'
        ], 403);
    }

    $query = Ticket::query();

// Regular users can see tickets they created
// OR tickets assigned to them.
if ($user->role === 'user') {
    $query->where(function ($q) use ($user) {
        $q->where('user_id', $user->id)
          ->orWhere('assigned_to', $user->id);
    });
}

    // ------------------------------------------------------
    // STATUS
    // ------------------------------------------------------

    $status = [
        'open' => (clone $query)
            ->where('status', 'open')
            ->count(),

        'pending' => (clone $query)
            ->where('status', 'pending')
            ->count(),

        'in_progress' => (clone $query)
            ->where('status', 'in_progress')
            ->count(),

        'resolved' => (clone $query)
            ->where('status', 'resolved')
            ->count(),

        'closed' => (clone $query)
            ->where('status', 'closed')
            ->count(),
    ];


    // ------------------------------------------------------
    // PRIORITY
    // ------------------------------------------------------

    $priority = [
        'low' => (clone $query)
            ->where('priority', 'low')
            ->count(),

        'medium' => (clone $query)
            ->where('priority', 'medium')
            ->count(),

        'high' => (clone $query)
            ->where('priority', 'high')
            ->count(),

        'critical' => (clone $query)
            ->where('priority', 'critical')
            ->count(),
    ];


    // ------------------------------------------------------
    // CATEGORY
    // ------------------------------------------------------

    $categoryQuery = Ticket::query()
        ->leftJoin(
            'categories',
            'tickets.category_id',
            '=',
            'categories.id'
        );

    if ($user->role === 'user') {
        $categoryQuery->where(
            'tickets.assigned_to',
            $user->id
        );
    }

    $categories = $categoryQuery
        ->select(
            DB::raw("COALESCE(categories.name, 'Uncategorized') as name"),
            DB::raw('COUNT(tickets.id) as total')
        )
        ->groupBy('categories.id', 'categories.name')
        ->orderByDesc('total')
        ->get();


    // ------------------------------------------------------
    // DEPARTMENT
    // ------------------------------------------------------

    $departmentQuery = Ticket::query()
        ->leftJoin(
            'departments',
            'tickets.department_id',
            '=',
            'departments.id'
        );

    if ($user->role === 'user') {
        $departmentQuery->where(
            'tickets.assigned_to',
            $user->id
        );
    }

    $departments = $departmentQuery
        ->select(
            DB::raw("COALESCE(departments.name, 'Unassigned Department') as name"),
            DB::raw('COUNT(tickets.id) as total')
        )
        ->groupBy('departments.id', 'departments.name')
        ->orderByDesc('total')
        ->get();


    // ------------------------------------------------------
    // LAST 7 DAYS
    // ------------------------------------------------------

    $trend = [];

    for ($i = 6; $i >= 0; $i--) {

        $date = Carbon::today()->subDays($i);

        $dayQuery = Ticket::query()
            ->whereDate('created_at', $date);

        if ($user->role === 'user') {
            $dayQuery->where(
                'assigned_to',
                $user->id
            );
        }

        $trend[] = [
            'date' => $date->format('Y-m-d'),
            'label' => $date->format('D'),
            'total' => $dayQuery->count(),
        ];
    }


    return response()->json([
        'status' => $status,
        'priority' => $priority,
        'categories' => $categories,
        'departments' => $departments,
        'trend' => $trend,
    ]);

});


Route::get('/admin/pending-users/data', [
    AuthController::class,
    'pendingUsers'
]);

Route::put('/admin/users/{id}/approve', [
    AuthController::class,
    'approveUser'
]);

Route::put('/admin/users/{id}/reject', [
    AuthController::class,
    'rejectUser'
]);

Route::put('/admin/users/{id}/approve', [
    AuthController::class,
    'approveUser'
]);

Route::put('/admin/users/{id}/reject', [
    AuthController::class,
    'rejectUser'
]);

Route::post('/register', [AuthController::class, 'register']);

Route::get('/register/facilities', function () {
    return response()->json(
        Facility::orderBy('name')->get()
    );
});

Route::get('/register/departments', function () {
    return response()->json(
        Department::orderBy('name')->get()
    );
});

Route::get('/tickets/{ticketId}/attachments', [
    TicketAttachmentController::class,
    'index'
]);

Route::post('/tickets/{ticketId}/attachments', [
    TicketAttachmentController::class,
    'store'
]);

Route::delete('/attachments/{id}', [
    TicketAttachmentController::class,
    'destroy'
]);


// ==========================================================
// ADVANCED ANALYTICS DATA - ADMIN ONLY
// ==========================================================

Route::get('/analytics/data', function (Request $request) {

    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if ($user->role !== 'admin') {
        return response()->json([
            'message' => 'Admin access only.'
        ], 403);
    }

    // Default date range: last 12 months
    $defaultStart = Carbon::today()
        ->subMonths(11)
        ->startOfMonth()
        ->toDateString();

    $defaultEnd = Carbon::today()->toDateString();

    $validated = $request->validate([
        'start_date' => 'nullable|date',
        'end_date' => 'nullable|date|after_or_equal:start_date',
    ]);

    $startDate = $validated['start_date'] ?? $defaultStart;
    $endDate = $validated['end_date'] ?? $defaultEnd;

    $start = Carbon::parse($startDate)->startOfDay();
    $end = Carbon::parse($endDate)->endOfDay();

    // Base ticket query

$baseQuery = Ticket::query()
    ->whereBetween('tickets.created_at', [$start, $end]);


    // ------------------------------------------------------
    // SUMMARY
    // ------------------------------------------------------

    $summary = [
        'total' => (clone $baseQuery)->count(),

        'open' => (clone $baseQuery)
            ->where('status', 'open')
            ->count(),

        'pending' => (clone $baseQuery)
            ->where('status', 'pending')
            ->count(),

        'in_progress' => (clone $baseQuery)
            ->where('status', 'in_progress')
            ->count(),

        'resolved' => (clone $baseQuery)
            ->where('status', 'resolved')
            ->count(),

        'closed' => (clone $baseQuery)
            ->where('status', 'closed')
            ->count(),
    ];

    // ------------------------------------------------------
    // MONTHLY TICKET TREND
    // ------------------------------------------------------

    $monthlyTrend = (clone $baseQuery)
        ->selectRaw("
            DATE_FORMAT(created_at, '%Y-%m') as month,
            DATE_FORMAT(created_at, '%b %Y') as label,
            COUNT(*) as total
        ")
        ->groupBy('month', 'label')
        ->orderBy('month')
        ->get();

    // ------------------------------------------------------
    // TICKETS BY FACILITY
    // ------------------------------------------------------

    $facilities = (clone $baseQuery)
        ->leftJoin(
            'facilities',
            'tickets.facility_id',
            '=',
            'facilities.id'
        )
        ->selectRaw("
            COALESCE(facilities.name, 'Unknown Facility') as name,
            COUNT(tickets.id) as total
        ")
        ->groupBy('facilities.id', 'facilities.name')
        ->orderByDesc('total')
        ->get();

    // ------------------------------------------------------
    // STAFF PERFORMANCE
    // Based on currently assigned staff
    // ------------------------------------------------------

    $staffPerformance = (clone $baseQuery)
        ->whereNotNull('tickets.assigned_to')
        ->join(
            'users',
            'tickets.assigned_to',
            '=',
            'users.id'
        )
        ->selectRaw("
            users.id as user_id,
            users.name as staff_name,
            COUNT(tickets.id) as total_assigned,
            SUM(
                CASE
                    WHEN tickets.status = 'resolved'
                    THEN 1
                    ELSE 0
                END
            ) as total_resolved
        ")
        ->groupBy('users.id', 'users.name')
        ->orderByDesc('total_resolved')
        ->get();

    // ------------------------------------------------------
    // AVERAGE RESOLUTION TIME
    // Uses recorded TicketHistory status changes.
    // ------------------------------------------------------

    $resolutionEvents = DB::table('ticket_histories')
        ->select(
            'ticket_id',
            DB::raw('MIN(created_at) as resolved_at')
        )
        ->where('action', 'status_changed')
        ->where('description', 'LIKE', '% to resolved.%')
        ->groupBy('ticket_id');

    $averageSeconds = DB::table('tickets')
        ->joinSub(
            $resolutionEvents,
            'resolution_events',
            function ($join) {
                $join->on(
                    'tickets.id',
                    '=',
                    'resolution_events.ticket_id'
                );
            }
        )
        ->whereBetween('tickets.created_at', [$start, $end])
        ->whereRaw(
            'resolution_events.resolved_at >= tickets.created_at'
        )
        ->avg(
            DB::raw(
                'TIMESTAMPDIFF(
                    SECOND,
                    tickets.created_at,
                    resolution_events.resolved_at
                )'
            )
        );

    $averageResolutionHours = $averageSeconds !== null
        ? round($averageSeconds / 3600, 2)
        : null;

    return response()->json([
        'filters' => [
            'start_date' => $startDate,
            'end_date' => $endDate,
        ],

        'summary' => $summary,

        'monthly_trend' => $monthlyTrend,

        'facilities' => $facilities,

        'staff_performance' => $staffPerformance,

        'average_resolution_hours' => $averageResolutionHours,
    ]);

});


// ==========================================================
// ANALYTICS EXPORTS - ADMIN ONLY
// ==========================================================

Route::get('/analytics/export/pdf', [
    AnalyticsExportController::class,
    'pdf'
]);

Route::get('/analytics/export/excel', [
    AnalyticsExportController::class,
    'excel'
]);

// ==================================================
// FRONTEND FALLBACK
// MUST ALWAYS BE LAST
// ==================================================

Route::get('/{any}', function () {

    return view('app');

})->where('any', '.*');