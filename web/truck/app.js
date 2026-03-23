// js/app.js

const API_BASE_URL = 'http://127.0.0.1:8000/api';

let currentUser = null;
let updateInterval = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    loadTheme();
});

function initializeApp() {
    // Check if user is logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showDashboard();
        startAutoUpdate();
    } else {
        showLogin();
    }
}

function setupEventListeners() {
    // Login
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    
    // Logout
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    
    // Theme toggle
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    document.getElementById('theme-select').addEventListener('change', (e) => {
        setTheme(e.target.value);
    });
    
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = e.target.dataset.page;
            navigateToPage(page);
        });
    });
    
    // Refresh map
    document.getElementById('refresh-map').addEventListener('click', loadActiveTrucks);
    
    // Filter trips
    document.getElementById('filter-trips').addEventListener('click', loadTripHistory);
}

async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            showDashboard();
            startAutoUpdate();
            showToast('Login successful!', 'success');
        } else {
            showToast(data.message, 'error');
        }
    } catch (error) {
        showToast('Connection error', 'error');
    }
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    stopAutoUpdate();
    showLogin();
    showToast('Logged out successfully', 'info');
}

function showLogin() {
    document.getElementById('login-screen').classList.add('active');
    document.getElementById('dashboard-screen').classList.remove('active');
}

function showDashboard() {
    document.getElementById('login-screen').classList.remove('active');
    document.getElementById('dashboard-screen').classList.add('active');
    
    // Load initial data
    loadActiveTrucks();
    loadNotifications();
}

function navigateToPage(pageName) {
    // Update nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Show page
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(`${pageName}-page`).classList.add('active');
    
    // Load page data
    switch(pageName) {
        case 'map':
            loadActiveTrucks();
            break;
        case 'trips':
            loadTripHistory();
            break;
        case 'notifications':
            loadNotifications();
            break;
    }
}

async function loadActiveTrucks() {
    try {
        const response = await fetch(`${API_BASE_URL}/gps/get_active_trucks.php`);
        const data = await response.json();
        
        if (data.success) {
            updateMap(data.data);
            updateTruckList(data.data);
            document.getElementById('active-trucks-count').textContent = data.count;
            
            // Check for nearby trucks
            if (currentUser.latitude && currentUser.longitude) {
                checkNearbyTrucks(data.data);
            }
        }
    } catch (error) {
        console.error('Error loading trucks:', error);
    }
}

function updateTruckList(trucks) {
    const container = document.getElementById('truck-list-items');
    container.innerHTML = '';
    
    trucks.forEach(truck => {
        const item = document.createElement('div');
        item.className = 'truck-item';
        
        const distance = currentUser.latitude && truck.latitude ? 
            calculateDistance(
                currentUser.latitude, 
                currentUser.longitude,
                parseFloat(truck.latitude),
                parseFloat(truck.longitude)
            ) : null;
        
        item.innerHTML = `
            <div class="truck-info">
                <h4>🚛 Truck ${truck.truck_number}</h4>
                <p>${truck.collector_name || 'No collector'}</p>
                ${distance ? `<p>📍 ${distance.toFixed(0)}m away</p>` : ''}
            </div>
            <span class="truck-status active">Active</span>
        `;
        
        container.appendChild(item);
    });
}

function checkNearbyTrucks(trucks) {
    const notificationDistance = parseInt(
        document.getElementById('notification-distance').value
    ) || 30;
    
    trucks.forEach(truck => {
        if (truck.latitude && truck.longitude) {
            const distance = calculateDistance(
                currentUser.latitude,
                currentUser.longitude,
                parseFloat(truck.latitude),
                parseFloat(truck.longitude)
            );
            
            if (distance <= notificationDistance) {
                showToast(
                    `Truck ${truck.truck_number} is ${distance.toFixed(0)}m away!`,
                    'warning'
                );
            }
        }
    });
}

async function loadTripHistory() {
    const dateFrom = document.getElementById('date-from').value;
    const dateTo = document.getElementById('date-to').value;
    
    let url = `${API_BASE_URL}/trips/get_trip_history.php?`;
    if (dateFrom) url += `date_from=${dateFrom}&`;
    if (dateTo) url += `date_to=${dateTo}&`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.success) {
            displayTripHistory(data.data);
        }
    } catch (error) {
        console.error('Error loading trip history:', error);
    }
}

