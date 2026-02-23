// Check authentication
const user = JSON.parse(localStorage.getItem('user'));
if (!user || user.role !== 'parent') {
    window.location.href = '/login';
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('parentName').textContent = user.name;
    loadParentDashboard();
});

async function loadParentDashboard() {
    const content = document.getElementById('dashboardContent');
    
    try {
        const response = await fetch('/api/learners/1');
        const child = await response.json();
        
        content.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg p-6">
                <h2 class="text-xl font-bold text-gray-800 mb-4">My Child's Information</h2>
                <div class="border rounded-lg p-6">
                    <div class="flex items-center space-x-4">
                        <div class="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                            <svg class="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                            </svg>
                        </div>
                        <div>
                            <h3 class="text-xl font-bold">${child.name}</h3>
                            <p class="text-gray-600">${child.grade} • ${child.age} years</p>
                        </div>
                    </div>
                    <div class="mt-4 pt-4 border-t">
                        <p class="text-gray-600">Today's Status:</p>
                        <p class="text-2xl font-bold text-${child.status === 'present' ? 'green' : child.status === 'absent' ? 'red' : 'yellow'}-600">
                            ${child.status.charAt(0).toUpperCase() + child.status.slice(1)}
                        </p>
                        <p class="text-sm text-gray-500 mt-2">Parent: ${child.parentName} • ${child.parentPhone}</p>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        content.innerHTML = '<div class="text-center text-red-600 p-8">Error loading information</div>';
    }
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = '/login';
}