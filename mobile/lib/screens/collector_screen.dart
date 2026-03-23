// lib/screens/collector_screen.dart
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/location_provider.dart';
import '../services/api_service.dart';

class CollectorScreen extends StatefulWidget {
  const CollectorScreen({super.key});

  @override
  State<CollectorScreen> createState() => _CollectorScreenState();
}

class _CollectorScreenState extends State<CollectorScreen> {
  final ApiService _apiService = ApiService();
  bool _isOnDuty = false;
  int? _currentTripId;
  
  // These would come from login
  final int _truckId = 1;
  final int _collectorId = 1;
  
  void _toggleDuty() async {
    // Get location provider before any async operations
    final locationProvider = context.read<LocationProvider>();
    
    if (!_isOnDuty) {
      // Start trip

      final response = await _apiService.startTrip(_truckId.toString(), _collectorId.toString());
      
      if (response['success'] == true) {

        setState(() {
          _isOnDuty = true;
          _currentTripId = response['trip_id'];
        });
        
        // Start GPS tracking
        await locationProvider.startTracking(_truckId, _collectorId);
        if (!mounted) return;
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Trip started - GPS tracking active')),
        );
      }
    } else {
      // End trip
      locationProvider.stopTracking();
      
      setState(() {
        _isOnDuty = false;
        _currentTripId = null;
      });
      
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Trip ended - GPS tracking stopped')),
      );
    }
  }
  
  @override
  Widget build(BuildContext context) {
    final locationProvider = context.watch<LocationProvider>();
    
    return Scaffold(
      appBar: AppBar(
        title: const Text('Collector Dashboard'),
        centerTitle: true,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Status Card
            Card(
              color: _isOnDuty ? Colors.green : Colors.grey[300],
              child: Padding(
                padding: const EdgeInsets.all(24.0),
                child: Column(
                  children: [
                    Icon(
                      _isOnDuty ? Icons.check_circle : Icons.cancel,
                      size: 64,
                      color: _isOnDuty ? Colors.white : Colors.grey[600],
                    ),
                    const SizedBox(height: 16),
                    Text(
                      _isOnDuty ? 'ON DUTY' : 'OFF DUTY',
                      style: TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.bold,
                        color: _isOnDuty ? Colors.white : Colors.grey[600],
                      ),
                    ),
                    if (_isOnDuty && _currentTripId != null) ...[
                      const SizedBox(height: 8),
                      Text(
                        'Trip ID: $_currentTripId',
                        style: const TextStyle(color: Colors.white70),
                      ),
                    ],
                  ],
                ),
              ),
            ),
            
            const SizedBox(height: 24),
            
            // Location Info
            if (_isOnDuty && locationProvider.currentPosition != null) ...[
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Current Location',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 12),
                      _buildInfoRow(
                        Icons.location_on,
                        'Latitude',
                        locationProvider.currentPosition!.latitude.toStringAsFixed(6),
                      ),
                      _buildInfoRow(
                        Icons.location_on,
                        'Longitude',
                        locationProvider.currentPosition!.longitude.toStringAsFixed(6),
                      ),
                      _buildInfoRow(
                        Icons.speed,
                        'Speed',
                        '${locationProvider.currentPosition!.speed.toStringAsFixed(2)} m/s',
                      ),
                      _buildInfoRow(
                        Icons.gps_fixed,
                        'Accuracy',
                        '${locationProvider.currentPosition!.accuracy.toStringAsFixed(2)} m',
                      ),
                    ],
                  ),
                ),
              ),
            ],
            
            const Spacer(),
            
            // Toggle Button
            ElevatedButton(
              onPressed: _toggleDuty,
              style: ElevatedButton.styleFrom(
                backgroundColor: _isOnDuty ? Colors.red : Colors.green,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 16),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
              child: Text(
                _isOnDuty ? 'END SHIFT' : 'START SHIFT',
                style: const TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
            
            const SizedBox(height: 16),
            
            if (_isOnDuty)
              Text(
                'GPS tracking is active. Your location is being shared.',
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: Colors.grey[600],
                  fontSize: 12,
                ),
              ),
          ],
        ),
      ),
    );
  }
  
  Widget _buildInfoRow(IconData icon, String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8.0),
      child: Row(
        children: [
          Icon(icon, size: 20, color: Colors.grey[600]),
          const SizedBox(width: 12),
          Text(
            '$label: ',
            style: const TextStyle(fontWeight: FontWeight.w500),
          ),
          Text(value),
        ],
      ),
    );
  }
}




