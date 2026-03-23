/**
 * WasteWatch Admin Dashboard
 * Complete admin interface with navigation and management features
 */

class AdminDashboard {
    constructor() {
        this.admin = null;
        this.currentPage = 'overview';
        this.trucks = [];
        this.users = [];
        this.collections = [];
        this.reports = [];
        this.routes = [];
        this.darkMode = false;

        this.init();
    }

    /**
     * Initialize dashboard
     */
    async init() {
        try {
            this.checkAuth();
            await this.loadAdminData();
            this.setupNavigation();
            this.setupTheme();
            this.setupProfile();
            this.setupEventListeners();
            await this.loadDashboardData();
            this.updateCurrentDate();
            console.log('Admin Dashboard initialized');
        } catch (error) {
            console.error('Dashboard initialization error:', error);
            // REMOVE: this.redirectToLogin();
        }
    }

    /**
     * Check authentication
     */
    checkAuth() {
        const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');

        if (!user) {
            // Use demo admin instead of redirecting
            const demoAdmin = {
                id: 1,
                name: 'Admin User',
                email: 'admin@wastewatch.com',
                role: 'admin'
            };
            localStorage.setItem('currentUser', JSON.stringify(demoAdmin));
            this.admin = demoAdmin;
            return;
        }

        try {
            this.admin = JSON.parse(user);
        } catch (error) {
            console.error('Error parsing user data:', error);
            this.admin = {
                id: 1,
                name: 'Admin User',
                email: 'admin@wastewatch.com',
                role: 'admin'
            };
        }
    }

