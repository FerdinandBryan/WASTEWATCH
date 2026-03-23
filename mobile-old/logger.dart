// lib/utils/logger.dart
import 'dart:developer' as developer;

/// Application logger utility
/// 
/// Usage:
/// ```dart
/// import 'package:wastewatch/utils/logger.dart';
/// 
/// AppLogger.info('User logged in');
/// AppLogger.error('Failed to load data', error: error, stackTrace: stackTrace);
/// AppLogger.debug('Processing item: $itemId');
/// ```
class AppLogger {
  /// Log an informational message
  static void info(String message, {String? tag}) {
    developer.log(
      message,
      name: tag ?? 'WasteWatch',
      level: 800, // INFO level
    );
  }

  /// Log a debug message
  static void debug(String message, {String? tag}) {
    developer.log(
      message,
      name: tag ?? 'WasteWatch',
      level: 500, // DEBUG level
    );
  }

  /// Log a warning message
  static void warning(String message, {String? tag}) {
    developer.log(
      message,
      name: tag ?? 'WasteWatch',
      level: 900, // WARNING level
    );
  }

  /// Log an error message
  static void error(
    String message, {
    Object? error,
    StackTrace? stackTrace,
    String? tag,
  }) {
    developer.log(
      message,
      name: tag ?? 'WasteWatch',
      level: 1000, // ERROR level
      error: error,
      stackTrace: stackTrace,
    );
  }

  /// Log a trace message (very verbose)
  static void trace(String message, {String? tag}) {
    developer.log(
      message,
      name: tag ?? 'WasteWatch',
      level: 300, // TRACE level
    );
  }
}