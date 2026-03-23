/**
 * Truck Driver Dashboard
 * Complete functionality for garbage collector interface
 */

class TruckDriverDashboard {
    constructor() {
        this.driver = null;
        this.truck = null;
        this.currentPage = 'route';
        this.routeActive = false;
        this.currentRoute = [];
        this.completedStops = [];
        this.currentLocation = null;
        this.shiftStartTime = null;
        this.shiftTimer = null;
        this.capacity = 0;
        this.darkMode = false;
        this.gpsEnabled = true;
        this.watchId = null;

        this.init();
    }

    /**
     * Initialize dashboard
     */
    async init() {
        try {
            this.checkAuth();
            await this.loadDriverData();
            await this.loadTruckData();
            this.setupSidebar();
            this.setupTheme();
            this.setupProfile();
            TruckEvents.init(this);
            await this.loadRouteData();
            if (this.gpsEnabled) {
                this.startGPSTracking();
            }
            console.log('Truck Dashboard initialized');
        } catch (error) {
            console.error('Dashboard initialization error:', error);
            // REMOVED: this.redirectToLogin()
        }
    }

    /**
     * Check authentication
     */
    checkAuth() {
        const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');

        if (!user) {
            // No login found — use demo data instead of redirecting
            const demoUser = {
                id: 1,
                name: 'Juan Dela Cruz',
                role: 'truck_driver',
                truckId: 'T001',
                licenseNumber: 'DL-12345'
            };
            localStorage.setItem('currentUser', JSON.stringify(demoUser));
            this.driver = demoUser;
            return;
        }

        try {
            this.driver = JSON.parse(user);
        } catch (error) {
            console.error('Error parsing user data:', error);
            this.driver = {
                id: 1,
                name: 'Juan Dela Cruz',
                role: 'truck_driver',
                truckId: 'T001',
                licenseNumber: 'DL-12345'
            };
        }
    }

