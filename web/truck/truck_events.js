/**
 * WasteWatch - Truck Driver Dashboard
 * Event Listeners Module
 * 
 * Depends on: truck.js (TruckDriverDashboard must be initialized first)
 * Usage: Include AFTER truck.js in your HTML
 * <script src="truck.js"></script>
 * <script src="truck-events.js"></script>
 */

const TruckEvents = {

    /**
     * Initialize all event listeners
     * Call this after TruckDriverDashboard is ready
     */
    init(dashboard) {
        this.dashboard = dashboard;
        this.setupLogout();
        this.setupRouteControls();
        this.setupMapControls();
        this.setupNavigateButton();
        this.setupEmergencyButton();
        this.setupFilterTabs();
        this.setupReportForm();
        this.setupModal();
        this.setupSettings();

        console.log('TruckEvents: All listeners attached');
    },

    /**
     * Logout button
     */
    setupLogout() {
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.dashboard.logout());
        }
    },

    /**
     * Route control buttons (Start / Pause / End)
     */
    setupRouteControls() {
        const startRouteBtn = document.getElementById('start-route-btn');
        const pauseRouteBtn = document.getElementById('pause-route-btn');
        const endRouteBtn   = document.getElementById('end-route-btn');

        if (startRouteBtn) {
            startRouteBtn.addEventListener('click', () => this.dashboard.startRoute());
        }

        if (pauseRouteBtn) {
            pauseRouteBtn.addEventListener('click', () => this.dashboard.pauseRoute());
        }

        if (endRouteBtn) {
            endRouteBtn.addEventListener('click', () => this.dashboard.endRoute());
        }
    },

    /**
     * Map control buttons (Center / Refresh)
     */
    setupMapControls() {
        const centerLocation = document.getElementById('center-location');
        const refreshRoute   = document.getElementById('refresh-route');

        if (centerLocation) {
            centerLocation.addEventListener('click', () => this.dashboard.centerOnLocation());
        }

        if (refreshRoute) {
            refreshRoute.addEventListener('click', () => this.dashboard.refreshRoute());
        }
    },

    /**
     * Navigate to next stop button
     */
    setupNavigateButton() {
        const navigateBtn = document.getElementById('navigate-btn');
        if (navigateBtn) {
            navigateBtn.addEventListener('click', () => this.dashboard.navigateToNextStop());
        }
    },

    /**
     * Emergency / SOS button
     */
    setupEmergencyButton() {
        const emergencyBtn = document.getElementById('emergency-btn');
        if (emergencyBtn) {
            emergencyBtn.addEventListener('click', () => this.dashboard.triggerEmergency());
        }
    },

    /**
     * Collection filter tabs (All / Pending / Completed / Skipped)
     */
    setupFilterTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.dashboard.filterCollections(btn.dataset.filter);
            });
        });
    },

    /**
     * Report form submission
     */
    setupReportForm() {
        const reportForm = document.getElementById('report-form');
        if (reportForm) {
            reportForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.dashboard.submitReport();
            });
        }
    },

    /**
     * Collection modal close button
     */
    setupModal() {
        const closeModal = document.getElementById('close-modal');
        if (closeModal) {
            closeModal.addEventListener('click', () => this.dashboard.closeModal());
        }

        // Close modal when clicking outside
        const modal = document.getElementById('collection-modal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.dashboard.closeModal();
                }
            });
        }
    },

    /**
     * Settings page listeners (GPS toggle / Theme select)
     */
    setupSettings() {
        const enableGPS = document.getElementById('enable-gps');
        if (enableGPS) {
            enableGPS.addEventListener('change', (e) => {
                this.dashboard.gpsEnabled = e.target.checked;
                if (this.dashboard.gpsEnabled) {
                    this.dashboard.startGPSTracking();
                } else {
                    this.dashboard.stopGPSTracking();
                }
            });
        }

        const themeSelect = document.getElementById('theme-select');
        if (themeSelect) {
            themeSelect.addEventListener('change', (e) => {
                if (e.target.value === 'dark') {
                    this.dashboard.enableDarkMode();
                } else {
                    this.dashboard.disableDarkMode();
                }
            });
        }
    }
};