function displayTripHistory(trips) {
    const container = document.getElementById('trips-container');
    container.innerHTML = '';
    
    trips.forEach(trip => {
        const card = document.createElement('div');
        card.className = 'trip-card';
        
        const stopPointsHTML = trip.stop_points.map(stop => `
            <div class="stop-point">
                <strong>${new Date(stop.arrival_time).toLocaleTimeString()}</strong>
                ${stop.duration_minutes ? ` - ${stop.duration_minutes} minutes` : ''}
                <br>
                <small>${stop.address || 'Unknown location'}</small>
            </div>
        `).join('');
        
        card.innerHTML = `
            <div class="trip-header">
                <div>
                    <h3>🚛 ${trip.truck_number}</h3>
                    <p>${trip.collector_name}</p>
                </div>
                <div>
                    <span class="truck-status ${trip.status}">${trip.status}</span>
                </div>
            </div>
            <p><strong>Start:</strong> ${new Date(trip.start_time).toLocaleString()}</p>
            ${trip.end_time ? `<p><strong>End:</strong> ${new Date(trip.end_time).toLocaleString()}</p>` : ''}
            ${trip.total_distance_km ? `<p><strong>Distance:</strong> ${trip.total_distance_km} km</p>` : ''}
            ${trip.stop_points.length > 0 ? `
                <div class="stop-points">
                    <h4>Stop Points (${trip.stop_points.length})</h4>
                    ${stopPointsHTML}
                </div>
            ` : ''}
        `;
        
        container.appendChild(card);
    });
}

async function loadNotifications() {
    if (!currentUser) return;
    
    try {
        const response = await fetch(
            `${API_BASE_URL}/notifications/get_user_notifications.php?user_id=${currentUser.id}`
        );
        const data = await response.json();
        
        if (data.success) {
            displayNotifications(data.data);
            updateNotificationBadge(data.data.filter(n => !n.is_read).length);
        }
    } catch (error) {
        console.error('Error loading notifications:', error);
    }
}

function displayNotifications(notifications) {
    const container = document.getElementById('notifications-container');
    container.innerHTML = '';
    
    notifications.forEach(notif => {
        const item = document.createElement('div');
        item.className = `notification-item ${notif.is_read ? '' : 'unread'}`;
        
        item.innerHTML = `
            <h4>${notif.title}</h4>
            <p>${notif.message}</p>
            <small>${new Date(notif.sent_at).toLocaleString()}</small>
        `;
        
        container.appendChild(item);
    });
}

function updateNotificationBadge(count) {
    const badge = document.querySelector('.notification-badge');
    badge.textContent = count;
    badge.style.display = count > 0 ? 'block' : 'none';
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

function startAutoUpdate() {
    // Update every 5 seconds
    updateInterval = setInterval(loadActiveTrucks, 5000);
}

function stopAutoUpdate() {
    if (updateInterval) {
        clearInterval(updateInterval);
        updateInterval = null;
    }
}

// Theme management
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'auto';
    setTheme(savedTheme);
}

function setTheme(theme) {
    const root = document.documentElement;
    
    if (theme === 'dark') {
        root.setAttribute('data-theme', 'dark');
        document.getElementById('theme-toggle').textContent = '☀️';
    } else if (theme === 'light') {
        root.removeAttribute('data-theme');
        document.getElementById('theme-toggle').textContent = '🌙';
    } else {
        // Auto - use system preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (prefersDark) {
            root.setAttribute('data-theme', 'dark');
            document.getElementById('theme-toggle').textContent = '☀️';
        } else {
            root.removeAttribute('data-theme');
            document.getElementById('theme-toggle').textContent = '🌙';
        }
    }
    
    localStorage.setItem('theme', theme);
    document.getElementById('theme-select').value = theme;
}

function toggleTheme() {
    const currentTheme = localStorage.getItem('theme') || 'auto';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
}

// Toast notifications
function showToast(message, type = 'info') {
    const toast = document.getElementById('notification-toast');
    toast.textContent = message;
    toast.className = `notification-toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}