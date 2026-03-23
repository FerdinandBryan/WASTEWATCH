// lib/services/api_service.dart
import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiService {
  // Change this to your backend URL
  static const String baseUrl = 'http://localhost/wastewatch/backend/api';
  
  // Authentication
  Future<Map<String, dynamic>> login(String username, String password) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/auth/login.php'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'username': username,
          'password': password,
        }),
      );
      
      return jsonDecode(response.body);
    } catch (e) {
      return {'success': false, 'message': 'Connection error: $e'};
    }
  }
  
  Future<Map<String, dynamic>> register(Map<String, dynamic> userData) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/auth/register.php'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode(userData),
      );
      
      return jsonDecode(response.body);
    } catch (e) {
      return {'success': false, 'message': 'Connection error: $e'};
    }
  }
  
  // GPS Tracking
  Future<Map<String, dynamic>> updateTruckLocation({
    required int truckId,
    required int collectorId,
    required double latitude,
    required double longitude,
    double? speed,
    double? heading,
    double? accuracy,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/gps/update_location.php'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'truck_id': truckId,
          'collector_id': collectorId,
          'latitude': latitude,
          'longitude': longitude,
          'speed': speed ?? 0,
          'heading': heading ?? 0,
          'accuracy': accuracy ?? 0,
        }),
      );
      
      return jsonDecode(response.body);
    } catch (e) {
      return {'success': false, 'message': 'Connection error: $e'};
    }
  }
  
  Future<Map<String, dynamic>> getActiveTrucks() async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/gps/get_active_trucks.php'),
      );
      
      return jsonDecode(response.body);
    } catch (e) {
      return {'success': false, 'message': 'Connection error: $e'};
    }
  }
  
  // Trip Management
  Future<Map<String, dynamic>> startTrip(int truckId, int collectorId) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/trips/start_trip.php'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'truck_id': truckId,
          'collector_id': collectorId,
        }),
      );
      
      return jsonDecode(response.body);
    } catch (e) {
      return {'success': false, 'message': 'Connection error: $e'};
    }
  }
  
  Future<Map<String, dynamic>> getTripHistory({
    int? truckId,
    String? dateFrom,
    String? dateTo,
  }) async {
    try {
      String url = '$baseUrl/trips/get_trip_history.php?';
      if (truckId != null) url += 'truck_id=$truckId&';
      if (dateFrom != null) url += 'date_from=$dateFrom&';
      if (dateTo != null) url += 'date_to=$dateTo&';
      
      final response = await http.get(Uri.parse(url));
      return jsonDecode(response.body);
    } catch (e) {
      return {'success': false, 'message': 'Connection error: $e'};
    }
  }
  
  // Notifications
  Future<Map<String, dynamic>> getUserNotifications(
    int userId, {
    bool unreadOnly = false,
  }) async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/notifications/get_user_notifications.php?user_id=$userId&unread_only=$unreadOnly'),
      );
      
      return jsonDecode(response.body);
    } catch (e) {
      return {'success': false, 'message': 'Connection error: $e'};
    }
  }
}