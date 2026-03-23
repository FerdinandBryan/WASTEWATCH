<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class NotificationController extends Controller
{
    /**
     * Get user notifications
     */
    public function getUserNotifications(Request $request)
    {
        $userId = $request->query('user_id');
        $unreadOnly = $request->query('unread_only', false);

        if (!$userId) {
            return response()->json([
                'success' => false,
                'message' => 'User ID required',
            ], 400);
        }

        $query = DB::table('notifications')
            ->join('trucks', 'notifications.truck_id', '=', 'trucks.id')
            ->where('notifications.user_id', $userId)
            ->select(
                'notifications.id',
                'notifications.title',
                'notifications.message',
                'notifications.type',
                'notifications.is_read',
                'notifications.distance_meters',
                'notifications.sent_at',
                'trucks.truck_number',
                'trucks.plate_number'
            )
            ->orderBy('notifications.sent_at', 'desc');

        if ($unreadOnly) {
            $query->where('notifications.is_read', false);
        }

        $notifications = $query->limit(50)->get();

        return response()->json([
            'success' => true,
            'data' => $notifications,
            'count' => count($notifications),
        ]);
    }

    /**
     * Mark notification as read
     */
    public function markAsRead(Request $request, $notificationId)
    {
        DB::table('notifications')
            ->where('id', $notificationId)
            ->update([
                'is_read' => true,
                'read_at' => now(),
            ]);

        return response()->json([
            'success' => true,
            'message' => 'Notification marked as read',
        ]);
    }

    /**
     * Mark all notifications as read for a user
     */
    public function markAllAsRead(Request $request)
    {
        $userId = $request->input('user_id');

        if (!$userId) {
            return response()->json([
                'success' => false,
                'message' => 'User ID required',
            ], 400);
        }

        DB::table('notifications')
            ->where('user_id', $userId)
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => now(),
            ]);

        return response()->json([
            'success' => true,
            'message' => 'All notifications marked as read',
        ]);
    }

    /**
     * Delete notification
     */
    public function deleteNotification($notificationId)
    {
        DB::table('notifications')
            ->where('id', $notificationId)
            ->delete();

        return response()->json([
            'success' => true,
            'message' => 'Notification deleted',
        ]);
    }

    /**
     * Get unread count
     */
    public function getUnreadCount(Request $request)
    {
        $userId = $request->query('user_id');

        if (!$userId) {
            return response()->json([
                'success' => false,
                'message' => 'User ID required',
            ], 400);
        }

        $count = DB::table('notifications')
            ->where('user_id', $userId)
            ->where('is_read', false)
            ->count();

        return response()->json([
            'success' => true,
            'unread_count' => $count,
        ]);
    }
}