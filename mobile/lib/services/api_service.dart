import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiService {
  // For Web use: http://127.0.0.1:8000
  // For Android Emulator use: http://10.0.2.2:8000
  // For iOS Simulator use: http://127.0.0.1:8000
  // For Physical Device use: http://YOUR_LOCAL_IP:8000
  static const String baseUrl = 'http://127.0.0.1:8000/api';

  // Test connection
  static Future<Map<String, dynamic>> testConnection() async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/test'),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      );

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception('Failed to connect: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error: $e');
    }
  }

  // Authentication - Login
  Future<Map<String, dynamic>> login(String username, String password) async {
    final response = await http.post(
      Uri.parse('$baseUrl/login'),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: json.encode({
        'username': username,
        'password': password,
      }),
    );

    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Login failed');
    }
  }

  // Get active trucks
  Future<List<dynamic>> getActiveTrucks() async {
    final response = await http.get(
      Uri.parse('$baseUrl/trucks/active'),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to load active trucks');
    }
  }

  // Update truck location
 Future<Map<String, dynamic>> updateTruckLocation({
  required String truckId,
  required String collectorId,
  required double latitude,
  required double longitude,
  required double speed,
  required double heading,
  required double accuracy,
}) async {
  final response = await http.post(
    Uri.parse('$baseUrl/trucks/$truckId/location'),
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: json.encode({
      'collector_id': collectorId,
      'latitude': latitude,
      'longitude': longitude,
      'speed': speed,
      'heading': heading,
      'accuracy': accuracy,
    }),
  );

  if (response.statusCode == 200) {
    return json.decode(response.body);
  } else {
    throw Exception('Failed to update location');
  }
}

  // Get user notifications - returns Map with success and data
Future<Map<String, dynamic>> getUserNotifications(String userId) async {
  try {
    final response = await http.get(
      Uri.parse('$baseUrl/users/$userId/notifications'),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      
      // If the API returns a list directly, wrap it in a Map
      if (data is List) {
        return {
          'success': true,
          'data': data,
        };
      }
      
      // If the API already returns a Map with success and data
      return data;
    } else {
      return {
        'success': false,
        'data': [],
      };
    }
  } catch (e) {
    return {
      'success': false,
      'data': [],
    };
  }
}

  // Start trip
  Future<Map<String, dynamic>> startTrip(String truckId, String collectorId) async {
    final response = await http.post(
      Uri.parse('$baseUrl/trips/start'),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: json.encode({
        'truck_id': truckId,
        'collector_id': collectorId,
      }),
    );

    if (response.statusCode == 200 || response.statusCode == 201) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to start trip');
    }
  }

  // Get trip history
  Future<List<dynamic>> getTripHistory() async {
    final response = await http.get(
      Uri.parse('$baseUrl/trips/history'),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to load trip history');
    }
  }

  // Generic GET request
  static Future<dynamic> getData(String endpoint) async {
    final response = await http.get(
      Uri.parse('$baseUrl/$endpoint'),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to load data');
    }
  }

  // Generic POST request
  static Future<dynamic> postData(String endpoint, Map<String, dynamic> data) async {
    final response = await http.post(
      Uri.parse('$baseUrl/$endpoint'),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: json.encode(data),
    );

    if (response.statusCode == 200 || response.statusCode == 201) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to post data');
    }
  }

  // Generic PUT request
  static Future<dynamic> updateData(String endpoint, Map<String, dynamic> data) async {
    final response = await http.put(
      Uri.parse('$baseUrl/$endpoint'),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: json.encode(data),
    );

    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to update data');
    }
  }

  // Generic DELETE request
  static Future<dynamic> deleteData(String endpoint) async {
    final response = await http.delete(
      Uri.parse('$baseUrl/$endpoint'),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to delete data');
    }
  }
}