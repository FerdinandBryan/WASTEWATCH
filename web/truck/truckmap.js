/**
 * WasteWatch - Real-Time Garbage Truck Tracking
 * Live tracking system for waste collection vehicles
 */

class WasteTrackingSystem {
    constructor(options = {}) {
        this.mapElement = document.getElementById('route-map') || 
                      document.getElementById('map');;
        this.map = null;
        this.trucks = new Map();
        this.routes = new Map();
        this.updateInterval = options.updateInterval || 5000;
        this.isTracking = false;

        // Configuration
        this.config = {
            googleMapsApiKey: options.apiKey || '', // Leave empty to use OpenStreetMap fallback
            defaultCenter: options.defaultCenter || { lat: 14.5995, lng: 120.9842 },
            defaultZoom: options.defaultZoom || 13,
            useOpenStreetMap: !options.apiKey, // Auto-fallback if no API key
            ...options
        };

        this.init();
    }

    /**
     * Initialize the tracking system
     */
    async init() {
        try {
            // Show loading state
            this.showLoading();

            // Initialize map (Google Maps or OpenStreetMap fallback)
            if (this.config.useOpenStreetMap || !this.config.googleMapsApiKey) {
                await this.initOpenStreetMap();
            } else {
                await this.initGoogleMaps();
            }

            // Setup UI
            this.setupEventListeners();

            // Start tracking
            this.startTracking();

            // Hide loading
            this.hideLoading();

            console.log('WasteWatch tracking initialized');
        } catch (error) {
            console.error('Initialization error:', error);
            this.showError('Failed to initialize map. Using fallback mode.');
            await this.initOpenStreetMap(); // Fallback to OpenStreetMap
            this.hideLoading();
        }
    }

    /**
     * Initialize Google Maps
     */
    async initGoogleMaps() {
        return new Promise((resolve, reject) => {
            if (window.google && window.google.maps) {
                this.createGoogleMap();
                resolve();
                return;
            }

            if (!this.config.googleMapsApiKey) {
                reject(new Error('No Google Maps API key provided'));
                return;
            }

            const script = document.createElement('script');
            script.src = `https://maps.googleapis.com/maps/api/js?key=${this.config.googleMapsApiKey}&libraries=geometry`;
            script.async = true;
            script.defer = true;

            script.onload = () => {
                this.createGoogleMap();
                resolve();
            };

            script.onerror = () => {
                reject(new Error('Failed to load Google Maps'));
            };

            document.head.appendChild(script);
        });
    }

    /**
     * Create Google Map instance
     */
    createGoogleMap() {
        this.mapType = 'google';
        this.map = new google.maps.Map(this.mapElement, {
            center: this.config.defaultCenter,
            zoom: this.config.defaultZoom,
            mapTypeControl: true,
            streetViewControl: false,
            fullscreenControl: true,
            styles: [
                {
                    featureType: "poi",
                    elementType: "labels",
                    stylers: [{ visibility: "off" }]
                }
            ]
        });

        // Add traffic layer
        const trafficLayer = new google.maps.TrafficLayer();
        trafficLayer.setMap(this.map);
    }

    /**
     * Initialize OpenStreetMap (Leaflet) as fallback
     */
    async initOpenStreetMap() {
        return new Promise((resolve, reject) => {
            // Load Leaflet CSS
            if (!document.getElementById('leaflet-css')) {
                const css = document.createElement('link');
                css.id = 'leaflet-css';
                css.rel = 'stylesheet';
                css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
                document.head.appendChild(css);
            }

            // Load Leaflet JS
            if (window.L) {
                this.createLeafletMap();
                resolve();
                return;
            }

            const script = document.createElement('script');
            script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
            script.async = true;

            script.onload = () => {
                this.createLeafletMap();
                resolve();
            };

            script.onerror = () => reject(new Error('Failed to load Leaflet'));

            document.head.appendChild(script);
        });
    }

