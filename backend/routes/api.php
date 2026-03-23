<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\TruckController;
use App\Http\Controllers\Api\TripController;
use App\Http\Controllers\Api\NotificationController;

// Test endpoint
Route::get('/test', function () {
    return response()->json([
        'message' => 'WasteWatch API is working!',
        'status' => 'success',
    ]);
});

// Debug database connection
Route::get('/db-test', function () {
    try {
        $user = DB::table('users')->where('username', 'admin')->first();
        return response()->json([
            'success' => true,
            'user_found' => $user ? true : false,
            'username' => $user ? $user->username : null,
            'has_password' => $user && $user->password ? true : false,
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'error' => $e->getMessage(),
        ]);
    }
});

// Rest of your routes...
Route::post('/login', [AuthController::class, 'login']);

// Test endpoint
Route::get('/test', function () {
    return response()->json([
        'message' => 'WasteWatch API is working!',
        'status' => 'success',
        'database' => 'connected'
    ]);
});

// Authentication - REAL DATABASE
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);
Route::post('/logout', [AuthController::class, 'logout']);

// Trucks - REAL DATABASE
Route::get('/trucks/active', [TruckController::class, 'getActiveTrucks']);
Route::post('/trucks/{truckId}/location', [TruckController::class, 'updateLocation']);

// Trips - REAL DATABASE
Route::post('/trips/start', [TripController::class, 'startTrip']);
Route::put('/trips/{tripId}/end', [TripController::class, 'endTrip']);
Route::get('/trips/history', [TripController::class, 'getTripHistory']);
Route::get('/trips/ongoing', [TripController::class, 'getOngoingTrips']);
Route::post('/trips/{tripId}/stop', [TripController::class, 'addStopPoint']);

// Notifications - REAL DATABASE
Route::get('/users/{userId}/notifications', [NotificationController::class, 'getUserNotifications']);
Route::put('/notifications/{notificationId}/read', [NotificationController::class, 'markAsRead']);
Route::put('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
Route::delete('/notifications/{notificationId}', [NotificationController::class, 'deleteNotification']);
Route::get('/notifications/unread-count', [NotificationController::class, 'getUnreadCount']);

// User info
Route::get('/user', function (Request $request) {
    return response()->json([
        'success' => true,
        'message' => 'User endpoint',
    ]);
});