// Main application utilities
const App = {
    toast: function(message, description = '', type = 'success') {
        let toast = document.querySelector('.toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'toast';
            toast.innerHTML = `
                <p id="toastMessage" class="font-semibold text-gray-800"></p>
                <p id="toastDescription" class="text-sm text-gray-600"></p>
            `;
            document.body.appendChild(toast);
        }
        
        toast.style.borderLeftColor = type === 'success' ? '#10b981' : '#ef4444';
        document.getElementById('toastMessage').textContent = message;
        document.getElementById('toastDescription').textContent = description;
        toast.classList.add('show');
        
        setTimeout(() => toast.classList.remove('show'), 3000);
    },
    
    fetchAPI: async function(url, options = {}) {
        try {
            const response = await fetch(url, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            this.toast('Error', 'Could not connect to server', 'error');
            return null;
        }
    }
};

// Check login status on page load
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('authToken');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    
    if (token && user) {
        console.log('User logged in:', user);
    }
});