    /**
     * Create Leaflet (OpenStreetMap) instance
     */
    createLeafletMap() {
        this.mapType = 'leaflet';
        this.map = L.map(this.mapElement).setView(
            [this.config.defaultCenter.lat, this.config.defaultCenter.lng],
            this.config.defaultZoom
        );

        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(this.map);

        // Fix map size
        setTimeout(() => this.map.invalidateSize(), 100);
    }

    /**
     * Add truck marker to map
     */
    addTruckMarker(truck) {
        if (this.mapType === 'google') {
            this.addGoogleTruckMarker(truck);
        } else {
            this.addLeafletTruckMarker(truck);
        }
    }

    /**
     * Add truck marker (Google Maps)
     */
    addGoogleTruckMarker(truck) {
        const icon = this.getTruckIcon(truck.status);

        const marker = new google.maps.Marker({
            position: { lat: truck.lat, lng: truck.lng },
            map: this.map,
            icon: icon,
            title: `Truck ${truck.id}`,
            animation: google.maps.Animation.DROP
        });

        // Info window
        const infoWindow = new google.maps.InfoWindow({
            content: this.getTruckInfoContent(truck)
        });

        marker.addListener('click', () => {
            infoWindow.open(this.map, marker);
        });

        this.trucks.set(truck.id, { marker, data: truck, infoWindow });
    }

    /**
     * Add truck marker (Leaflet)
     */
    addLeafletTruckMarker(truck) {
        const icon = L.divIcon({
            html: this.getTruckIconSVG(truck.status),
            className: 'truck-marker',
            iconSize: [40, 40],
            iconAnchor: [20, 40]
        });

        const marker = L.marker([truck.lat, truck.lng], { icon })
            .addTo(this.map)
            .bindPopup(this.getTruckInfoContent(truck));

        this.trucks.set(truck.id, { marker, data: truck });
    }

