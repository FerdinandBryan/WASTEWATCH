import 'package:flutter/foundation.dart';
// lib/providers/notification_provider.dart
import 'dart:async';
import 'package:flutter/material.dart';
import 'package:awesome_notifications/awesome_notifications.dart';
import '../services/api_service.dart';

class NotificationProvider extends ChangeNotifier {
  List<Map<String, dynamic>> _notifications = [];
  int _unreadCount = 0;
  Timer? _notificationTimer;
  
  List<Map<String, dynamic>> get notifications => _notifications;
  int get unreadCount => _unreadCount;
  
  final ApiService _apiService = ApiService();
  
  NotificationProvider() {
    _initializeNotifications();
  }
  
  Future<void> _initializeNotifications() async {
    // Request notification permissions
    await AwesomeNotifications().requestPermissionToSendNotifications();
    
    // Listen for notification actions
    AwesomeNotifications().setListeners(
      onActionReceivedMethod: _onActionReceivedMethod,
      onNotificationCreatedMethod: _onNotificationCreatedMethod,
      onNotificationDisplayedMethod: _onNotificationDisplayedMethod,
    );
  }
  
  static Future<void> _onActionReceivedMethod(
    ReceivedAction receivedAction,
  ) async {
    debugPrint('Notification action received: ${receivedAction.buttonKeyPressed}');
  }
  
  static Future<void> _onNotificationCreatedMethod(
    ReceivedNotification receivedNotification,
  ) async {
    debugPrint('Notification created: ${receivedNotification.title}');
  }
  
  static Future<void> _onNotificationDisplayedMethod(
    ReceivedNotification receivedNotification,
  ) async {
    debugPrint('Notification displayed: ${receivedNotification.title}');
  }
  
  void startPollingNotifications(int userId) {
    // Poll for new notifications every 10 seconds
    _notificationTimer = Timer.periodic(
      const Duration(seconds: 10),
      (timer) => loadNotifications(userId),
    );
  }
  
  void stopPollingNotifications() {
    _notificationTimer?.cancel();
    _notificationTimer = null;
  }
  
  Future<void> loadNotifications(int userId) async {
  try {
    final response = await _apiService.getUserNotifications(userId.toString());
    
    // Response is a Map with 'success' and 'data' keys
    if (response['success'] == true) {
      final data = response['data'];
      final newNotifications = (data is List) 
        ? data.map((item) => item as Map<String, dynamic>).toList()
        : <Map<String, dynamic>>[];
      
      // Check for new notifications
      for (var notif in newNotifications) {
        final isNew = !_notifications.any((n) => n['id'] == notif['id']);
        
        if (isNew && notif['is_read'] == false) {
          // Show local notification
          await _showLocalNotification(
            notif['title'] ?? 'New Notification',
            notif['message'] ?? '',
          );
        }
      }
      
      _notifications = newNotifications;
      _unreadCount = _notifications
          .where((n) => n['is_read'] == false)
          .length;
      
      notifyListeners();
    }
  } catch (e) {
    debugPrint('Error loading notifications: $e');
  }
}
  
  Future<void> _showLocalNotification(String title, String message) async {
    await AwesomeNotifications().createNotification(
      content: NotificationContent(
        id: DateTime.now().millisecondsSinceEpoch.remainder(100000),
        channelKey: 'wastewatch_channel',
        title: title,
        body: message,
        notificationLayout: NotificationLayout.Default,
        wakeUpScreen: true,
        category: NotificationCategory.Alarm,
      ),
      actionButtons: [
        NotificationActionButton(
          key: 'VIEW',
          label: 'View',
        ),
      ],
    );
  }
  
  void showNearbyTruckNotification(String truckNumber, double distance) {
    _showLocalNotification(
      'Garbage Truck Nearby! 🚛',
      'Truck $truckNumber is approximately ${distance.toInt()}m away from your location.',
    );
  }
  
  @override
  void dispose() {
    stopPollingNotifications();
    super.dispose();
  }
}
