// Get role from URL
const urlParams = new URLSearchParams(window.location.search);
const role = urlParams.get('role') || 'teacher';

// Update page title
document.addEventListener('DOMContentLoaded', () => {
    const titles = {
        'teacher': 'Teacher Login',
        'parent': 'Parent Login',
        'admin': 'Admin Login',
        'student': 'Student Login'
    };
    
    document.getElementById('loginTitle').textContent = titles[role] || 'Login';
    document.getElementById('loginSubtitle').textContent = `Access your ${role} dashboard`;
    document.getElementById('role').value = role;
    
    // Set demo email based on role
    const emailMap = {
        'teacher': 'teacher@school.com',
        'parent': 'nomsa@email.com',
        'admin': 'admin@school.com',
        'student': 'thabo@student.com'
    };
    document.getElementById('email').value = emailMap[role] || '';
});

// Handle login
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Signing in...';
    submitBtn.disabled = true;
    
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, role })
        });
        
        const data = await response.json();
        
        if (data.success) {
            localStorage.setItem('user', JSON.stringify(data.user));
            
            // Redirect to appropriate dashboard
            const redirectMap = {
                'teacher': '/teacher',
                'parent': '/parent',
                'admin': '/admin',
                'student': '/student'
            };
            
            window.location.href = redirectMap[role] || '/';
        } else {
            showToast('Login Failed', data.error || 'Invalid credentials');
        }
    } catch (error) {
        showToast('Error', 'Could not connect to server');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
});

// Toast function
function showToast(message, description = '') {
    const toast = document.querySelector('.toast') || createToast();
    document.getElementById('toastMessage').textContent = message;
    document.getElementById('toastDescription').textContent = description;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

function createToast() {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
        <p id="toastMessage" class="font-semibold text-gray-800"></p>
        <p id="toastDescription" class="text-sm text-gray-600"></p>
    `;
    document.body.appendChild(toast);
    return toast;
}