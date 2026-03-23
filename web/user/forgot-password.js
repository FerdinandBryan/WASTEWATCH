// Forgot Password Page JavaScript
const API_BASE_URL = 'http://127.0.0.1:8000/api';

document.addEventListener('DOMContentLoaded', () => {
    const forgotPasswordForm = document.getElementById('forgot-password-form');
    const emailInput = document.getElementById('email');

    // Form submission
    forgotPasswordForm.addEventListener('submit', handleForgotPassword);

    // Email validation on blur
    emailInput.addEventListener('blur', () => validateEmail());
    emailInput.addEventListener('input', () => clearError('email'));
});

async function handleForgotPassword(e) {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();

    // Validate email
    if (!validateEmail()) {
        return;
    }

    // Show loading state
    const submitBtn = document.querySelector('.btn-submit');
    submitBtn.classList.add('loading');

    try {
        const response = await fetch(`${API_BASE_URL}/auth/forgot-password.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json();

        if (data.success) {
            showToast('Password reset instructions sent to your email!', 'success');
            
            // Clear form
            document.getElementById('forgot-password-form').reset();
            
            // Redirect to login after delay
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 3000);
        } else {
            showToast(data.message || 'Failed to send reset email', 'error');
        }
    } catch (error) {
        console.error('Forgot password error:', error);
        showToast('Connection error. Please try again.', 'error');
    } finally {
        submitBtn.classList.remove('loading');
    }
}

function validateEmail() {
    const emailInput = document.getElementById('email');
    const email = emailInput.value.trim();

    if (!email) {
        showError('email', 'Email address is required');
        return false;
    }

    if (!isValidEmail(email)) {
        showError('email', 'Please enter a valid email address');
        return false;
    }

    clearError('email');
    return true;
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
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