    /**
     * Load driver data
     */
    async loadDriverData() {
        try {
            const response = await fetch('/api/driver/profile', {
                headers: {
                    'Authorization': `Bearer ${this.getAuthToken()}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.driver = { ...this.driver, ...data };
            }
        } catch (error) {
            console.log('Using cached driver data');
        }

        // Use demo data if needed
        if (!this.driver || !this.driver.name) {
            this.driver = {
                id: 1,
                name: 'Juan Dela Cruz',
                role: 'truck_driver',
                truckId: 'T001',
                licenseNumber: 'DL-12345'
            };
        }
    }

    /**
     * Load truck data
     */
    async loadTruckData() {
        try {
            const response = await fetch(`/api/trucks/${this.driver.truckId}`, {
                headers: {
                    'Authorization': `Bearer ${this.getAuthToken()}`
                }
            });

            if (response.ok) {
                this.truck = await response.json();
            } else {
                throw new Error('Failed to load truck data');
            }
        } catch (error) {
            // Demo truck data
            this.truck = {
                id: this.driver.truckId || 'T001',
                licensePlate: 'ABC-1234',
                capacity: 0,
                maxCapacity: 100,
                status: 'idle'
            };
        }

        this.updateTruckStatus();
    }

    /**
     * Setup sidebar navigation
     */
    setupSidebar() {
        const navItems = document.querySelectorAll('.nav-item');

        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.dataset.page;

                if (page) {
                    this.navigateToPage(page);
                }
            });
        });
    }

    /**
     * Navigate to page
     */
    navigateToPage(pageName) {
        // Update active nav item
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.page === pageName) {
                item.classList.add('active');
            }
        });

        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        // Show selected page
        const selectedPage = document.getElementById(`${pageName}-page`);
        if (selectedPage) {
            selectedPage.classList.add('active');
        }

        // Update page header
        this.updatePageHeader(pageName);

        this.currentPage = pageName;
        this.loadPageData(pageName);
    }

    /**
     * Update page header
     */
    updatePageHeader(pageName) {
        const titles = {
            'route': {
                title: 'My Route',
                subtitle: "Today's collection route"
            },
            'collections': {
                title: 'Collections',
                subtitle: 'Manage collection points'
            },
            'history': {
                title: 'History',
                subtitle: 'View past collections'
            },
            'reports': {
                title: 'Reports',
                subtitle: 'Submit issues and reports'
            },
            'settings': {
                title: 'Settings',
                subtitle: 'Manage your preferences'
            }
        };

        const pageTitle = document.getElementById('page-title');
        const pageSubtitle = document.getElementById('page-subtitle');

        if (pageTitle && titles[pageName]) {
            pageTitle.textContent = titles[pageName].title;
        }

        if (pageSubtitle && titles[pageName]) {
            pageSubtitle.textContent = titles[pageName].subtitle;
        }
    }

    /**
     * Load page data
     */
    async loadPageData(pageName) {
        switch (pageName) {
            case 'route':
                this.loadRouteData();
                break;
            case 'collections':
                this.loadCollectionsData();
                break;
            case 'history':
                this.loadHistoryData();
                break;
            case 'reports':
                this.loadReportsData();
                break;
            case 'settings':
                this.loadSettingsData();
                break;
        }
    }

    /**
     * Setup profile
     */
    setupProfile() {
        const driverName = document.getElementById('driver-name');
        const driverInitial = document.getElementById('driver-initial');
        const truckId = document.getElementById('truck-id');

        if (driverName && this.driver) {
            driverName.textContent = this.driver.name || 'Driver';
        }

        if (driverInitial && this.driver) {
            const initial = this.driver.name ? this.driver.name.charAt(0).toUpperCase() : 'D';
            driverInitial.textContent = initial;
        }

        if (truckId && this.truck) {
            truckId.textContent = this.truck.id;
        }
    }

    /**
     * Setup theme
     */
    setupTheme() {
        const themeToggle = document.getElementById('theme-toggle');

        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                this.toggleDarkMode();
            });
        }

        // Load saved theme
        const savedTheme = localStorage.getItem('truck_theme');
        if (savedTheme === 'dark') {
            this.enableDarkMode();
        }
    }

    /**
     * Toggle dark mode
     */
    toggleDarkMode() {
        if (this.darkMode) {
            this.disableDarkMode();
        } else {
            this.enableDarkMode();
        }
    }

    /**
     * Enable dark mode
     */
    enableDarkMode() {
        document.body.classList.add('dark-mode');
        this.darkMode = true;
        localStorage.setItem('truck_theme', 'dark');

        const themeIcon = document.querySelector('.theme-icon');
        if (themeIcon) {
            themeIcon.textContent = '☀️';
        }
    }

    /**
     * Disable dark mode
     */
    disableDarkMode() {
        document.body.classList.remove('dark-mode');
        this.darkMode = false;
        localStorage.setItem('truck_theme', 'light');

        const themeIcon = document.querySelector('.theme-icon');
        if (themeIcon) {
            themeIcon.textContent = '🌙';
        }
    }


    /**
     * Setup settings listeners
     */
    setupSettingsListeners() {
        const enableGPS = document.getElementById('enable-gps');
        if (enableGPS) {
            enableGPS.addEventListener('change', (e) => {
                this.gpsEnabled = e.target.checked;
                if (this.gpsEnabled) {
                    this.startGPSTracking();
                } else {
                    this.stopGPSTracking();
                }
            });
        }

        const themeSelect = document.getElementById('theme-select');
        if (themeSelect) {
            themeSelect.addEventListener('change', (e) => {
                if (e.target.value === 'dark') {
                    this.enableDarkMode();
                } else {
                    this.disableDarkMode();
                }
            });
        }
    }

    /**
     * Load route data
     */
    async loadRouteData() {
        try {
            const response = await fetch(`/api/routes/driver/${this.driver.id}`, {
                headers: {
                    'Authorization': `Bearer ${this.getAuthToken()}`
                }
            });

            if (response.ok) {
                this.currentRoute = await response.json();
            } else {
                throw new Error('Failed to load route');
            }
        } catch (error) {
            // Demo route data
            this.currentRoute = [
                {
                    id: 1,
                    address: 'Elementary School',
                    lat: 14.5995,
                    lng: 120.9842,
                    status: 'pending',
                    order: 1
                },

            ];
        }

        this.updateRouteStats();
        this.renderNextStop();
    }

    /**
     * Update route statistics
     */
    updateRouteStats() {
        const totalStops = this.currentRoute.length;
        const completed = this.currentRoute.filter(s => s.status === 'completed').length;
        const remaining = totalStops - completed;

        document.getElementById('total-stops').textContent = totalStops;
        document.getElementById('completed-stops').textContent = completed;
        document.getElementById('remaining-stops').textContent = remaining;
        document.getElementById('distance-left').textContent = `${(remaining * 1.5).toFixed(1)} km`;

        // Update pending count badge
        const pendingCount = document.getElementById('pending-count');
        if (pendingCount) {
            pendingCount.textContent = remaining;
            pendingCount.style.display = remaining > 0 ? 'block' : 'none';
        }
    }

    /**
     * Render next stop
     */
    renderNextStop() {
        const nextStopDetails = document.getElementById('next-stop-details');
        if (!nextStopDetails) return;

        const nextStop = this.currentRoute.find(s => s.status === 'pending');

        if (!nextStop) {
            nextStopDetails.innerHTML = '<p class="no-stops">No upcoming stops</p>';
            return;
        }

        nextStopDetails.innerHTML = `
            <div class="stop-info">
                <div class="stop-address">${nextStop.address}</div>
                <div class="stop-details-row">
                    <span>Stop ${nextStop.order} of ${this.currentRoute.length}</span>
                    <span>Est. Time: 10 mins</span>
                </div>
                <div class="stop-details-row">
                    <span>Distance: 1.2 km</span>
                    <span>Status: Pending</span>
                </div>
            </div>
        `;
    }

    /**
     * Start route
     */
    startRoute() {
        if (this.routeActive) {
            this.showToast('Route already active', 'warning');
            return;
        }

        this.routeActive = true;
        this.shiftStartTime = new Date();

        // Update buttons
        document.getElementById('start-route-btn').disabled = true;
        document.getElementById('pause-route-btn').disabled = false;
        document.getElementById('end-route-btn').disabled = false;

        // Start shift timer
        this.startShiftTimer();

        // Update truck status
        this.truck.status = 'active';
        this.updateTruckStatus();

        this.showToast('Route started successfully', 'success');
    }

    /**
     * Pause route
     */
    pauseRoute() {
        this.routeActive = false;
        this.truck.status = 'idle';
        this.updateTruckStatus();
        this.showToast('Route paused', 'info');
    }

    /**
     * End route
     */
    endRoute() {
        if (confirm('Are you sure you want to end your route? This will mark your shift as complete.')) {
            this.routeActive = false;
            this.stopShiftTimer();

            // Reset buttons
            document.getElementById('start-route-btn').disabled = false;
            document.getElementById('pause-route-btn').disabled = true;
            document.getElementById('end-route-btn').disabled = true;

            this.truck.status = 'offline';
            this.updateTruckStatus();

            this.showToast('Route ended. Great work today!', 'success');
        }
    }

    /**
     * Start shift timer
     */
    startShiftTimer() {
        this.shiftTimer = setInterval(() => {
            const now = new Date();
            const diff = now - this.shiftStartTime;

            const hours = Math.floor(diff / 3600000);
            const minutes = Math.floor((diff % 3600000) / 60000);
            const seconds = Math.floor((diff % 60000) / 1000);

            const timerText = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

            const timerElement = document.getElementById('shift-timer');
            if (timerElement) {
                timerElement.textContent = timerText;
            }
        }, 1000);
    }

    /**
     * Stop shift timer
     */
    stopShiftTimer() {
        if (this.shiftTimer) {
            clearInterval(this.shiftTimer);
            this.shiftTimer = null;
        }
    }

    /**
     * Update truck status
     */
    updateTruckStatus() {
        const statusBadge = document.getElementById('truck-status');
        if (statusBadge) {
            statusBadge.textContent = this.truck.status.charAt(0).toUpperCase() + this.truck.status.slice(1);
            statusBadge.className = `status-badge ${this.truck.status}`;
        }

        // Update capacity
        this.updateCapacity();
    }

    /**
     * Update capacity
     */
    updateCapacity() {
        const capacity = this.truck.capacity || 0;
        const capacityFill = document.getElementById('capacity-fill');
        const capacityText = document.getElementById('capacity-text');

        if (capacityFill) {
            capacityFill.style.width = `${capacity}%`;
        }

        if (capacityText) {
            capacityText.textContent = `${capacity}%`;
        }
    }

    /**
     * Start GPS tracking
     */
    startGPSTracking() {
        if (!navigator.geolocation) {
            this.showToast('GPS not supported on this device', 'error');
            return;
        }

        this.watchId = navigator.geolocation.watchPosition(
            (position) => {
                this.currentLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };

                // Send location to server
                this.updateLocationOnServer();
            },
            (error) => {
                console.error('GPS error:', error);
            },
            {
                enableHighAccuracy: true,
                maximumAge: 10000,
                timeout: 5000
            }
        );
    }

    /**
     * Stop GPS tracking
     */
    stopGPSTracking() {
        if (this.watchId) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }
    }

    /**
     * Update location on server
     */
    async updateLocationOnServer() {
        try {
            await fetch('/api/trucks/location', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getAuthToken()}`
                },
                body: JSON.stringify({
                    truckId: this.truck.id,
                    location: this.currentLocation,
                    status: this.truck.status,
                    capacity: this.truck.capacity
                })
            });
        } catch (error) {
            console.error('Failed to update location:', error);
        }
    }

