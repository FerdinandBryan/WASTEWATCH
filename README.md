# WasteWatch - Garbage Collection Tracking System

A comprehensive GPS-based waste collection tracking system with web and mobile applications. This system enables real-time tracking of garbage collection trucks and sends notifications to users when trucks are nearby.

## 🌟 Features

### For Users
- 📍 Real-time GPS tracking of garbage collection trucks
- 🔔 Notifications when trucks are within 30 meters (configurable)
- 🗺️ Interactive map showing all active trucks
- 📱 Mobile and web access
- 🌓 Dark/Light mode support
- 📊 View trip history and stop points

### For Garbage Collectors
- 📲 Easy start/stop tracking via mobile app
- 📡 Automatic GPS location updates every 10 seconds
- 📈 Trip tracking with distance and time
- 🗺️ Route history

### For Administrators
- 👀 Monitor all active trucks in real-time
- 📊 View complete trip history
- ⏱️ Track stop duration at collection points
- 📍 See exact routes traveled by trucks
- 📈 Analytics and reports

## 🏗️ Technology Stack

### Backend
- **PHP 7.4+** - RESTful API
- **MySQL 8.0+** - Database
- **PDO** - Database connection

### Web Frontend
- **HTML5/CSS3** - Structure and styling
- **JavaScript (Vanilla)** - Application logic
- **Google Maps API** - Map visualization

### Mobile Application
- **Flutter 3.0+** - Cross-platform mobile development
- **Provider** - State management
- **Google Maps Flutter** - Map integration
- **Geolocator** - GPS location services
- **Awesome Notifications** - Push notifications

## 📦 Installation

### Prerequisites
- XAMPP/WAMP/LAMP server
- PHP 7.4 or higher
- MySQL 8.0 or higher
- Flutter SDK 3.0+
- Google Maps API key

### Backend Setup

1. **Clone or copy the project to your web server directory**
   ```bash
   cd C:/xampp/htdocs  # For Windows
   # or
   cd /var/www/html    # For Linux
   ```

