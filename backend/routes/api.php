<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\FavoriteController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\PropertyController;
use App\Http\Controllers\Api\RentController;
use App\Http\Controllers\Api\VisitController;
use App\Http\Controllers\Api\Admin\AdminController;
use App\Models\City;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes - ImmoMaroc
|--------------------------------------------------------------------------
*/

// ── Public Auth Routes ──────────────────────────────────────────────────────
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::get('google', [AuthController::class, 'googleRedirect']);
    Route::get('google/callback', [AuthController::class, 'googleCallback']);
});

// ── Public Property Routes ───────────────────────────────────────────────────
Route::prefix('properties')->group(function () {
    Route::get('/', [PropertyController::class, 'index']);
    Route::get('/featured', [PropertyController::class, 'featured']);
    Route::get('/{property}', [PropertyController::class, 'show']);
});

// ── Public Cities ────────────────────────────────────────────────────────────
Route::get('cities', function () {
    return response()->json(City::where('is_active', true)->orderBy('name')->get());
});

// ── Authenticated Routes ─────────────────────────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::prefix('auth')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
        Route::post('profile', [AuthController::class, 'updateProfile']);
        Route::post('change-password', [AuthController::class, 'changePassword']);
    });

    // Properties (owner / agent create & manage)
    Route::prefix('properties')->group(function () {
        Route::get('/my/listings', [PropertyController::class, 'myProperties']);
        Route::post('/', [PropertyController::class, 'store']);
        Route::post('/{property}', [PropertyController::class, 'update']); // POST with _method=PUT for FormData
        Route::delete('/{property}', [PropertyController::class, 'destroy']);
        Route::delete('/images/{image}', [PropertyController::class, 'deleteImage']);
    });

    // Favorites
    Route::prefix('favorites')->group(function () {
        Route::get('/', [FavoriteController::class, 'index']);
        Route::post('/{property}/toggle', [FavoriteController::class, 'toggle']);
        Route::get('/{property}/check', [FavoriteController::class, 'check']);
    });

    // Messages
    Route::prefix('messages')->group(function () {
        Route::get('/conversations', [MessageController::class, 'conversations']);
        Route::get('/unread-count', [MessageController::class, 'unreadCount']);
        Route::get('/thread/{user}', [MessageController::class, 'thread']);
        Route::post('/', [MessageController::class, 'send']);
    });

    // Visit Requests
    Route::prefix('visits')->group(function () {
        Route::post('/', [VisitController::class, 'store']);
        Route::get('/my', [VisitController::class, 'myVisits']);
        Route::get('/property/{property}', [VisitController::class, 'propertyVisits']);
        Route::patch('/{visit}/status', [VisitController::class, 'updateStatus']);
    });

    // Rent Requests
    Route::prefix('rent-requests')->group(function () {
        Route::post('/', [RentController::class, 'store']);
        Route::get('/my', [RentController::class, 'myRentRequests']);
        Route::patch('/{rentRequest}/status', [RentController::class, 'updateStatus']);
    });

    // ── Admin Routes ─────────────────────────────────────────────────────────
    Route::prefix('admin')->middleware('admin')->group(function () {
        Route::get('/stats', [AdminController::class, 'stats']);
        Route::get('/analytics', [AdminController::class, 'analytics']);

        // Users
        Route::get('/users', [AdminController::class, 'users']);
        Route::patch('/users/{user}', [AdminController::class, 'updateUser']);
        Route::delete('/users/{user}', [AdminController::class, 'deleteUser']);

        // Properties
        Route::get('/properties', [AdminController::class, 'properties']);
        Route::post('/properties/{property}/approve', [AdminController::class, 'approveProperty']);
        Route::post('/properties/{property}/reject', [AdminController::class, 'rejectProperty']);
        Route::post('/properties/{property}/toggle-featured', [AdminController::class, 'toggleFeatured']);

        // Bulk Email
        Route::post('/bulk-email', [AdminController::class, 'sendBulkEmail']);
    });
});
