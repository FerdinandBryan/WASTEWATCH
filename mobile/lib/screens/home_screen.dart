// lib/screens/home_screen.dart
import 'dart:async';
import 'package:flutter/material.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import 'package:provider/provider.dart';
import '../providers/location_provider.dart';
import '../providers/theme_provider.dart';
import '../services/api_service.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  GoogleMapController? _mapController;
  final ApiService _apiService = ApiService();
  Timer? _updateTimer;
  
  final Map<String, Marker> _markers = {};
  LatLng _centerPosition = const LatLng(14.9167, 121.0500); // Poblacion, Norzagaray
  
  @override
  void initState() {
    super.initState();
    _getCurrentLocation();
    _startTrackingTrucks();
  }
  
  void _getCurrentLocation() async {
    final locationProvider = context.read<LocationProvider>();
    final position = await locationProvider.getCurrentLocation();
    
    if (position != null) {
      setState(() {
        _centerPosition = LatLng(position.latitude, position.longitude);
      });
      
      _mapController?.animateCamera(
        CameraUpdate.newLatLng(_centerPosition),
      );
    }
  }
  
  void _startTrackingTrucks() {
    // Update truck positions every 5 seconds
    _updateTimer = Timer.periodic(const Duration(seconds: 5), (timer) {
      _loadActiveTrucks();
    });
    
    _loadActiveTrucks(); // Initial load
  }
  
  Future<void> _loadActiveTrucks() async {
  try {
    final response = await _apiService.getActiveTrucks();
    
    // Response is a List directly, not a Map
    {
      final trucks = response;
      
      setState(() {
        _markers.clear();
        
        for (var truck in trucks) {
          if (truck['latitude'] != null && truck['longitude'] != null) {
            final markerId = 'truck_${truck['truck_id']}';
            final position = LatLng(
              double.parse(truck['latitude'].toString()),
              double.parse(truck['longitude'].toString()),
            );
            
            _markers[markerId] = Marker(
              markerId: MarkerId(markerId),
              position: position,
              icon: BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueGreen),
              infoWindow: InfoWindow(
                title: 'Truck ${truck['truck_number']}',
                snippet: '${truck['collector_name']} - ${truck['plate_number']}',
              ),
            );
          }
        }
      });
    }
  } catch (e) {
    debugPrint('Error loading active trucks: $e');
  }
}
  
  @override
  void dispose() {
    _updateTimer?.cancel();
    _mapController?.dispose();
    super.dispose();
  }
  
  @override
  Widget build(BuildContext context) {
    final themeProvider = context.watch<ThemeProvider>();
    
    return Scaffold(
      appBar: AppBar(
        title: const Text('WasteWatch'),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications),
            onPressed: () {
              // Navigate to notifications
            },
          ),
          PopupMenuButton<ThemeMode>(
            icon: Icon(
              themeProvider.themeMode == ThemeMode.dark
                  ? Icons.dark_mode
                  : themeProvider.themeMode == ThemeMode.light
                      ? Icons.light_mode
                      : Icons.brightness_auto,
            ),
            onSelected: (ThemeMode mode) {
              themeProvider.setThemeMode(mode);
            },
            itemBuilder: (BuildContext context) => [
              const PopupMenuItem(
                value: ThemeMode.light,
                child: Row(
                  children: [
                    Icon(Icons.light_mode),
                    SizedBox(width: 8),
                    Text('Light Mode'),
                  ],
                ),
              ),
              const PopupMenuItem(
                value: ThemeMode.dark,
                child: Row(
                  children: [
                    Icon(Icons.dark_mode),
                    SizedBox(width: 8),
                    Text('Dark Mode'),
                  ],
                ),
              ),
              const PopupMenuItem(
                value: ThemeMode.system,
                child: Row(
                  children: [
                    Icon(Icons.brightness_auto),
                    SizedBox(width: 8),
                    Text('System Default'),
                  ],
                ),
              ),
            ],
          ),
        ],
      ),
      body: Stack(
        children: [
          GoogleMap(
            initialCameraPosition: CameraPosition(
              target: _centerPosition,
              zoom: 15,
            ),
            markers: Set<Marker>.of(_markers.values),
            myLocationEnabled: true,
            myLocationButtonEnabled: true,
            mapType: MapType.normal,
            onMapCreated: (GoogleMapController controller) {
              _mapController = controller;
            },
          ),
          
          // Truck count card
          Positioned(
            top: 16,
            left: 16,
            right: 16,
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'Active Trucks',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    Chip(
                      label: Text('${_markers.length}'),
                      backgroundColor: Colors.green,
                      labelStyle: const TextStyle(color: Colors.white),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: _getCurrentLocation,
        child: const Icon(Icons.my_location),
      ),
    );
  }
}








