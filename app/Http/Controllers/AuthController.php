<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use App\Models\Notification;

class AuthController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | LOGIN
    |--------------------------------------------------------------------------
    */

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        if (!Auth::guard('web')->attempt($credentials)) {
            return response()->json([
                'message' => 'Invalid email or password.'
            ], 401);
        }

        $user = Auth::guard('web')->user();

        /*
        |--------------------------------------------------------------------------
        | ACCOUNT STATUS CHECK
        |--------------------------------------------------------------------------
        */

        if ($user->status !== 'active') {

            Auth::guard('web')->logout();

            $request->session()->invalidate();
            $request->session()->regenerateToken();

            if ($user->status === 'pending') {
                return response()->json([
                    'message' => 'Your account is still pending administrator approval.'
                ], 403);
            }

            if ($user->status === 'rejected') {
                return response()->json([
                    'message' => 'Your account registration was rejected by an administrator.'
                ], 403);
            }

            return response()->json([
                'message' => 'Your account is inactive. Please contact an administrator.'
            ], 403);
        }

        /*
        |--------------------------------------------------------------------------
        | ROLE CHECK
        |--------------------------------------------------------------------------
        */

        if (!in_array($user->role, ['admin', 'user'])) {

            Auth::guard('web')->logout();

            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return response()->json([
                'message' => 'Access denied.'
            ], 403);
        }

        /*
        |--------------------------------------------------------------------------
        | REGENERATE SESSION
        |--------------------------------------------------------------------------
        */

        $request->session()->regenerate();

        return response()->json([
            'message' => 'Login successful',
            'user' => $user,
        ]);
    }

    public function pendingUsers(Request $request)
{
    $user = Auth::guard('web')->user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if ($user->role !== 'admin') {
        return response()->json([
            'message' => 'Access denied.'
        ], 403);
    }

    $users = User::with([
        'department',
        'facility'
    ])
    ->where('status', 'pending')
    ->latest()
    ->get();

    return response()->json($users);
}

public function approveUser(Request $request, $id)
{
    $user = Auth::guard('web')->user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if ($user->role !== 'admin') {
        return response()->json([
            'message' => 'Access denied.'
        ], 403);
    }

    $pendingUser = User::find($id);

    if (!$pendingUser) {
        return response()->json([
            'message' => 'User not found.'
        ], 404);
    }

    if ($pendingUser->status !== 'pending') {
        return response()->json([
            'message' => 'This account is no longer pending.'
        ], 400);
    }

    $pendingUser->update([
        'status' => 'active',
    ]);

    return response()->json([
        'message' => 'User account approved successfully.',
        'user' => $pendingUser,
    ]);
}

public function rejectUser(Request $request, $id)
{
    $user = Auth::guard('web')->user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if ($user->role !== 'admin') {
        return response()->json([
            'message' => 'Access denied.'
        ], 403);
    }

    $pendingUser = User::find($id);

    if (!$pendingUser) {
        return response()->json([
            'message' => 'User not found.'
        ], 404);
    }

    if ($pendingUser->status !== 'pending') {
        return response()->json([
            'message' => 'This account is no longer pending.'
        ], 400);
    }

    $pendingUser->update([
        'status' => 'rejected',
    ]);

    return response()->json([
        'message' => 'User account rejected.',
        'user' => $pendingUser,
    ]);
}

    /*
    |--------------------------------------------------------------------------
    | CURRENT USER
    |--------------------------------------------------------------------------
    */

    public function user(Request $request)
    {
        $user = Auth::guard('web')->user();

        if (!$user) {
            return response()->json([
                'message' => 'Unauthenticated'
            ], 401);
        }

        if (!in_array($user->role, ['admin', 'user'])) {
            return response()->json([
                'message' => 'Access denied'
            ], 403);
        }

        return response()->json($user);
    }


    /*
    |--------------------------------------------------------------------------
    | LOGOUT
    |--------------------------------------------------------------------------
    */

    public function logout(Request $request)
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Logged out successfully'
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | PUBLIC REGISTRATION
    |--------------------------------------------------------------------------
    */

public function register(Request $request)
{
    
$validated = $request->validate([

    'name' => 'required|string|max:255',

    'email' => [
        'required',
        'email',
        'max:255',
        'unique:users,email',
    ],

    // CONTACT NUMBER: exactly 11 digits
    'contact_number' => [
        'required',
        'digits:11',
    ],

    'position' => 'required|string|max:255',

    'department_id' => [
        'required',
        'exists:departments,id',
    ],

    'facility_id' => [
        'required',
        'exists:facilities,id',
    ],

    // PASSWORD REQUIREMENTS
    'password' => [
        'required',
        'string',
        'min:8',
        'regex:/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9]).+$/',
        'confirmed',
    ],

], [

    'contact_number.digits' =>
        'Contact number must contain exactly 11 digits.',

    'password.min' =>
        'Password must be at least 8 characters.',

    'password.regex' =>
        'Password must contain at least one uppercase letter, one lowercase letter, and one number.',

    'password.confirmed' =>
        'Password and Confirm Password do not match.',

]);


    

    $user = User::create([
        'name' => $validated['name'],
        'email' => $validated['email'],
        'contact_number' => $validated['contact_number'],
        'position' => $validated['position'],
        'department_id' => $validated['department_id'],
        'facility_id' => $validated['facility_id'],
        'password' => Hash::make($validated['password']),

        // Important:
        'role' => 'user',
        'status' => 'pending',
    ]);

    
$admins = User::where('role', 'admin')->get();

foreach ($admins as $admin) {
    Notification::create([
        'user_id' => $admin->id,
        'ticket_id' => null,
        'type' => 'new_registration',
        'title' => 'New User Registration',
        'message' => "{$user->name} has registered and is waiting for approval.",
        'is_read' => false,
    ]);
}
    return response()->json([
        'message' => 'Registration successful. Your account is now waiting for administrator approval.',
        'user' => $user,
    ], 201);
}


    /*
    |--------------------------------------------------------------------------
    | ADMIN CREATE USER
    |--------------------------------------------------------------------------
    */

    public function createUser(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',

            'email' => [
                'required',
                'email',
                'max:255',
                'unique:users,email',
            ],

            'password' => 'required|string|min:8',

            'role' => 'required|string|in:user,admin',

            'status' => 'nullable|string|in:pending,active,inactive,rejected',

            'contact_number' => 'nullable|string|max:30',

            'position' => 'nullable|string|max:255',

            'department_id' => [
                'nullable',
                'exists:departments,id',
            ],

            'facility_id' => [
                'nullable',
                'exists:facilities,id',
            ],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'contact_number' => $validated['contact_number'] ?? null,
            'position' => $validated['position'] ?? null,
            'department_id' => $validated['department_id'] ?? null,
            'facility_id' => $validated['facility_id'] ?? null,
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],

            // Admin-created accounts can be active by default
            // unless another status was specifically provided.
            'status' => $validated['status'] ?? 'active',
        ]);

        return response()->json([
            'message' => 'User created successfully.',
            'user' => $user,
        ], 201);
    }
}