    /**
     * Get truck icon for Google Maps
     */
    getTruckIcon(status) {
        const colors = {
            active: '#10B981',
            idle: '#F59E0B',
            offline: '#6B7280'
        };

        const color = colors[status] || colors.active;

        return {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                <svg width="40" height="40" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="20" cy="20" r="18" fill="${color}" stroke="#fff" stroke-width="3"/>
                    <path d="M12 16h8v4h-8z M20 16h4v6h-4z M12 20h2v4h-2z M18 20h2v4h-2z M22 22h2v2h-2z" fill="#fff"/>
                </svg>
            `),
            scaledSize: new google.maps.Size(40, 40),
            anchor: new google.maps.Point(20, 40)
        };
    }

    /**
     * Get truck icon SVG for Leaflet
     */
    getTruckIconSVG(status) {
        const colors = {
            active: '#10B981',
            idle: '#F59E0B',
            offline: '#6B7280'
        };

        const color = colors[status] || colors.active;

        return `
            <svg width="40" height="40" xmlns="http://www.w3.org/2000/svg">
                <circle cx="20" cy="20" r="18" fill="${color}" stroke="#fff" stroke-width="3"/>
                <path d="M12 16h8v4h-8z M20 16h4v6h-4z M12 20h2v4h-2z M18 20h2v4h-2z M22 22h2v2h-2z" fill="#fff"/>
            </svg>
        `;
    }

    /**
     * Get truck info popup content
     */
    getTruckInfoContent(truck) {
        return `
            <div class="truck-popup">
                <h3>Truck ${truck.id}</h3>
                <div class="popup-details">
                    <p><strong>Status:</strong> <span class="status-${truck.status}">${truck.status.toUpperCase()}</span></p>
                    <p><strong>Driver:</strong> ${truck.driver}</p>
                    <p><strong>Route:</strong> ${truck.route}</p>
                    <p><strong>Capacity:</strong> ${truck.capacity}%</p>
                    <p><strong>Last Update:</strong> ${this.formatTime(truck.lastUpdate)}</p>
                </div>
            </div>
        `;
    }

    /**
     * Update truck position with animation
     */
    updateTruckPosition(truckId, newPosition) {
        const truckData = this.trucks.get(truckId);
        if (!truckData) return;

        if (this.mapType === 'google') {
            this.animateGoogleMarker(truckData.marker, newPosition);
        } else {
            this.animateLeafletMarker(truckData.marker, newPosition);
        }

        // Update info window content
        truckData.data = { ...truckData.data, ...newPosition };
        if (truckData.infoWindow) {
            truckData.infoWindow.setContent(this.getTruckInfoContent(truckData.data));
        } else {
            truckData.marker.setPopupContent(this.getTruckInfoContent(truckData.data));
        }
    }

    /**
     * Animate Google Maps marker
     */
    animateGoogleMarker(marker, newPosition) {
        const start = marker.getPosition();
        const end = new google.maps.LatLng(newPosition.lat, newPosition.lng);

        let step = 0;
        const steps = 50;
        const deltaLat = (end.lat() - start.lat()) / steps;
        const deltaLng = (end.lng() - start.lng()) / steps;

        const animate = () => {
            if (step < steps) {
                const lat = start.lat() + (deltaLat * step);
                const lng = start.lng() + (deltaLng * step);
                marker.setPosition(new google.maps.LatLng(lat, lng));
                step++;
                requestAnimationFrame(animate);
            }
        };

        animate();
    }

    /**
     * Animate Leaflet marker
     */
    animateLeafletMarker(marker, newPosition) {
        const start = marker.getLatLng();
        const end = L.latLng(newPosition.lat, newPosition.lng);

        let step = 0;
        const steps = 50;
        const deltaLat = (end.lat - start.lat) / steps;
        const deltaLng = (end.lng - start.lng) / steps;

        const animate = () => {
            if (step < steps) {
                const lat = start.lat + (deltaLat * step);
                const lng = start.lng + (deltaLng * step);
                marker.setLatLng([lat, lng]);
                step++;
                requestAnimationFrame(animate);
            }
        };

        animate();
    }

    /**
     * Start tracking trucks
     */
    startTracking() {
        if (this.isTracking) return;

        this.isTracking = true;

        // Initial load
        this.fetchTruckData();

        // Set up polling
        this.trackingInterval = setInterval(() => {
            this.fetchTruckData();
        }, this.updateInterval);
    }

    /**
     * Stop tracking
     */
    stopTracking() {
        this.isTracking = false;
        if (this.trackingInterval) {
            clearInterval(this.trackingInterval);
        }
    }

    /**
     * Fetch truck data from API
     */
    async fetchTruckData() {
        try {
            const response = await fetch('/api/trucks/locations', {
                headers: {
                    'Authorization': `Bearer ${this.getAuthToken()}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch truck data');
            }

            const trucks = await response.json();
            this.updateTrucks(trucks);

        } catch (error) {
            console.error('Fetch error:', error);
            // Use demo data for testing
            this.updateTrucks(this.getDemoTrucks());
        }
    }

    /**
     * Update all trucks
     */
    updateTrucks(trucksData) {
        trucksData.forEach(truck => {
            if (this.trucks.has(truck.id)) {
                this.updateTruckPosition(truck.id, truck);
            } else {
                this.addTruckMarker(truck);
            }
        });

        // Update stats panel
        this.updateStatsPanel(trucksData);
    }

    /**
     * Update statistics panel
     */
    updateStatsPanel(trucks) {
        const active = trucks.filter(t => t.status === 'active').length;
        const idle = trucks.filter(t => t.status === 'idle').length;
        const offline = trucks.filter(t => t.status === 'offline').length;

        const statsHTML = `
            <div class="stat-item">
                <div class="stat-value">${trucks.length}</div>
                <div class="stat-label">Total Trucks</div>
            </div>
            <div class="stat-item">
                <div class="stat-value active">${active}</div>
                <div class="stat-label">Active</div>
            </div>
            <div class="stat-item">
                <div class="stat-value idle">${idle}</div>
                <div class="stat-label">Idle</div>
            </div>
            <div class="stat-item">
                <div class="stat-value offline">${offline}</div>
                <div class="stat-label">Offline</div>
            </div>
        `;

        const statsContainer = document.querySelector('.tracking-stats');
        if (statsContainer) {
            statsContainer.innerHTML = statsHTML;
        }
    }

    /**
     * Get demo truck data
     */
    getDemoTrucks() {
        if (!this.demoTrucks) {
            this.demoTrucks = [
                {
                    id: 'T001',
                    lat: 14.5995,
                    lng: 120.9842,
                    status: 'active',
                    driver: 'Juan Cruz',
                    route: 'Route A',
                    capacity: 65,
                    lastUpdate: new Date()
                },
                {
                    id: 'T002',
                    lat: 14.6091,
                    lng: 121.0223,
                    status: 'active',
                    driver: 'Maria Santos',
                    route: 'Route B',
                    capacity: 42,
                    lastUpdate: new Date()
                },
                {
                    id: 'T003',
                    lat: 14.5844,
                    lng: 120.9794,
                    status: 'idle',
                    driver: 'Pedro Garcia',
                    route: 'Route C',
                    capacity: 89,
                    lastUpdate: new Date()
                }
            ];
        }

        // Simulate movement
        this.demoTrucks.forEach(truck => {
            if (truck.status === 'active') {
                truck.lat += (Math.random() - 0.5) * 0.002;
                truck.lng += (Math.random() - 0.5) * 0.002;
                truck.capacity = Math.min(100, truck.capacity + Math.random() * 2);
                truck.lastUpdate = new Date();
            }
        });

        return this.demoTrucks;
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Refresh button
        const refreshBtn = document.querySelector('.refresh-btn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                refreshBtn.classList.add('spinning');
                this.fetchTruckData();
                setTimeout(() => refreshBtn.classList.remove('spinning'), 1000);
            });
        }

        // Center map button
        const centerBtn = document.querySelector('.center-map-btn');
        if (centerBtn) {
            centerBtn.addEventListener('click', () => this.centerMap());
        }
    }

    /**
     * Center map to show all trucks
     */
    centerMap() {
        if (this.trucks.size === 0) return;

        if (this.mapType === 'google') {
            const bounds = new google.maps.LatLngBounds();
            this.trucks.forEach(({ marker }) => {
                bounds.extend(marker.getPosition());
            });
            this.map.fitBounds(bounds);
        } else {
            const group = L.featureGroup(
                Array.from(this.trucks.values()).map(t => t.marker)
            );
            this.map.fitBounds(group.getBounds().pad(0.1));
        }
    }

    /**
     * Show loading state
     */
    showLoading() {
        if (this.mapElement) {
            this.mapElement.innerHTML = `
                <div class="map-loading">
                    <div class="spinner"></div>
                    <p>Loading map...</p>
                </div>
            `;
        }
    }

    /**
     * Hide loading state
     */
    hideLoading() {
        const loading = document.querySelector('.map-loading');
        if (loading) {
            loading.remove();
        }
    }

    /**
     * Show error message
     */
    showError(message) {
        console.error(message);
        // Error is handled by fallback system
    }

    /**
     * Format time
     */
    formatTime(date) {
        if (!date) return 'N/A';
        const d = new Date(date);
        const now = new Date();
        const diff = Math.floor((now - d) / 1000);

        if (diff < 10) return 'Just now';
        if (diff < 60) return `${diff}s ago`;
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        return d.toLocaleTimeString();
    }

    /**
     * Get auth token
     */
    getAuthToken() {
        return localStorage.getItem('wastewatch_token') || '';
    }

    /**
     * Cleanup
     */
    destroy() {
        this.stopTracking();
        this.trucks.clear();
        this.routes.clear();
    }
}


// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Initialize on either dashboard
    if (document.getElementById('route-map') || document.getElementById('map')) {
        window.wasteTracker = new WasteTrackingSystem({
            apiKey: '',
            updateInterval: 5000,
            defaultCenter: { lat: 14.9167, lng: 121.0500 }, // Poblacion, Norzagaray, Bulacan
            defaultZoom: 15
        });
    }
});