    /**
     * Load collections data
     */
    loadCollectionsData() {
        this.renderCollections('all');
    }

    /**
     * Render collections
     */
    renderCollections(filter) {
        const collectionsList = document.getElementById('collections-list');
        if (!collectionsList) return;

        let filteredRoute = this.currentRoute;

        if (filter !== 'all') {
            filteredRoute = this.currentRoute.filter(s => s.status === filter);
        }

        if (filteredRoute.length === 0) {
            collectionsList.innerHTML = '<p class="no-stops">No collections found</p>';
            return;
        }

        const collectionsHTML = filteredRoute.map(stop => `
            <div class="collection-item">
                <div class="collection-info">
                    <div class="collection-address">${stop.address}</div>
                    <div class="collection-details">Stop ${stop.order} • Status: ${stop.status}</div>
                </div>
                <div class="collection-actions">
                    ${stop.status === 'pending' ? `
                        <button class="btn-complete" onclick="wasteTruckDashboard.markComplete(${stop.id})">
                            Complete
                        </button>
                        <button class="btn-skip" onclick="wasteTruckDashboard.markSkipped(${stop.id})">
                            Skip
                        </button>
                    ` : ''}
                </div>
            </div>
        `).join('');

        collectionsList.innerHTML = collectionsHTML;
    }

