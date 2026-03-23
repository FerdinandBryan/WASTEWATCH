/**
 * User Dashboard - Main JavaScript
 * Handles dashboard initialization, data loading, and user interactions
 */

class UserDashboard {
    constructor() {
        this.currentUser = null;
        this.stats = {};
        this.notifications = [];
        this.activities = [];
        this.init();
    }

    /**
     * Initialize the dashboard
     */
    async init() {
        try {
            await this.loadUserData();
            this.setupEventListeners();
            this.renderDashboard();
            this.startAutoRefresh();
        } catch (error) {
            console.error('Dashboard initialization failed:', error);
            this.showError('Failed to load dashboard');
        }
    }

    /**
     * Load user data from API or local storage
     */
    async loadUserData() {
        try {
            // Simulate API call - replace with actual API endpoint
            const response = await this.fetchUserData();
            this.currentUser = response.user;
            this.stats = response.stats;
            this.notifications = response.notifications || [];
            this.activities = response.activities || [];
        } catch (error) {
            // Fallback to demo data
            this.loadDemoData();
        }
    }

    /**
     * Fetch user data from API
     */
    async fetchUserData() {
        // Replace with your actual API endpoint
        const response = await fetch('/api/user/dashboard', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.getAuthToken()}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch user data');
        }

