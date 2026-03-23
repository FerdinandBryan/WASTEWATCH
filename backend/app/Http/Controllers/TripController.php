<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TripController extends Controller
{
    /**
     * Start a new trip
     */
    public function startTrip(Request $request)
    {
        $validated = $request->validate([
            'truck_id' => 'required|exists:trucks,id',
            'driver_id' => 'required|exists:users,id',
        ]);

        // Check if there's already an ongoing trip for this truck
        $ongoingTrip = DB::table('trips')
            ->where('truck_id', $validated['truck_id'])
            ->where('status', 'ongoing')
            ->first();

        if ($ongoingTrip) {
            return response()->json([
                'success' => false,
                'message' => 'There is already an ongoing trip for this truck',
            ], 400);
        }

        // Create new trip
        $tripId = DB::table('trips')->insertGetId([
            'truck_id' => $validated['truck_id'],
            'driver_id' => $validated['driver_id'],
            'start_time' => now(),
            'status' => 'ongoing',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Update driver status
        DB::table('drivers')
            ->where('user_id', $validated['driver_id'])
            ->update(['is_on_duty' => true]);

        return response()->json([
            'success' => true,
            'message' => 'Trip started successfully',
            'trip_id' => $tripId,
        ], 201);
    }

    /**
     * End a trip
     */
    public function endTrip(Request $request, $tripId)
    {
        $trip = DB::table('trips')->where('id', $tripId)->first();

        if (!$trip) {
            return response()->json([
                'success' => false,
                'message' => 'Trip not found',
            ], 404);
        }

        if ($trip->status !== 'ongoing') {
            return response()->json([
                'success' => false,
                'message' => 'Trip is not ongoing',
            ], 400);
        }

        // Update trip
        DB::table('trips')
            ->where('id', $tripId)
            ->update([
                'end_time' => now(),
                'status' => 'completed',
                'updated_at' => now(),
            ]);

        // Update driver status
        DB::table('drivers')
            ->where('user_id', $trip->driver_id)
            ->update(['is_on_duty' => false]);

        return response()->json([
            'success' => true,
            'message' => 'Trip ended successfully',
        ]);
    }

    /**
     * Get trip history with filters
     */
    public function getTripHistory(Request $request)
    {
        $query = DB::table('trips')
            ->join('trucks', 'trips.truck_id', '=', 'trucks.id')
            ->join('users', 'trips.driver_id', '=', 'users.id')
            ->select(
                'trips.id as trip_id',
                'trips.truck_id',
                'trucks.truck_number',
                'trucks.plate_number',
                'users.full_name as driver_name',
                'trips.start_time',
                'trips.end_time',
                'trips.status',
                'trips.total_distance_km',
                'trips.total_stops',
                'trips.completed_stops',
                'trips.notes'
            )
            ->orderBy('trips.start_time', 'desc');

        // Filter by truck
        if ($request->has('truck_id')) {
            $query->where('trips.truck_id', $request->truck_id);
        }

        // Filter by date range
        if ($request->has('date_from')) {
            $query->where('trips.start_time', '>=', $request->date_from . ' 00:00:00');
        }

        if ($request->has('date_to')) {
            $query->where('trips.start_time', '<=', $request->date_to . ' 23:59:59');
        }

        // Filter by status
        if ($request->has('status')) {
            $query->where('trips.status', $request->status);
        }

        $trips = $query->limit(100)->get();

        // Get stop points for each trip
        foreach ($trips as $trip) {
            $trip->stop_points = DB::table('trip_stops')
                ->where('trip_id', $trip->trip_id)
                ->orderBy('arrival_time')
                ->get();
        }

        return response()->json([
            'success' => true,
            'data' => $trips,
            'count' => count($trips),
        ]);
    }

    /**
     * Get ongoing trips
     */
    public function getOngoingTrips()
    {
        $trips = DB::table('trips')
            ->join('trucks', 'trips.truck_id', '=', 'trucks.id')
            ->join('users', 'trips.driver_id', '=', 'users.id')
            ->where('trips.status', 'ongoing')
            ->select(
                'trips.*',
                'trucks.truck_number',
                'trucks.plate_number',
                'users.full_name as driver_name'
            )
            ->get();

        return response()->json([
            'success' => true,
            'data' => $trips,
            'count' => count($trips),
        ]);
    }

    /**
     * Add stop point to a trip
     */
    public function addStopPoint(Request $request, $tripId)
    {
        $validated = $request->validate([
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
            'address' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $stopPointId = DB::table('trip_stops')->insertGetId([
            'trip_id' => $tripId,
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'arrival_time' => now(),
            'address' => $validated['address'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'status' => 'completed',
        ]);

        // Update trip total stops
        DB::table('trips')
            ->where('id', $tripId)
            ->increment('total_stops');

        DB::table('trips')
            ->where('id', $tripId)
            ->increment('completed_stops');

        return response()->json([
            'success' => true,
            'message' => 'Stop point added successfully',
            'stop_point_id' => $stopPointId,
        ], 201);
    }
}