    /**
     * Filter collections
     */
    filterCollections(filter) {
        this.renderCollections(filter);
    }

    /**
     * Mark collection as complete
     */
    markComplete(stopId) {
        const stop = this.currentRoute.find(s => s.id === stopId);
        if (stop) {
            stop.status = 'completed';

            // Increase capacity
            this.truck.capacity = Math.min(100, this.truck.capacity + 10);
            this.updateCapacity();

            this.updateRouteStats();
            this.renderNextStop();
            this.loadCollectionsData();

            this.showToast('Collection marked as complete', 'success');
        }
    }

    /**
     * Mark collection as skipped
     */
    markSkipped(stopId) {
        const stop = this.currentRoute.find(s => s.id === stopId);
        if (stop) {
            stop.status = 'skipped';

            this.updateRouteStats();
            this.renderNextStop();
            this.loadCollectionsData();

            this.showToast('Collection skipped', 'warning');
        }
    }

    /**
     * Navigate to next stop
     */
    navigateToNextStop() {
        const nextStop = this.currentRoute.find(s => s.status === 'pending');

        if (!nextStop) {
            this.showToast('No pending stops', 'info');
            return;
        }

        // Open Google Maps with directions
        const url = `https://www.google.com/maps/dir/?api=1&destination=${nextStop.lat},${nextStop.lng}`;
        window.open(url, '_blank');
    }

