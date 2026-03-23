// Register Page JavaScript - WasteWatch
const API_BASE_URL = 'http://127.0.0.1:8000/api';

document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('register-form');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirm-password');
    const strengthIndicator = document.getElementById('password-strength');

    // Form submission
    registerForm.addEventListener('submit', handleRegister);

    // Password strength checker
    passwordInput.addEventListener('input', checkPasswordStrength);

    // Real-time validation
    document.getElementById('username').addEventListener('blur', () => validateField('username'));
    document.getElementById('email').addEventListener('blur', () => validateField('email'));
    document.getElementById('full-name').addEventListener('blur', () => validateField('full-name'));
    passwordInput.addEventListener('blur', () => validateField('password'));
    confirmPasswordInput.addEventListener('blur', validatePasswordMatch);

    // Clear errors on input
    ['username', 'email', 'full-name', 'password', 'confirm-password'].forEach(fieldId => {
        document.getElementById(fieldId).addEventListener('input', () => clearError(fieldId));
    });
});

function checkPasswordStrength() {
    const password = document.getElementById('password').value;
    const indicator = document.getElementById('password-strength');
    const strengthText = document.getElementById('strength-text');

    let strength = 0;
    const checks = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[^A-Za-z0-9]/.test(password)
    };

    strength = Object.values(checks).filter(Boolean).length;

    // Update indicator
    indicator.className = 'password-strength';
    strengthText.textContent = '';

    if (password.length === 0) {
        return;
    }

    if (strength <= 2) {
        indicator.classList.add('weak');
        strengthText.textContent = 'Weak';
    } else if (strength <= 3) {
        indicator.classList.add('medium');
        strengthText.textContent = 'Medium';
    } else {
        indicator.classList.add('strong');
        strengthText.textContent = 'Strong';
    }
}

async function handleRegister(e) {
    e.preventDefault();

    // Get form values
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const fullName = document.getElementById('full-name').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const phone = document.getElementById('phone')?.value.trim() || '';
    const address = document.getElementById('address')?.value.trim() || '';

    // Validate all fields
    let isValid = true;

    if (!validateField('username')) isValid = false;
    if (!validateField('email')) isValid = false;
    if (!validateField('full-name')) isValid = false;
    if (!validateField('password')) isValid = false;
    if (!validatePasswordMatch()) isValid = false;

    if (!isValid) return;

    // Show loading state
    const submitBtn = document.querySelector('.btn-submit');
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username,
                email,
                password,
                full_name: fullName,
                phone,
                address,
                role: 'user'
            })
        });

        const data = await response.json();

        if (data.success) {
            showToast('Registration successful! Redirecting to login...', 'success');
            
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        } else {
            showToast(data.message || 'Registration failed', 'error');
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
    } catch (error) {
        console.error('Registration error:', error);
        showToast('Connection error. Please try again.', 'error');
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
    }
}

function validateField(fieldId) {
    const field = document.getElementById(fieldId);
    const value = field.value.trim();

    // Clear previous error
    clearError(fieldId);

    // Required field check
    if (!value) {
        showError(fieldId, 'This field is required');
        return false;
    }

    // Specific validations
    switch(fieldId) {
        case 'username':
            if (value.length < 3) {
                showError(fieldId, 'Username must be at least 3 characters');
                return false;
            }
            if (!/^[a-zA-Z0-9_]+$/.test(value)) {
                showError(fieldId, 'Username can only contain letters, numbers, and underscores');
                return false;
            }
            break;

        case 'email':
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                showError(fieldId, 'Please enter a valid email address');
                return false;
            }
            break;

        case 'full-name':
            if (value.length < 2) {
                showError(fieldId, 'Full name must be at least 2 characters');
                return false;
            }
            break;

        case 'password':
            if (value.length < 6) {
                showError(fieldId, 'Password must be at least 6 characters');
                return false;
            }
            break;
    }

    return true;
}

function validatePasswordMatch() {
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    clearError('confirm-password');

    if (confirmPassword && password !== confirmPassword) {
        showError('confirm-password', 'Passwords do not match');
        return false;
    }

    return true;
}

function showError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const errorElement = document.getElementById(`${fieldId}-error`);
    
    if (input) {
        input.classList.add('error');
    }
    
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }
}

function clearError(fieldId) {
    const input = document.getElementById(fieldId);
    const errorElement = document.getElementById(`${fieldId}-error`);
    
    if (input) {
        input.classList.remove('error');
    }
    
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.classList.remove('show');
    }
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}