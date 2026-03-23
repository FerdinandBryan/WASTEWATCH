// lib/providers/location_provider.dart
import 'dart:async';
import 'package:flutter/material.dart';
import 'package:geolocator/geolocator.dart';
import 'package:permission_handler/permission_handler.dart';
import '../services/api_service.dart';

class LocationProvider extends ChangeNotifier {
  Position? _currentPosition;
  bool _isTracking = false;
  bool _locationPermissionGranted = false;
  Timer? _locationTimer;

  Position? get currentPosition => _currentPosition;
  bool get isTracking => _isTracking;
  bool get locationPermissionGranted => _locationPermissionGranted;

  final ApiService _apiService = ApiService();

  Future<bool> requestLocationPermission() async {
    final status = await Permission.location.request();
    if (status.isGranted) {
      _locationPermissionGranted = true;
      await Permission.locationAlways.request();
      notifyListeners();
      return true;
    } else if (status.isPermanentlyDenied) {
      await openAppSettings();
    }
    _locationPermissionGranted = false;
    notifyListeners();
    return false;
  }

  Future<Position?> getCurrentLocation() async {
    if (!_locationPermissionGranted) {
      final granted = await requestLocationPermission();
      if (!granted) return null;
    }
    try {
      final position = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
      );
      _currentPosition = position;
      notifyListeners();
      return position;
    } catch (e) {
      debugPrint('Error getting location: $e');
      return null;
    }
  }

  Future<void> startTracking(int truckId, int collectorId) async {
    if (_isTracking) return;
    final hasPermission = await requestLocationPermission();
    if (!hasPermission) return;
    _isTracking = true;
    notifyListeners();
    _locationTimer = Timer.periodic(const Duration(seconds: 10), (timer) async {
      try {
        final position = await Geolocator.getCurrentPosition(
          desiredAccuracy: LocationAccuracy.high,
        );
        _currentPosition = position;
        await _apiService.updateTruckLocation(
          truckId: truckId.toString(),
          collectorId: collectorId.toString(),
          latitude: position.latitude,
          longitude: position.longitude,
          speed: position.speed,
          heading: position.heading,
          accuracy: position.accuracy,
        );
        notifyListeners();
      } catch (e) {
        debugPrint('Error updating location: $e');
      }
    });
  }

  void stopTracking() {
    _locationTimer?.cancel();
    _locationTimer = null;
    _isTracking = false;
    notifyListeners();
  }

  double calculateDistance(
    double lat1, double lon1,
    double lat2, double lon2,
  ) {
    return Geolocator.distanceBetween(lat1, lon1, lat2, lon2);
  }

  @override
  void dispose() {
    stopTracking();
    super.dispose();
  }
}