<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TruckController extends Controller
{
    /**
     * Get all active trucks with latest GPS position
     */
    public function getActiveTrucks()
    {
        $trucks = DB::select("
            SELECT 
                t.id as truck_id,
                t.truck_number,
                t.plate_number,
                t.status,
                u.full_name as driver_name,
                u.phone as driver_phone,
                d.is_on_duty,
                gt.latitude,
                gt.longitude,
                gt.speed,
                gt.timestamp as last_update,
                tr.id as current_trip_id,
                tr.status as trip_status
            FROM trucks t
            LEFT JOIN users u ON t.current_driver_id = u.id
            LEFT JOIN drivers d ON u.id = d.user_id
            LEFT JOIN trips tr ON t.id = tr.truck_id AND tr.status = 'ongoing'
            LEFT JOIN (
                SELECT truck_id, latitude, longitude, speed, timestamp
                FROM gps_tracking gt1
                WHERE timestamp = (
                    SELECT MAX(timestamp)
                    FROM gps_tracking gt2
                    WHERE gt2.truck_id = gt1.truck_id
                )
            ) gt ON t.id = gt.truck_id
            WHERE t.status = 'active'
        ");

        return response()->json([
            'success' => true,
            'data' => $trucks,
            'count' => count($trucks),
        ]);
    }

    /**
     * Update truck GPS location
     */
    public function updateLocation(Request $request, $truckId)
    {
        $validated = $request->validate([
            'driver_id' => 'required|exists:users,id',
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
            'speed' => 'nullable|numeric',
            'heading' => 'nullable|numeric',
            'accuracy' => 'nullable|numeric',
        ]);

        // Insert GPS tracking data
        DB::table('gps_tracking')->insert([
            'truck_id' => $truckId,
            'driver_id' => $validated['driver_id'],
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'speed' => $validated['speed'] ?? 0,
            'heading' => $validated['heading'] ?? null,
            'accuracy' => $validated['accuracy'] ?? null,
            'timestamp' => now(),
        ]);

        // Check for nearby users and send notifications
        $this->checkNearbyUsers($truckId, $validated['latitude'], $validated['longitude']);

        return response()->json([
            'success' => true,
            'message' => 'Location updated successfully',
        ], 201);
    }

    /**
     * Check for nearby users and send notifications
     */
    private function checkNearbyUsers($truckId, $truckLat, $truckLon)
    {
        $users = DB::table('users')
            ->leftJoin('notification_settings', 'users.id', '=', 'notification_settings.user_id')
            ->where('users.notification_enabled', true)
            ->where('users.role', 'user')
            ->whereNotNull('users.latitude')
            ->whereNotNull('users.longitude')
            ->select(
                'users.id',
                'users.latitude',
                'users.longitude',
                'users.full_name',
                DB::raw('COALESCE(notification_settings.nearby_distance_meters, 30) as notify_distance')
            )
            ->get();

        foreach ($users as $user) {
            // Calculate distance using Haversine formula
            $distance = $this->calculateDistance(
                $truckLat,
                $truckLon,
                $user->latitude,
                $user->longitude
            );

            if ($distance <= $user->notify_distance) {
                // Check if notification was sent recently (within 5 minutes)
                $recentNotification = DB::table('notifications')
                    ->where('user_id', $user->id)
                    ->where('truck_id', $truckId)
                    ->where('type', 'nearby')
                    ->where('sent_at', '>', now()->subMinutes(5))
                    ->exists();

                if (!$recentNotification) {
                    // Create notification
                    DB::table('notifications')->insert([
                        'user_id' => $user->id,
                        'truck_id' => $truckId,
                        'title' => 'Garbage Truck Nearby!',
                        'message' => "A garbage collection truck is approximately " . round($distance) . " meters away from your location.",
                        'type' => 'nearby',
                        'distance_meters' => $distance,
                        'sent_at' => now(),
                    ]);
                }
            }
        }
    }

    /**
     * Calculate distance between two GPS points (Haversine formula)
     */
    private function calculateDistance($lat1, $lon1, $lat2, $lon2)
    {
        $earthRadius = 6371000; // meters

        $dLat = deg2rad($lat2 - $lat1);
        $dLon = deg2rad($lon2 - $lon1);

        $a = sin($dLat / 2) * sin($dLat / 2) +
            cos(deg2rad($lat1)) * cos(deg2rad($lat2)) *
            sin($dLon / 2) * sin($dLon / 2);

        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        return $earthRadius * $c;
    }
}