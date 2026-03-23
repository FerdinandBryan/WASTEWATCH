// lib/screens/admin_screen.dart
import 'dart:async';
import 'package:flutter/material.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import '../services/api_service.dart';
import 'package:intl/intl.dart';

class AdminScreen extends StatefulWidget {
  const AdminScreen({super.key});

  @override
  State<AdminScreen> createState() => _AdminScreenState();
}

class _AdminScreenState extends State<AdminScreen> with SingleTickerProviderStateMixin {
  GoogleMapController? _mapController;
  final ApiService _apiService = ApiService();
  Timer? _updateTimer;
  late TabController _tabController;
  
  final Map<String, Marker> _markers = {};
  List<Map<String, dynamic>> _activeTrucks = [];
  List<Map<String, dynamic>> _tripHistory = [];
  
  final LatLng _centerPosition = const LatLng(14.9167, 121.0500);
  
  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    _startTracking();
  }
  
  void _startTracking() {
    _loadActiveTrucks();
    _updateTimer = Timer.periodic(const Duration(seconds: 5), (timer) {
      _loadActiveTrucks();
    });
  }
  
  Future<void> _loadActiveTrucks() async {
  try {
    final response = await _apiService.getActiveTrucks();

    // Response is a List directly, not a Map
    if (mounted) {
      setState(() {
        _activeTrucks = response.map((truck) => truck as Map<String, dynamic>).toList();
      });
    }
  } catch (e) {
    debugPrint('Error loading active trucks: $e');
  }
}
  