        return await response.json();
    }

    /**
     * Load demo data for testing
     */
    loadDemoData() {
        this.currentUser = {
            id: 1,
            name: 'Derpo Bryan',
            email: 'Bryan@example.com',
            avatar: 'https://via.placeholder.com/150',
            role: 'Premium User',
            joinDate: '2024-01-15'
        };

        this.stats = {
            totalProjects: 24,
            activeProjects: 8,
            completedTasks: 156,
            teamMembers: 12,
            storageUsed: 45.6,
            storageTotal: 100
        };

        this.notifications = [
            { id: 1, type: 'info', message: 'New project assigned to you', time: '2 hours ago', unread: true },
            { id: 2, type: 'success', message: 'Task completed successfully', time: '5 hours ago', unread: true },
            { id: 3, type: 'warning', message: 'Deadline approaching for Project X', time: '1 day ago', unread: false }
        ];

        this.activities = [
            { id: 1, user: 'Sarah Smith', action: 'completed task', item: 'Homepage redesign', time: '10 minutes ago' },
            { id: 2, user: 'Mike Johnson', action: 'commented on', item: 'Q4 Report', time: '1 hour ago' },
            { id: 3, user: 'You', action: 'created', item: 'New Marketing Campaign', time: '3 hours ago' }
        ];
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        document.querySelectorAll('.nav-item').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();

                // Update active nav
                document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
                e.currentTarget.classList.add('active');

                // Get target page
                const page = e.currentTarget.dataset.page;

                // Update header
                const titles = {
                    tracking: ['Live Tracking', 'Track garbage trucks in real-time'],
                    history: ['Collection History', 'View past collections'],
                    notifications: ['Notifications', 'Your alerts'],
                    settings: ['Settings', 'Manage your preferences']
                };
                document.getElementById('page-title').textContent = titles[page][0];
                document.getElementById('page-subtitle').textContent = titles[page][1];

                // Show correct page
                document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
                const targetPage = document.getElementById(`${page}-page`);
                if (targetPage) targetPage.classList.add('active');
            });
        });
    }

    /**
     * Render the complete dashboard
     */
    renderDashboard() {
        this.renderUserInfo();
        this.renderStats();
        this.renderNotifications();
        this.renderActivities();
        this.renderCharts();
    }

    /**
     * Render user information
     */
    renderUserInfo() {
        const userInfoContainer = document.querySelector('.user-info');
        if (!userInfoContainer) return;

        userInfoContainer.innerHTML = `
            <div class="user-profile">
                <img src="${this.currentUser.avatar}" alt="${this.currentUser.name}" class="user-avatar">
                <div class="user-details">
                    <h2>${this.currentUser.name}</h2>
                    <p class="user-role">${this.currentUser.role}</p>
                    <p class="user-email">${this.currentUser.email}</p>
                </div>
            </div>
        `;
    }

    /**
     * Render statistics cards
     */
    renderStats() {
        const statsContainer = document.querySelector('.stats-container');
        if (!statsContainer) return;

        const statsHTML = `
            <div class="stat-card">
                <div class="stat-icon projects"></div>
                <div class="stat-content">
                    <h3>${this.stats.totalProjects}</h3>
                    <p>Total Projects</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon active"></div>
                <div class="stat-content">
                    <h3>${this.stats.activeProjects}</h3>
                    <p>Active Projects</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon tasks"></div>
                <div class="stat-content">
                    <h3>${this.stats.completedTasks}</h3>
                    <p>Completed Tasks</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon team"></div>
                <div class="stat-content">
                    <h3>${this.stats.teamMembers}</h3>
                    <p>Team Members</p>
                </div>
            </div>
        `;

        statsContainer.innerHTML = statsHTML;
    }

    /**
     * Render notifications
     */
    renderNotifications() {
        const notificationContainer = document.querySelector('.notifications-list');
        if (!notificationContainer) return;

        const unreadCount = this.notifications.filter(n => n.unread).length;
        const badge = document.querySelector('.notification-badge');
        if (badge) {
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'block' : 'none';
        }

        const notificationsHTML = this.notifications.map(notification => `
            <div class="notification-item ${notification.unread ? 'unread' : ''}" data-id="${notification.id}">
                <span class="notification-icon ${notification.type}"></span>
                <div class="notification-content">
                    <p>${notification.message}</p>
                    <span class="notification-time">${notification.time}</span>
                </div>
            </div>
        `).join('');

        notificationContainer.innerHTML = notificationsHTML || '<p class="no-notifications">No new notifications</p>';
    }

    /**
     * Render recent activities
     */
    renderActivities() {
        const activitiesContainer = document.querySelector('.activities-list');
        if (!activitiesContainer) return;

        const activitiesHTML = this.activities.map(activity => `
            <div class="activity-item">
                <div class="activity-content">
                    <strong>${activity.user}</strong> ${activity.action} <em>${activity.item}</em>
                </div>
                <span class="activity-time">${activity.time}</span>
            </div>
        `).join('');

        activitiesContainer.innerHTML = activitiesHTML || '<p class="no-activities">No recent activities</p>';
    }

    /**
     * Render charts (placeholder for chart library integration)
     */
    renderCharts() {
        // Storage usage chart
        this.renderStorageChart();

        // Activity chart
        this.renderActivityChart();
    }

    /**
     * Render storage usage chart
     */
    renderStorageChart() {
        const chartContainer = document.querySelector('.storage-chart');
        if (!chartContainer) return;

        const percentage = (this.stats.storageUsed / this.stats.storageTotal * 100).toFixed(1);

        chartContainer.innerHTML = `
            <div class="chart-header">
                <h3>Storage Usage</h3>
                <span>${this.stats.storageUsed}GB / ${this.stats.storageTotal}GB</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${percentage}%"></div>
            </div>
            <p class="chart-label">${percentage}% used</p>
        `;
    }

    /**
     * Render activity chart
     */
    renderActivityChart() {
        const chartContainer = document.querySelector('.activity-chart');
        if (!chartContainer) return;

        // Simple bar chart representation
        const weekData = [65, 78, 90, 70, 85, 95, 88]; // Sample data
        const maxValue = Math.max(...weekData);

        const barsHTML = weekData.map((value, index) => {
            const height = (value / maxValue * 100);
            const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
            return `
                <div class="chart-bar">
                    <div class="bar" style="height: ${height}%"></div>
                    <span class="bar-label">${days[index]}</span>
                </div>
            `;
        }).join('');

        chartContainer.innerHTML = `
            <div class="chart-header">
                <h3>Weekly Activity</h3>
            </div>
            <div class="bar-chart">
                ${barsHTML}
            </div>
        `;
    }

    /**
     * Handle navigation clicks
     */
    handleNavigation(event) {
        event.preventDefault();
        const target = event.currentTarget;
        const page = target.dataset.page;

        // Remove active class from all links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });

        // Add active class to clicked link
        target.classList.add('active');

        // Load the corresponding page content
        this.loadPage(page);
    }

    /**
     * Load specific page content
     */
    loadPage(page) {
        console.log(`Loading page: ${page}`);
        // Implement page loading logic here
        // This would typically involve AJAX calls or routing
    }

    /**
     * Handle notification clicks
     */
    handleNotificationClick(event) {
        const notificationItem = event.target.closest('.notification-item');
        if (!notificationItem) return;

        const notificationId = parseInt(notificationItem.dataset.id);
        this.markNotificationAsRead(notificationId);
    }

    /**
     * Mark notification as read
     */
    markNotificationAsRead(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.unread = false;
            this.renderNotifications();
        }
    }

    /**
     * Mark all notifications as read
     */
    markAllNotificationsRead() {
        this.notifications.forEach(notification => {
            notification.unread = false;
        });
        this.renderNotifications();
    }

    /**
     * Toggle user menu dropdown
     */
    toggleUserMenu(event) {
        event.stopPropagation();
        const dropdown = document.querySelector('.user-dropdown');
        if (dropdown) {
            dropdown.classList.toggle('show');
        }

        // Close dropdown when clicking outside
        document.addEventListener('click', () => {
            const dropdown = document.querySelector('.user-dropdown');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
        }, { once: true });
    }

    /**
     * Handle search input
     */
    handleSearch(event) {
        const query = event.target.value.toLowerCase();
        console.log(`Searching for: ${query}`);

        // Implement search logic here
        // This could filter activities, projects, etc.
    }

    /**
     * Refresh dashboard data
     */
    async refreshDashboard() {
        const refreshBtn = document.querySelector('.refresh-dashboard');
        if (refreshBtn) {
            refreshBtn.classList.add('spinning');
        }

        try {
            await this.loadUserData();
            this.renderDashboard();
            this.showSuccess('Dashboard refreshed successfully');
        } catch (error) {
            this.showError('Failed to refresh dashboard');
        } finally {
            if (refreshBtn) {
                refreshBtn.classList.remove('spinning');
            }
        }
    }

    /**
     * Start auto-refresh timer
     */
    startAutoRefresh() {
        // Refresh data every 5 minutes
        setInterval(() => {
            this.loadUserData().then(() => {
                this.renderNotifications();
                this.renderActivities();
            });
        }, 300000); // 5 minutes
    }

    /**
     * Get authentication token
     */
    getAuthToken() {
        return localStorage.getItem('authToken') || '';
    }

    /**
     * Show success message
     */
    showSuccess(message) {
        this.showToast(message, 'success');
    }

    /**
     * Show error message
     */
    showError(message) {
        this.showToast(message, 'error');
    }

    /**
     * Show toast notification
     */
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;

        document.body.appendChild(toast);

        setTimeout(() => toast.classList.add('show'), 100);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    /**
     * Export dashboard data
     */
    exportData(format = 'json') {
        const data = {
            user: this.currentUser,
            stats: this.stats,
            notifications: this.notifications,
            activities: this.activities,
            exportDate: new Date().toISOString()
        };

        if (format === 'json') {
            const dataStr = JSON.stringify(data, null, 2);
            const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

            const exportLink = document.createElement('a');
            exportLink.setAttribute('href', dataUri);
            exportLink.setAttribute('download', `dashboard-export-${Date.now()}.json`);
            exportLink.click();
        }
    }

    /**
     * Cleanup and destroy dashboard
     */
    destroy() {
        // Remove event listeners
        document.querySelectorAll('.nav-link').forEach(link => {
            link.removeEventListener('click', this.handleNavigation);
        });

        // Clear any intervals
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }
    }
}

// Initialize dashboard when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new UserDashboard();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UserDashboard;
}