2. **Create the database**
   - Open phpMyAdmin (http://localhost/phpmyadmin)
   - Import the database schema:
   ```bash
   mysql -u root -p < database/schema.sql
   ```

3. **Configure database connection**
   - Edit `backend/config/database.php`
   - Update database credentials:
   ```php
   private $host = "localhost";
   private $db_name = "wastewatch";
   private $username = "root";
   private $password = "your_password";
   ```

4. **Test the API**
   - Visit: `http://localhost/wastewatch/backend/api/gps/get_active_trucks.php`
   - You should see a JSON response

### Web Frontend Setup

1. **Configure API endpoint**
   - Edit `frontend/js/app.js`
   - Update the base URL:
   ```javascript
   const API_BASE_URL = 'http://localhost/wastewatch/backend/api';
   ```

2. **Add Google Maps API key**
   - Get an API key from [Google Cloud Console](https://console.cloud.google.com/)
   - Enable: Maps JavaScript API, Geocoding API
   - Edit `frontend/index.html`:
   ```html
   <script src="https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY"></script>
   ```

3. **Access the web app**
   - Open: `http://localhost/wastewatch/frontend/index.html`
   - Default credentials:
     - Username: `admin`
     - Password: `admin123`

### Mobile App Setup

1. **Install Flutter dependencies**
   ```bash
   cd mobile
   flutter pub get
   ```

2. **Configure API endpoint**
   - Edit `lib/services/api_service.dart`:
   ```dart
   static const String baseUrl = 'http://YOUR_SERVER_IP/wastewatch/backend/api';
   ```
   - For Android emulator: use `http://10.0.2.2`
   - For iOS simulator: use `http://localhost`
   - For physical device: use your computer's IP address

3. **Add Google Maps API key**
   
   **For Android:**
   - Edit `android/app/src/main/AndroidManifest.xml`:
   ```xml
   <meta-data
       android:name="com.google.android.geo.API_KEY"
       android:value="YOUR_API_KEY"/>
   ```

   **For iOS:**
   - Edit `ios/Runner/AppDelegate.swift`:
   ```swift
   GMSServices.provideAPIKey("YOUR_API_KEY")
   ```

4. **Run the app**
   ```bash
   flutter run
   ```

## 🗺️ Location Setup for Poblacion, Norzagaray

The system is pre-configured for Poblacion, Norzagaray, Bulacan:
- Latitude: 14.9167
- Longitude: 121.0500

To customize for other locations:
1. Update default coordinates in `frontend/js/map.js`
2. Update center position in `mobile/lib/screens/home_screen.dart`
3. Update default area in `database/schema.sql`

## 📱 Usage Guide

### For Regular Users

1. **Register/Login**
   - Create an account with your address and location
   - Enable location permissions

2. **View Active Trucks**
   - See all trucks on the map
   - Check distance to nearby trucks

3. **Receive Notifications**
   - Get notified when trucks are within 30 meters
   - Configure notification distance in settings

4. **View History**
   - Check past collection schedules
   - See when trucks visited your area

### For Garbage Collectors

1. **Login to Mobile App**
   - Use collector credentials

2. **Start Collection Route**
   - Tap "START SHIFT" button
   - GPS tracking begins automatically

3. **During Collection**
   - App sends location every 10 seconds
   - Users can see your location on map

4. **End Collection Route**
   - Tap "END SHIFT" button
   - Trip data is saved

### For Administrators

1. **Monitor Active Trucks**
   - View all trucks on map in real-time
   - See collector names and truck numbers

2. **View Trip History**
   - Filter by date range
   - See all stop points and duration
   - Track total distance traveled

3. **Manage System**
   - Add/remove trucks
   - Assign collectors
   - Configure schedules

## 🔧 Configuration

### Notification Distance
Users can configure when they receive notifications:
- Default: 30 meters
- Adjust in Settings page
- Range: 10-100 meters

### GPS Update Frequency
Collectors' locations update automatically:
- Default: Every 10 seconds
- Configurable in `lib/providers/location_provider.dart`

### Theme
Both web and mobile support:
- Light mode
- Dark mode
- Auto (follows system preference)

## 🔐 Security Notes

1. **Change default admin password**
   ```sql
   UPDATE users SET password = '$2y$10$NEW_HASH' WHERE username = 'admin';
   ```

2. **Use HTTPS in production**
   - Configure SSL certificate
   - Update API URLs to use https://

3. **Implement JWT authentication**
   - Current implementation uses simple token
   - Recommended to implement JWT for production

4. **Secure database credentials**
   - Move credentials to environment variables
   - Don't commit credentials to version control

## 📊 Database Schema

Key tables:
- `users` - User accounts and locations
- `trucks` - Garbage truck information
- `collectors` - Collector/driver information
- `gps_tracking` - Real-time location data
- `trips` - Collection route history
- `stop_points` - Where trucks stopped
- `notifications` - User notifications
- `areas` - Geographic areas/zones

## 🚀 Deployment

### Production Deployment

1. **Server Requirements**
   - Linux server (Ubuntu 20.04+ recommended)
   - PHP 7.4+
   - MySQL 8.0+
   - SSL certificate

2. **Database Optimization**
   - Add indexes for frequently queried fields
   - Set up regular backups
   - Configure MySQL for performance

3. **API Security**
   - Implement rate limiting
   - Add API key authentication
   - Enable CORS only for trusted domains

4. **Mobile App**
   - Build release APK/IPA
   - Submit to Google Play/App Store
   - Configure push notifications (Firebase)

## 🐛 Troubleshooting

### GPS not updating
- Check location permissions
- Verify API endpoint is accessible
- Check network connectivity

### Notifications not working
- Enable notification permissions
- Check notification settings
- Verify user location is set

### Map not loading
- Verify Google Maps API key
- Check API key restrictions
- Ensure Maps JavaScript API is enabled

## 📄 License

This project is open source and available for educational purposes.

## 👥 Support

For issues or questions:
- Check the documentation
- Review API endpoints in Postman
- Test database connectivity

## 🔄 Updates

Version 1.0.0 - Initial Release
- Real-time GPS tracking
- Web and mobile interfaces
- Notification system
- Dark/Light mode support
- Trip history and analytics