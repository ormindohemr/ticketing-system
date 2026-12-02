<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\TicketController;


// Authentication
Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout']);
Route::get('/user', [AuthController::class, 'user']);


// Dashboard
Route::get('/dashboard-stats', function () {
    return response()->json([
        'total' => \App\Models\Ticket::count(),
        'open' => \App\Models\Ticket::where('status', 'open')->count(),
        'in_progress' => \App\Models\Ticket::where('status', 'in_progress')->count(),
        'resolved' => \App\Models\Ticket::where('status', 'resolved')->count(),
    ]);
});


// ===============================
// TICKET API
// ===============================

Route::get('/api/tickets', [TicketController::class, 'index']);

Route::post('/api/tickets', [TicketController::class, 'store']);

Route::get('/api/tickets/{id}', [TicketController::class, 'show']);

Route::put('/api/tickets/{id}', [TicketController::class, 'update']);


// ===============================
// REACT TICKET PAGES
// ===============================

Route::get('/tickets', function () {
    return view('app');
});

Route::get('/tickets/create', function () {
    return view('app');
});

Route::get('/tickets/{id}', function () {
    return view('app');
});


// ===============================
// MAIN REACT APP
// ===============================

Route::get('/', function () {
    return view('app');
});