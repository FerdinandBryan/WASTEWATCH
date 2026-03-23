# WasteWatch - Quick Setup Guide

## 🚀 Quick Start (5 Minutes)

### Step 1: Database Setup (2 minutes)
1. Start XAMPP/WAMP (Apache + MySQL)
2. Open phpMyAdmin: `http://localhost/phpmyadmin`
3. Create database: Click "New" → Name it `wastewatch` → Click "Create"
4. Import schema: Click "Import" → Choose `database/schema.sql` → Click "Go"
5. Done! You should see multiple tables created

### Step 2: Backend Setup (1 minute)
1. Copy `backend` folder to your web server:
   - Windows XAMPP: `C:/xampp/htdocs/wastewatch/`
   - Linux: `/var/www/html/wastewatch/`
2. Test API: Open `http://localhost/wastewatch/backend/api/gps/get_active_trucks.php`
3. Should see: `{"success":true,"data":[],"count":0}`

### Step 3: Web Frontend Setup (1 minute)
1. Get Google Maps API Key:
   - Visit: https://console.cloud.google.com/
   - Create project → Enable "Maps JavaScript API"
   - Copy your API key
2. Edit `frontend/index.html` line 8:
   ```html
   <script src="https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY"></script>
   ```
3. Open: `http://localhost/wastewatch/frontend/index.html`
4. Login with: `admin` / `admin123`

### Step 4: Mobile App Setup (1 minute)
1. Install Flutter: https://flutter.dev/docs/get-started/install
2. Open terminal in `mobile` folder:
   ```bash
   flutter pub get
   ```
3. Edit `lib/services/api_service.dart` line 7:
   ```dart
   static const String baseUrl = 'http://10.0.2.2/wastewatch/backend/api';
   // Use 10.0.2.2 for Android emulator
   // Use YOUR_COMPUTER_IP for physical device
   ```
4. Run:
   ```bash
   flutter run
   ```

## ✅ Test the System

### Test 1: Collector Tracking
1. Open mobile app
2. Login as collector (use admin credentials for testing)
3. Tap "START SHIFT"
4. GPS tracking starts
5. Open web app → See truck on map! ✓

### Test 2: User Notifications
1. Create a user account in web app
2. Set your location (coordinates)
3. Start collector tracking nearby (within 30m)
4. You should get notification! ✓

## 🔧 Common Issues

**Issue: API returns connection error**
- Solution: Check XAMPP Apache is running
- Check URL: `http://localhost/wastewatch/backend/api/...`

**Issue: Map not showing**
- Solution: Add valid Google Maps API key
- Enable "Maps JavaScript API" in Google Cloud Console

**Issue: Mobile app can't connect to backend**
- Solution: Use correct IP address
  - Android Emulator: `10.0.2.2`
  - iOS Simulator: `localhost`
  - Physical Device: Your computer's IP (e.g., `192.168.1.100`)

**Issue: GPS not updating**
- Solution: Grant location permissions
- For mobile: Settings → Apps → WasteWatch → Permissions → Location → Allow

## 📍 Location Configuration

Default location: **Poblacion, Norzagaray, Bulacan**
- Latitude: 14.9167
- Longitude: 121.0500

To change default location:
1. Edit `frontend/js/map.js` (line 6)
2. Edit `mobile/lib/screens/home_screen.dart` (line 18)
3. Edit `database/schema.sql` (INSERT INTO areas section)

## 🔐 Default Credentials

**Admin:**
- Username: `admin`
- Password: `admin123`

**Change password:**
```sql
UPDATE users SET password = '$2y$10$NEW_HASH' WHERE username = 'admin';
```

Generate hash in PHP:
```php
echo password_hash('your_new_password', PASSWORD_BCRYPT);
```

## 📱 Mobile App Features

### For Users:
- See nearby trucks on map
- Get notifications when truck is 30m away
- View notification history

### For Collectors:
- Start/Stop shift tracking
- See current GPS location
- Auto-update every 10 seconds

### For Admins:
- Monitor all active trucks
- View complete trip history
- See stop points and duration

## 🌓 Theme Support

Both web and mobile support:
- **Light Mode**: Bright, clean interface
- **Dark Mode**: Easy on eyes, saves battery
- **Auto**: Follows system preference

Change theme:
- Web: Click moon/sun icon in header
- Mobile: Use theme selector in settings

## 📊 Database Tables

Main tables you'll work with:
- `users` - User accounts
- `trucks` - Garbage trucks
- `collectors` - Truck drivers
- `gps_tracking` - Real-time locations
- `trips` - Collection routes
- `notifications` - User alerts

## 🎯 Next Steps

1. **Add more trucks**: Insert into `trucks` table
2. **Add collectors**: Insert into `collectors` table
3. **Create users**: Use registration in web/mobile
4. **Test notifications**: Move collector close to user
5. **View history**: Check trip history in admin panel

## 🆘 Need Help?

Check the full documentation:
- `docs/README.md` - Complete guide
- `docs/API_DOCUMENTATION.md` - API reference

Test API endpoints:
- Use Postman/Insomnia
- Test each endpoint individually
- Check response format

## 🔄 Update Frequency

- GPS updates: Every 10 seconds
- Web refresh: Every 5 seconds
- Notification check: Every 10 seconds

Adjust in code if needed for performance.

## ✨ You're Ready!

Your WasteWatch system is now running! 🎉

Start tracking garbage trucks and keeping your community informed about collection schedules.