    /**
     * Trigger emergency
     */
    triggerEmergency() {
        if (confirm('This will send an emergency alert to dispatch. Continue?')) {
            // Send emergency alert
            this.showToast('Emergency alert sent to dispatch', 'error');

            // In real app, send to server
            fetch('/api/emergency', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getAuthToken()}`
                },
                body: JSON.stringify({
                    driverId: this.driver.id,
                    truckId: this.truck.id,
                    location: this.currentLocation
                })
            }).catch(error => console.error('Emergency alert failed:', error));
        }
    }

    /**
     * Submit report
     */
    async submitReport() {
        const type = document.getElementById('report-type').value;
        const location = document.getElementById('report-location').value;
        const description = document.getElementById('report-description').value;

        if (!type || !location || !description) {
            this.showToast('Please fill all fields', 'warning');
            return;
        }

        const report = {
            type,
            location,
            description,
            driverId: this.driver.id,
            truckId: this.truck.id,
            timestamp: new Date().toISOString()
        };

        try {
            await fetch('/api/reports', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getAuthToken()}`
                },
                body: JSON.stringify(report)
            });

            this.showToast('Report submitted successfully', 'success');
            document.getElementById('report-form').reset();
            this.loadReportsData();
        } catch (error) {
            this.showToast('Failed to submit report', 'error');
        }
    }

    /**
     * Load reports data
     */
    loadReportsData() {
        // Load recent reports
        // Implementation here
    }

    /**
     * Load history data
     */
    loadHistoryData() {
        // Load collection history
        // Implementation here
    }

    /**
     * Load settings data
     */
    loadSettingsData() {
        const truckIdSetting = document.getElementById('truck-id-setting');
        const licensePlate = document.getElementById('license-plate');

        if (truckIdSetting) {
            truckIdSetting.value = this.truck.id;
        }

        if (licensePlate) {
            licensePlate.value = this.truck.licensePlate;
        }
    }

    /**
     * Close modal
     */
    closeModal() {
        const modal = document.getElementById('collection-modal');
        if (modal) {
            modal.classList.remove('show');
        }
    }

    /**
     * Center on location
     */
    centerOnLocation() {
        if (this.currentLocation) {
            this.showToast('Centering on your location', 'info');
            // Center map implementation
        } else {
            this.showToast('Location not available', 'warning');
        }
    }

    /**
     * Refresh route
     */
    async refreshRoute() {
        this.showToast('Refreshing route...', 'info');
        await this.loadRouteData();
        this.showToast('Route refreshed', 'success');
    }

    /**
     * Get auth token
     */
    getAuthToken() {
        return localStorage.getItem('wastewatch_token') || sessionStorage.getItem('wastewatch_token') || '';
    }

    /**
     * Logout
     */
    logout() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('currentUser');
            sessionStorage.removeItem('currentUser');
            localStorage.removeItem('wastewatch_token');
            sessionStorage.removeItem('wastewatch_token');

            this.redirectToLogin();
        }
    }

    /**
     * Redirect to login
     */
    redirectToLogin() {
        window.location.href = 'login.html';
    }

    /**
     * Show toast
     */
    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        if (!toast) return;

        toast.textContent = message;
        toast.className = `toast toast-${type} show`;

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
    window.wasteTruckDashboard = new TruckDriverDashboard();
});