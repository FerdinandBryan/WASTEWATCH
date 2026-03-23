// Login Page JavaScript - WasteWatch
const API_BASE_URL = 'http://127.0.0.1:8000/api';

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const rememberMe = document.getElementById('remember-me');

    // Check if user is already logged in
    checkExistingSession();

    // Form submission
    loginForm.addEventListener('submit', handleLogin);

    // Input validation on blur
    usernameInput.addEventListener('blur', () => validateField('username'));
    passwordInput.addEventListener('blur', () => validateField('password'));

    // Clear errors on input
    usernameInput.addEventListener('input', () => clearError('username'));
    passwordInput.addEventListener('input', () => clearError('password'));
});

function checkExistingSession() {
    const user = localStorage.getItem('user');
    if (user) {
        const userData = JSON.parse(user);
        // Redirect based on role
        redirectToDashboard(userData.role);
    }
}

async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const remember = document.getElementById('remember-me').checked;

    // Validate inputs
    let isValid = true;
    
    if (!username) {
        showError('username', 'Username is required');
        isValid = false;
    }

    if (!password) {
        showError('password', 'Password is required');
        isValid = false;
    }

    if (!isValid) return;

    // Show loading state
    const submitBtn = document.querySelector('.btn-submit');
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (data.success) {
            // Save user data and token
            localStorage.setItem('user', JSON.stringify(data.user));
            if (data.token) {
                localStorage.setItem('token', data.token);
            }

            showToast('Login successful! Redirecting...', 'success');

            // Redirect based on role
            setTimeout(() => {
                redirectToDashboard(data.user.role);
            }, 1000);
        } else {
            showToast(data.message || 'Invalid credentials', 'error');
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
    } catch (error) {
        console.error('Login error:', error);
        showToast('Connection error. Please try again.', 'error');
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
    }
}

function redirectToDashboard(role) {
    switch(role) {
        case 'admin':
            window.location.href = '../admin/admin.html';
            break;
        case 'driver':
            window.location.href = '../truck/truck.html';
            break;
        case 'user':
        default:
            window.location.href = 'user-dashboard.html';
            break;
    }
}

function validateField(fieldName) {
    const field = document.getElementById(fieldName);
    const value = field.value.trim();

    if (!value) {
        showError(fieldName, `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`);
        return false;
    }

    clearError(fieldName);
    return true;
}

function showError(fieldName, message) {
    const input = document.getElementById(fieldName);
    const errorElement = document.getElementById(`${fieldName}-error`);
    
    input.classList.add('error');
    errorElement.textContent = message;
    errorElement.classList.add('show');
}

function clearError(fieldName) {
    const input = document.getElementById(fieldName);
    const errorElement = document.getElementById(`${fieldName}-error`);
    
    input.classList.remove('error');
    errorElement.textContent = '';
    errorElement.classList.remove('show');
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}