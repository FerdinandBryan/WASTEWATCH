-- ============================================
-- WasteWatch Complete Database Schema
-- SAFE VERSION - Drops existing tables first
-- ============================================

-- Drop database and recreate (SAFE)
DROP DATABASE IF EXISTS wastewatch;
CREATE DATABASE wastewatch;
USE wastewatch;

-- ============================================
-- 1. USERS TABLE
-- ============================================
DROP TABLE IF EXISTS users;
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('admin', 'user', 'driver') DEFAULT 'user',
    phone VARCHAR(20),
    address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    profile_picture VARCHAR(255),
    notification_enabled BOOLEAN DEFAULT TRUE,
    theme_preference ENUM('light', 'dark', 'auto') DEFAULT 'auto',
    is_active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_location (latitude, longitude)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- 2. TRUCKS TABLE
-- ============================================
DROP TABLE IF EXISTS trucks;
CREATE TABLE trucks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    truck_number VARCHAR(50) UNIQUE NOT NULL,
    plate_number VARCHAR(20) UNIQUE NOT NULL,
    capacity_kg DECIMAL(10, 2),
    current_capacity_kg DECIMAL(10, 2) DEFAULT 0,
    status ENUM('active', 'inactive', 'maintenance', 'idle') DEFAULT 'inactive',
    current_driver_id INT,
    last_maintenance_date DATE,
    next_maintenance_date DATE,
    fuel_level DECIMAL(5, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_truck_number (truck_number),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- 3. DRIVERS TABLE
-- ============================================
DROP TABLE IF EXISTS drivers;
CREATE TABLE drivers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE NOT NULL,
    driver_license VARCHAR(50),
    license_expiry DATE,
    assigned_truck_id INT,
    shift_start TIME,
    shift_end TIME,
    total_trips INT DEFAULT 0,
    total_distance_km DECIMAL(10, 2) DEFAULT 0,
    rating DECIMAL(3, 2) DEFAULT 5.00,
    is_on_duty BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_on_duty (is_on_duty)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Add foreign key to trucks after drivers table exists
ALTER TABLE trucks ADD FOREIGN KEY (current_driver_id) REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE drivers ADD FOREIGN KEY (assigned_truck_id) REFERENCES trucks(id) ON DELETE SET NULL;

-- ============================================
-- 4. GPS TRACKING TABLE
-- ============================================
DROP TABLE IF EXISTS gps_tracking;
CREATE TABLE gps_tracking (
    id INT AUTO_INCREMENT PRIMARY KEY,
    truck_id INT NOT NULL,
    driver_id INT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    speed DECIMAL(5, 2) DEFAULT 0,
    heading DECIMAL(5, 2),
    accuracy DECIMAL(10, 2),
    altitude DECIMAL(10, 2),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (truck_id) REFERENCES trucks(id) ON DELETE CASCADE,
    FOREIGN KEY (driver_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_truck_timestamp (truck_id, timestamp),
    INDEX idx_timestamp (timestamp),
    INDEX idx_location (latitude, longitude)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- 5. TRIPS TABLE
-- ============================================
DROP TABLE IF EXISTS trips;
CREATE TABLE trips (
    id INT AUTO_INCREMENT PRIMARY KEY,
    truck_id INT NOT NULL,
    driver_id INT NOT NULL,
    route_name VARCHAR(100),
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NULL,
    status ENUM('ongoing', 'completed', 'paused', 'cancelled') DEFAULT 'ongoing',
    total_distance_km DECIMAL(10, 2) DEFAULT 0,
    total_stops INT DEFAULT 0,
    completed_stops INT DEFAULT 0,
    skipped_stops INT DEFAULT 0,
    waste_collected_kg DECIMAL(10, 2) DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (truck_id) REFERENCES trucks(id) ON DELETE CASCADE,
    FOREIGN KEY (driver_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_truck_date (truck_id, start_time),
    INDEX idx_driver_date (driver_id, start_time),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- 6. COLLECTION POINTS TABLE
-- ============================================
DROP TABLE IF EXISTS collection_points;
CREATE TABLE collection_points (
    id INT AUTO_INCREMENT PRIMARY KEY,
    point_name VARCHAR(100),
    address TEXT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    area_zone VARCHAR(50),
    collection_frequency ENUM('daily', 'alternate', 'weekly', 'biweekly') DEFAULT 'weekly',
    preferred_time TIME,
    resident_count INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_location (latitude, longitude),
    INDEX idx_zone (area_zone),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- 7. TRIP STOPS TABLE
-- ============================================
DROP TABLE IF EXISTS trip_stops;
CREATE TABLE trip_stops (
    id INT AUTO_INCREMENT PRIMARY KEY,
    trip_id INT NOT NULL,
    collection_point_id INT,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    address TEXT,
    arrival_time TIMESTAMP NOT NULL,
    departure_time TIMESTAMP NULL,
    duration_minutes INT,
    status ENUM('pending', 'completed', 'skipped', 'missed') DEFAULT 'pending',
    waste_collected_kg DECIMAL(10, 2),
    notes TEXT,
    photo_url VARCHAR(255),
    
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (collection_point_id) REFERENCES collection_points(id) ON DELETE SET NULL,
    INDEX idx_trip (trip_id),
    INDEX idx_status (status),
    INDEX idx_collection_point (collection_point_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- 8. NOTIFICATIONS TABLE
-- ============================================
DROP TABLE IF EXISTS notifications;
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    truck_id INT,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('nearby', 'arrived', 'departed', 'info', 'alert', 'system') DEFAULT 'info',
    is_read BOOLEAN DEFAULT FALSE,
    distance_meters DECIMAL(10, 2),
    action_url VARCHAR(255),
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP NULL,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (truck_id) REFERENCES trucks(id) ON DELETE SET NULL,
    INDEX idx_user_read (user_id, is_read),
    INDEX idx_sent_at (sent_at),
    INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- 9. NOTIFICATION SETTINGS TABLE
-- ============================================
DROP TABLE IF EXISTS notification_settings;
CREATE TABLE notification_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE NOT NULL,
    nearby_distance_meters INT DEFAULT 30,
    enable_sound BOOLEAN DEFAULT TRUE,
    enable_vibration BOOLEAN DEFAULT TRUE,
    enable_push BOOLEAN DEFAULT TRUE,
    enable_email BOOLEAN DEFAULT FALSE,
    enable_sms BOOLEAN DEFAULT FALSE,
    quiet_hours_start TIME,
    quiet_hours_end TIME,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- 10. AREAS TABLE
-- ============================================
DROP TABLE IF EXISTS areas;
CREATE TABLE areas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    area_name VARCHAR(100) NOT NULL,
    municipality VARCHAR(100) DEFAULT 'Norzagaray',
    province VARCHAR(100) DEFAULT 'Bulacan',
    barangay VARCHAR(100),
    boundary_coordinates JSON,
    center_latitude DECIMAL(10, 8),
    center_longitude DECIMAL(11, 8),
    population INT,
    household_count INT,
    collection_days VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_municipality (municipality),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- 11. COLLECTION SCHEDULES TABLE
-- ============================================
DROP TABLE IF EXISTS collection_schedules;
CREATE TABLE collection_schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    area_id INT NOT NULL,
    day_of_week ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday') NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    truck_id INT,
    driver_id INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (area_id) REFERENCES areas(id) ON DELETE CASCADE,
    FOREIGN KEY (truck_id) REFERENCES trucks(id) ON DELETE SET NULL,
    FOREIGN KEY (driver_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_day (day_of_week),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- 12. REPORTS TABLE
-- ============================================
DROP TABLE IF EXISTS reports;
CREATE TABLE reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    driver_id INT NOT NULL,
    trip_id INT,
    report_type ENUM('issue', 'hazard', 'missed', 'equipment', 'other') NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(255),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    photo_url VARCHAR(255),
    status ENUM('pending', 'acknowledged', 'resolved', 'closed') DEFAULT 'pending',
    priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
    admin_notes TEXT,
    resolved_by INT,
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (driver_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE SET NULL,
    FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_driver (driver_id),
    INDEX idx_status (status),
    INDEX idx_priority (priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- 13. PASSWORD RESET TOKENS TABLE
-- ============================================
DROP TABLE IF EXISTS password_reset_tokens;
CREATE TABLE password_reset_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(64) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_token (token),
    INDEX idx_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- 14. ACTIVITY LOG TABLE
-- ============================================
DROP TABLE IF EXISTS activity_log;
CREATE TABLE activity_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id INT,
    description TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_action (action),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- INSERT DEFAULT DATA
-- ============================================

-- Default Admin User (password: admin123)
INSERT INTO users (username, email, password, full_name, role, phone, address, latitude, longitude, email_verified) 
VALUES (
    'admin',
    'admin@wastewatch.com',
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'System Administrator',
    'admin',
    '09123456789',
    'Municipal Hall, Poblacion, Norzagaray, Bulacan',
    14.9167,
    121.0500,
    TRUE
);

-- Sample Driver User (password: driver123)
INSERT INTO users (username, email, password, full_name, role, phone, address, email_verified)
VALUES (
    'driver1',
    'driver1@wastewatch.com',
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'Juan Dela Cruz',
    'driver',
    '09111111111',
    'Poblacion, Norzagaray, Bulacan',
    TRUE
);

-- Sample Regular User (password: user123)
INSERT INTO users (username, email, password, full_name, role, phone, address, latitude, longitude, email_verified)
VALUES (
    'user1',
    'user1@example.com',
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'Maria Santos',
    'user',
    '09222222222',
    'Purok 1, Poblacion, Norzagaray, Bulacan',
    14.9170,
    121.0505,
    TRUE
);

-- Sample Trucks
INSERT INTO trucks (truck_number, plate_number, capacity_kg, status, current_driver_id)
VALUES 
    ('GC-001', 'ABC-1234', 5000.00, 'active', 2),
    ('GC-002', 'XYZ-5678', 7000.00, 'inactive', NULL);

-- Driver Information
INSERT INTO drivers (user_id, driver_license, license_expiry, assigned_truck_id, shift_start, shift_end, is_on_duty)
VALUES (2, 'DL-123456789', '2026-12-31', 1, '06:00:00', '14:00:00', FALSE);

-- Default Areas
INSERT INTO areas (area_name, municipality, province, barangay, center_latitude, center_longitude, collection_days)
VALUES 
    ('Poblacion', 'Norzagaray', 'Bulacan', 'Poblacion', 14.9167, 121.0500, 'Monday, Wednesday, Friday'),
    ('Tigbe', 'Norzagaray', 'Bulacan', 'Tigbe', 14.9200, 121.0600, 'Tuesday, Thursday, Saturday');

-- Sample Collection Points
INSERT INTO collection_points (point_name, address, latitude, longitude, area_zone, collection_frequency)
VALUES 
    ('Barangay Hall', 'Poblacion, Norzagaray, Bulacan', 14.9167, 121.0500, 'Poblacion', 'weekly'),
    ('Public Market', 'Market Road, Poblacion, Norzagaray', 14.9165, 121.0502, 'Poblacion', 'daily'),
    ('Elementary School', 'School Street, Poblacion, Norzagaray', 14.9170, 121.0505, 'Poblacion', 'weekly');

-- Default Notification Settings
INSERT INTO notification_settings (user_id, nearby_distance_meters, enable_sound, enable_push)
VALUES 
    (1, 30, TRUE, TRUE),
    (2, 30, TRUE, TRUE),
    (3, 30, TRUE, TRUE);

-- ============================================
-- CREATE VIEWS
-- ============================================

-- Active Trucks View
CREATE OR REPLACE VIEW active_trucks_view AS
SELECT 
    t.id as truck_id,
    t.truck_number,
    t.plate_number,
    t.status,
    u.full_name as driver_name,
    u.phone as driver_phone,
    d.is_on_duty,
    tr.id as current_trip_id,
    tr.status as trip_status
FROM trucks t
LEFT JOIN users u ON t.current_driver_id = u.id
LEFT JOIN drivers d ON u.id = d.user_id
LEFT JOIN trips tr ON t.id = tr.truck_id AND tr.status = 'ongoing'
WHERE t.status = 'active';

-- ============================================
-- CREATE FUNCTION
-- ============================================

DELIMITER //
DROP FUNCTION IF EXISTS calculate_distance//
CREATE FUNCTION calculate_distance(
    lat1 DECIMAL(10,8), 
    lon1 DECIMAL(11,8), 
    lat2 DECIMAL(10,8), 
    lon2 DECIMAL(11,8)
) 
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    DECLARE R DECIMAL(10,2) DEFAULT 6371000;
    DECLARE dLat DECIMAL(10,8);
    DECLARE dLon DECIMAL(11,8);
    DECLARE a DECIMAL(20,10);
    DECLARE c DECIMAL(20,10);
    
    SET dLat = RADIANS(lat2 - lat1);
    SET dLon = RADIANS(lon2 - lon1);
    
    SET a = SIN(dLat/2) * SIN(dLat/2) + 
            COS(RADIANS(lat1)) * COS(RADIANS(lat2)) * 
            SIN(dLon/2) * SIN(dLon/2);
    SET c = 2 * ATAN2(SQRT(a), SQRT(1-a));
    
    RETURN R * c;
END//
DELIMITER ;

-- ============================================
-- SUCCESS MESSAGE
-- ============================================
SELECT 'Database created successfully! 14 tables, 3 users, 2 trucks installed.' AS Status;