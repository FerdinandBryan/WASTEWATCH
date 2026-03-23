import 'package:flutter/foundation.dart';
// lib/providers/auth_provider.dart
import 'package:flutter/material.dart';
import '../services/api_service.dart';

class AuthProvider extends ChangeNotifier {
  final ApiService _apiService = ApiService();
  
  Map<String, dynamic>? _user;
  String? _token;
  bool _isAuthenticated = false;
  bool _isLoading = false;
  
  Map<String, dynamic>? get user => _user;
  String? get token => _token;
  bool get isAuthenticated => _isAuthenticated;
  bool get isLoggedIn => _isAuthenticated;  // Add this line
  bool get isLoading => _isLoading;
  
  Future<bool> login(String username, String password) async {
    _isLoading = true;
    notifyListeners();

    try {
      final response = await _apiService.login(username, password);

      if (response['success'] == true) {
        _user = response['user'];
        _token = response['token'];
        _isAuthenticated = true;
        
        _isLoading = false;
        notifyListeners();
        return true;
      } else {
        _isLoading = false;
        notifyListeners();
        return false;
      }
    } catch (e) {
      debugPrint('Login error: $e');
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }
  
  Future<void> logout() async {
    _user = null;
    _token = null;
    _isAuthenticated = false;
    
    notifyListeners();
  }
  
  String? getUserRole() {
    return _user?['role'];
  }
  
  int? getUserId() {
    return _user?['id'];
  }
  
  String? getUserName() {
    return _user?['name'];
  }
}