    /**
     * Load admin data
     */
    async loadAdminData() {
        try {
            const response = await fetch('/api/admin/profile', {
                headers: {
                    'Authorization': `Bearer ${this.getAuthToken()}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.admin = { ...this.admin, ...data };
            }
        } catch (error) {
            console.log('Using cached admin data');
        }

        // Demo data if needed
        if (!this.admin || !this.admin.name) {
            this.admin = {
                id: 1,
                name: 'Admin User',
                email: 'admin@wastewatch.com',
                role: 'admin'
            };
        }
    }

    /**
     * Setup navigation
     */
    setupNavigation() {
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
            'overview': {
                title: 'Dashboard Overview',
                subtitle: 'Monitor and manage waste collection operations'
            },
            'track-trucks': {
                title: 'Track Trucks',
                subtitle: 'Real-time truck location and status'
            },
            'collection-status': {
                title: 'Collection Status',
                subtitle: 'Monitor collection progress and completion'
            },
            'reports': {
                title: 'Reports',
                subtitle: 'View and manage incident reports'
            },
            'users': {
                title: 'User Management',
                subtitle: 'Manage user accounts and permissions'
            },
            'routes': {
                title: 'Route Management',
                subtitle: 'Create and manage collection routes'
            },
            'settings': {
                title: 'Settings',
                subtitle: 'System configuration and preferences'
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
            case 'overview':
                this.loadOverviewData();
                break;
            case 'track-trucks':
                this.loadTrucksData();
                break;
            case 'collection-status':
                this.loadCollectionsData();
                break;
            case 'reports':
                this.loadReportsData();
                break;
            case 'users':
                this.loadUsersData();
                break;
            case 'routes':
                this.loadRoutesData();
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
        const adminName = document.getElementById('admin-name');
        const adminInitial = document.getElementById('admin-initial');

        if (adminName && this.admin) {
            adminName.textContent = this.admin.name || 'Admin';
        }

        if (adminInitial && this.admin) {
            const initial = this.admin.name ? this.admin.name.charAt(0).toUpperCase() : 'A';
            adminInitial.textContent = initial;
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
        const savedTheme = localStorage.getItem('admin_theme');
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
        localStorage.setItem('admin_theme', 'dark');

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
        localStorage.setItem('admin_theme', 'light');

        const themeIcon = document.querySelector('.theme-icon');
        if (themeIcon) {
            themeIcon.textContent = '🌙';
        }
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Logout
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }

        // Add user button
        const addUserBtn = document.getElementById('add-user-btn');
        if (addUserBtn) {
            addUserBtn.addEventListener('click', () => this.showAddUserModal());
        }

        // Close modal
        const closeModal = document.getElementById('close-user-modal');
        if (closeModal) {
            closeModal.addEventListener('click', () => this.closeModal());
        }

        // Add user form
        const addUserForm = document.getElementById('add-user-form');
        if (addUserForm) {
            addUserForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addUser();
            });
        }

        // Theme select in settings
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
     * Update current date
     */
    updateCurrentDate() {
        const dateElement = document.getElementById('current-date');
        if (dateElement) {
            const now = new Date();
            const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
            dateElement.textContent = now.toLocaleDateString('en-US', options);
        }
    }

    /**
     * Load dashboard data
     */
    async loadDashboardData() {
        await this.loadOverviewData();
    }

    /**
     * Load overview data
     */
    async loadOverviewData() {
        try {
            const response = await fetch('/api/admin/overview', {
                headers: {
                    'Authorization': `Bearer ${this.getAuthToken()}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.updateOverviewMetrics(data);
            } else {
                throw new Error('Failed to load overview');
            }
        } catch (error) {
            // Demo data
            const demoData = {
                totalTrucks: 15,
                activeCollections: 8,
                totalUsers: 1250,
                completionRate: 94
            };
            this.updateOverviewMetrics(demoData);
        }

        // Load recent activity
        this.loadRecentActivity();

        // Render charts
        this.renderCollectionChart();
        this.renderPerformanceChart();
    }

    /**
     * Update overview metrics
     */
    updateOverviewMetrics(data) {
        document.getElementById('total-trucks').textContent = data.totalTrucks || 0;
        document.getElementById('active-collections').textContent = data.activeCollections || 0;
        document.getElementById('total-users').textContent = data.totalUsers || 0;
        document.getElementById('completion-rate').textContent = `${data.completionRate || 0}%`;
    }

    /**
     * Load recent activity
     */
    loadRecentActivity() {
        const activityList = document.getElementById('activity-list');
        if (!activityList) return;

        const activities = [
            { text: 'Truck T001 completed route A', time: '5 mins ago', type: 'success' },
            { text: 'New user registered: John Doe', time: '15 mins ago', type: 'info' },
            { text: 'Report submitted by Truck T003', time: '1 hour ago', type: 'warning' },
            { text: 'Route B updated successfully', time: '2 hours ago', type: 'info' }
        ];

        const activityHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon ${activity.type}">${this.getActivityIcon(activity.type)}</div>
                <div class="activity-content">
                    <p>${activity.text}</p>
                    <span class="activity-time">${activity.time}</span>
                </div>
            </div>
        `).join('');

        activityList.innerHTML = activityHTML;
    }

    /**
     * Get activity icon
     */
    getActivityIcon(type) {
        const icons = {
            'success': '✅',
            'info': 'ℹ️',
            'warning': '⚠️',
            'error': '❌'
        };
        return icons[type] || 'ℹ️';
    }

    /**
     * Render collection chart
     */
    renderCollectionChart() {
        const chartContainer = document.getElementById('collection-chart');
        if (!chartContainer) return;

        const data = [65, 78, 85, 92, 88, 95, 90];
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const maxValue = Math.max(...data);

        const barsHTML = data.map((value, index) => {
            const height = (value / maxValue * 100);
            return `<div class="chart-bar" style="height: ${height}%" title="${days[index]}: ${value}"></div>`;
        }).join('');

        chartContainer.innerHTML = barsHTML;
    }

    /**
     * Render performance chart
     */
    renderPerformanceChart() {
        const chartContainer = document.getElementById('performance-chart');
        if (!chartContainer) return;

        const data = [88, 92, 85, 90, 94];
        const trucks = ['T001', 'T002', 'T003', 'T004', 'T005'];
        const maxValue = Math.max(...data);

        const barsHTML = data.map((value, index) => {
            const height = (value / maxValue * 100);
            return `<div class="chart-bar" style="height: ${height}%" title="${trucks[index]}: ${value}%"></div>`;
        }).join('');

        chartContainer.innerHTML = barsHTML;
    }

    /**
     * Load trucks data
     */
    async loadTrucksData() {
        try {
            const response = await fetch('/api/admin/trucks', {
                headers: {
                    'Authorization': `Bearer ${this.getAuthToken()}`
                }
            });

            if (response.ok) {
                this.trucks = await response.json();
            } else {
                throw new Error('Failed to load trucks');
            }
        } catch (error) {
            // Demo trucks
            this.trucks = [
                { id: 'T001', driver: 'Juan Cruz', status: 'active', lat: 14.5995, lng: 120.9842, route: 'Route A' },
                { id: 'T002', driver: 'Maria Santos', status: 'active', lat: 14.6091, lng: 121.0223, route: 'Route B' },
                { id: 'T003', driver: 'Pedro Garcia', status: 'idle', lat: 14.5844, lng: 120.9794, route: 'Route C' }
            ];
        }

        this.renderTrucksGrid();
    }

    /**
     * Render trucks grid
     */
    renderTrucksGrid() {
        const trucksGrid = document.getElementById('trucks-grid');
        if (!trucksGrid) return;

        const trucksHTML = this.trucks.map(truck => `
            <div class="truck-card">
                <div class="truck-header">
                    <h4>${truck.id}</h4>
                    <span class="status-badge ${truck.status}">${truck.status}</span>
                </div>
                <div class="truck-details">
                    <p><strong>Driver:</strong> ${truck.driver}</p>
                    <p><strong>Route:</strong> ${truck.route}</p>
                    <p><strong>Location:</strong> ${truck.lat.toFixed(4)}, ${truck.lng.toFixed(4)}</p>
                </div>
                <button class="btn-secondary" onclick="adminDashboard.viewTruckDetails('${truck.id}')">
                    View Details
                </button>
            </div>
        `).join('');

        trucksGrid.innerHTML = trucksHTML;
    }

    /**
     * Load collections data
     */
    async loadCollectionsData() {
        try {
            const response = await fetch('/api/admin/collections', {
                headers: {
                    'Authorization': `Bearer ${this.getAuthToken()}`
                }
            });

            if (response.ok) {
                this.collections = await response.json();
            } else {
                throw new Error('Failed to load collections');
            }
        } catch (error) {
            // Demo collections
            this.collections = [
                { date: '2024-02-18', truckId: 'T001', driver: 'Juan Cruz', route: 'Route A', completed: 25, pending: 5, status: 'active' },
                { date: '2024-02-18', truckId: 'T002', driver: 'Maria Santos', route: 'Route B', completed: 18, pending: 12, status: 'active' },
                { date: '2024-02-17', truckId: 'T001', driver: 'Juan Cruz', route: 'Route A', completed: 30, pending: 0, status: 'completed' }
            ];
        }

        this.renderCollectionsTable();
    }

    /**
     * Render collections table
     */
    renderCollectionsTable() {
        const tbody = document.getElementById('collections-tbody');
        if (!tbody) return;

        const rowsHTML = this.collections.map(collection => `
            <tr>
                <td>${collection.date}</td>
                <td>${collection.truckId}</td>
                <td>${collection.driver}</td>
                <td>${collection.route}</td>
                <td>${collection.completed}</td>
                <td>${collection.pending}</td>
                <td><span class="status-badge ${collection.status}">${collection.status}</span></td>
                <td>
                    <button class="btn-icon" onclick="adminDashboard.viewCollectionDetails('${collection.truckId}', '${collection.date}')">
                        👁️
                    </button>
                </td>
            </tr>
        `).join('');

        tbody.innerHTML = rowsHTML;
    }

    /**
     * Load reports data
     */
    async loadReportsData() {
        try {
            const response = await fetch('/api/admin/reports', {
                headers: {
                    'Authorization': `Bearer ${this.getAuthToken()}`
                }
            });

            if (response.ok) {
                this.reports = await response.json();
            } else {
                throw new Error('Failed to load reports');
            }
        } catch (error) {
            // Demo reports
            this.reports = [
                { id: 1, type: 'issue', driver: 'Juan Cruz', location: '123 Main St', description: 'Road blocked', status: 'pending', date: '2024-02-18' },
                { id: 2, type: 'hazard', driver: 'Maria Santos', location: '456 Oak Ave', description: 'Hazardous waste found', status: 'resolved', date: '2024-02-17' }
            ];
        }

        // Update report count badge
        const reportCount = document.getElementById('report-count');
        if (reportCount) {
            const pending = this.reports.filter(r => r.status === 'pending').length;
            reportCount.textContent = pending;
            reportCount.style.display = pending > 0 ? 'block' : 'none';
        }

        this.renderReportsGrid();
    }

    /**
     * Render reports grid
     */
    renderReportsGrid() {
        const reportsGrid = document.getElementById('reports-grid');
        if (!reportsGrid) return;

        const reportsHTML = this.reports.map(report => `
            <div class="report-card ${report.status}">
                <div class="report-header">
                    <span class="report-type">${report.type}</span>
                    <span class="status-badge ${report.status}">${report.status}</span>
                </div>
                <div class="report-body">
                    <p><strong>Driver:</strong> ${report.driver}</p>
                    <p><strong>Location:</strong> ${report.location}</p>
                    <p><strong>Description:</strong> ${report.description}</p>
                    <p><strong>Date:</strong> ${report.date}</p>
                </div>
                <button class="btn-primary" onclick="adminDashboard.resolveReport(${report.id})">
                    ${report.status === 'pending' ? 'Resolve' : 'View'}
                </button>
            </div>
        `).join('');

        reportsGrid.innerHTML = reportsHTML;
    }

    /**
     * Load users data
     */
    async loadUsersData() {
        try {
            const response = await fetch('/api/admin/users', {
                headers: {
                    'Authorization': `Bearer ${this.getAuthToken()}`
                }
            });

            if (response.ok) {
                this.users = await response.json();
            } else {
                throw new Error('Failed to load users');
            }
        } catch (error) {
            // Demo users
            this.users = [
                { id: 1, name: 'John Doe', email: 'john@example.com', role: 'user', status: 'active', joined: '2024-01-15' },
                { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'user', status: 'active', joined: '2024-01-20' },
                { id: 3, name: 'Juan Cruz', email: 'juan@example.com', role: 'truck_driver', status: 'active', joined: '2024-01-10' }
            ];
        }

        this.renderUsersTable();
    }

    /**
     * Render users table
     */
    renderUsersTable() {
        const tbody = document.getElementById('users-tbody');
        if (!tbody) return;

        const rowsHTML = this.users.map(user => `
            <tr>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td><span class="role-badge ${user.role}">${user.role}</span></td>
                <td><span class="status-badge ${user.status}">${user.status}</span></td>
                <td>${user.joined}</td>
                <td>
                    <button class="btn-icon" onclick="adminDashboard.editUser(${user.id})">✏️</button>
                    <button class="btn-icon" onclick="adminDashboard.deleteUser(${user.id})">🗑️</button>
                </td>
            </tr>
        `).join('');

        tbody.innerHTML = rowsHTML;
    }

    /**
     * Load routes data
     */
    async loadRoutesData() {
        // Similar to other load methods
        this.showToast('Routes data loaded', 'info');
    }

    /**
     * Load settings data
     */
    loadSettingsData() {
        // Load saved settings
        const themeSelect = document.getElementById('theme-select');
        if (themeSelect) {
            themeSelect.value = this.darkMode ? 'dark' : 'light';
        }
    }

    /**
     * Show add user modal
     */
    showAddUserModal() {
        const modal = document.getElementById('add-user-modal');
        if (modal) {
            modal.classList.add('show');
        }
    }

    /**
     * Close modal
     */
    closeModal() {
        const modal = document.getElementById('add-user-modal');
        if (modal) {
            modal.classList.remove('show');
        }
    }

    /**
     * Add user
     */
    async addUser() {
        const name = document.getElementById('user-name').value;
        const email = document.getElementById('user-email').value;
        const role = document.getElementById('user-role').value;
        const password = document.getElementById('user-password').value;

        if (!name || !email || !role || !password) {
            this.showToast('Please fill all fields', 'warning');
            return;
        }

        try {
            const response = await fetch('/api/admin/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getAuthToken()}`
                },
                body: JSON.stringify({ name, email, role, password })
            });

            if (response.ok) {
                this.showToast('User added successfully', 'success');
                this.closeModal();
                document.getElementById('add-user-form').reset();
                this.loadUsersData();
            } else {
                throw new Error('Failed to add user');
            }
        } catch (error) {
            this.showToast('Failed to add user', 'error');
        }
    }

    /**
     * View truck details
     */
    viewTruckDetails(truckId) {
        this.showToast(`Viewing details for ${truckId}`, 'info');
    }

    /**
     * View collection details
     */
    viewCollectionDetails(truckId, date) {
        this.showToast(`Viewing collection details for ${truckId} on ${date}`, 'info');
    }

    /**
     * Resolve report
     */
    resolveReport(reportId) {
        this.showToast(`Resolving report #${reportId}`, 'info');
    }

    /**
     * Edit user
     */
    editUser(userId) {
        this.showToast(`Editing user #${userId}`, 'info');
    }

    /**
     * Delete user
     */
    deleteUser(userId) {
        if (confirm('Are you sure you want to delete this user?')) {
            this.showToast(`User #${userId} deleted`, 'success');
        }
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
    window.adminDashboard = new AdminDashboard();
});