Future<void> _loadTripHistory() async {
  try {
    final response = await _apiService.getTripHistory();

    // Response is a List directly, not a Map
    if (mounted) {
      setState(() {
        _tripHistory = response.map((trip) => trip as Map<String, dynamic>).toList();
      });
    }
  } catch (e) {
    debugPrint('Error loading trip history: $e');
  }
}
  
  @override
  void dispose() {
    _updateTimer?.cancel();
    _mapController?.dispose();
    _tabController.dispose();
    super.dispose();
  }
  
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Admin Dashboard'),
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(icon: Icon(Icons.map), text: 'Live Map'),
            Tab(icon: Icon(Icons.history), text: 'Trip History'),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () {
              Navigator.pushReplacementNamed(context, '/login');
            },
          ),
        ],
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _buildMapTab(),
          _buildHistoryTab(),
        ],
      ),
    );
  }
  
  Widget _buildMapTab() {
    return Column(
      children: [
        // Stats card
        Container(
          padding: const EdgeInsets.all(16),
          color: Colors.green[50],
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              _buildStatItem(
                'Active Trucks',
                _activeTrucks.length.toString(),
                Icons.local_shipping,
              ),
              _buildStatItem(
                'On Route',
                _activeTrucks.where((t) => t['trip_id'] != null).length.toString(),
                Icons.route,
              ),
            ],
          ),
        ),
        
        // Map
        Expanded(
          child: GoogleMap(
            initialCameraPosition: CameraPosition(
              target: _centerPosition,
              zoom: 14,
            ),
            markers: Set<Marker>.of(_markers.values),
            myLocationEnabled: false,
            mapType: MapType.normal,
            onMapCreated: (GoogleMapController controller) {
              _mapController = controller;
            },
          ),
        ),
        
        // Truck list
        Container(
          height: 150,
          decoration: BoxDecoration(
            color: Colors.white,
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.1),
                blurRadius: 4,
                offset: const Offset(0, -2),
              ),
            ],
          ),
          child: ListView.builder(
            padding: const EdgeInsets.all(8),
            itemCount: _activeTrucks.length,
            itemBuilder: (context, index) {
              final truck = _activeTrucks[index];
              return Card(
                child: ListTile(
                  leading: const CircleAvatar(
                    backgroundColor: Colors.green,
                    child: Icon(Icons.local_shipping, color: Colors.white),
                  ),
                  title: Text('Truck ${truck['truck_number']}'),
                  subtitle: Text(truck['collector_name'] ?? 'No collector'),
                  trailing: Text(
                    truck['last_update'] != null
                        ? _formatTime(truck['last_update'])
                        : 'N/A',
                    style: const TextStyle(fontSize: 12),
                  ),
                  onTap: () {
                    if (truck['latitude'] != null && truck['longitude'] != null) {
                      _mapController?.animateCamera(
                        CameraUpdate.newLatLng(
                          LatLng(
                            double.parse(truck['latitude'].toString()),
                            double.parse(truck['longitude'].toString()),
                          ),
                        ),
                      );
                    }
                  },
                ),
              );
            },
          ),
        ),
      ],
    );
  }
  
  Widget _buildHistoryTab() {
    if (_tripHistory.isEmpty) {
      _loadTripHistory();
    }
    
    return RefreshIndicator(
      onRefresh: _loadTripHistory,
      child: _tripHistory.isEmpty
          ? const Center(child: CircularProgressIndicator())
          : ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: _tripHistory.length,
              itemBuilder: (context, index) {
                final trip = _tripHistory[index];
                return Card(
                  margin: const EdgeInsets.only(bottom: 16),
                  child: ExpansionTile(
                    leading: const Icon(Icons.local_shipping, color: Colors.green),
                    title: Text('Truck ${trip['truck_number']}'),
                    subtitle: Text(
                      '${trip['collector_name']} • ${_formatDate(trip['start_time'])}',
                    ),
                    children: [
                      Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            _buildInfoRow('Start Time', _formatDateTime(trip['start_time'])),
                            if (trip['end_time'] != null)
                              _buildInfoRow('End Time', _formatDateTime(trip['end_time'])),
                            if (trip['total_distance_km'] != null)
                              _buildInfoRow('Distance', '${trip['total_distance_km']} km'),
                            if (trip['total_stops'] != null)
                              _buildInfoRow('Stops', trip['total_stops'].toString()),
                            
                            if (trip['stop_points'] != null && (trip['stop_points'] as List).isNotEmpty) ...[
                              const SizedBox(height: 16),
                              const Text(
                                'Stop Points:',
                                style: TextStyle(fontWeight: FontWeight.bold),
                              ),
                              const SizedBox(height: 8),
                              ...((trip['stop_points'] as List).map((stop) => Card(
                                    color: Colors.grey[100],
                                    margin: const EdgeInsets.only(bottom: 8),
                                    child: Padding(
                                      padding: const EdgeInsets.all(12),
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            _formatTime(stop['arrival_time']),
                                            style: const TextStyle(fontWeight: FontWeight.bold),
                                          ),
                                          if (stop['duration_minutes'] != null)
                                            Text('Duration: ${stop['duration_minutes']} min'),
                                          if (stop['address'] != null)
                                            Text(stop['address']),
                                        ],
                                      ),
                                    ),
                                  ))),
                            ],
                          ],
                        ),
                      ),
                    ],
                  ),
                );
              },
            ),
    );
  }
  
  Widget _buildStatItem(String label, String value, IconData icon) {
    return Column(
      children: [
        Icon(icon, size: 32, color: Colors.green),
        const SizedBox(height: 8),
        Text(
          value,
          style: const TextStyle(
            fontSize: 24,
            fontWeight: FontWeight.bold,
          ),
        ),
        Text(label),
      ],
    );
  }
  
  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        children: [
          Text(
            '$label: ',
            style: const TextStyle(fontWeight: FontWeight.w500),
          ),
          Text(value),
        ],
      ),
    );
  }
  
  String _formatTime(String dateTime) {
    try {
      final dt = DateTime.parse(dateTime);
      return DateFormat('HH:mm').format(dt);
    } catch (e) {
      return dateTime;
    }
  }
  
  String _formatDate(String dateTime) {
    try {
      final dt = DateTime.parse(dateTime);
      return DateFormat('MMM dd, yyyy').format(dt);
    } catch (e) {
      return dateTime;
    }
  }
  
  String _formatDateTime(String dateTime) {
    try {
      final dt = DateTime.parse(dateTime);
      return DateFormat('MMM dd, yyyy HH:mm').format(dt);
    } catch (e) {
      return dateTime;
    }
  }
}








