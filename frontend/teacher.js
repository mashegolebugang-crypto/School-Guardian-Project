// Check authentication
const user = JSON.parse(localStorage.getItem('user'));
if (!user || user.role !== 'teacher') {
    window.location.href = '/login';
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('teacherName').textContent = user.name;
    loadTeacherDashboard();
});

async function loadTeacherDashboard() {
    const content = document.getElementById('dashboardContent');
    
    try {
        // Load stats
        const statsRes = await fetch('/api/stats');
        const stats = await statsRes.json();
        
        // Load learners
        const learnersRes = await fetch('/api/learners');
        const learners = await learnersRes.json();
        
        content.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div class="bg-green-500 text-white rounded-lg p-4 shadow-lg">
                    <p class="text-sm opacity-90">Present Today</p>
                    <p class="text-3xl font-bold">${stats.present}</p>
                </div>
                <div class="bg-red-500 text-white rounded-lg p-4 shadow-lg">
                    <p class="text-sm opacity-90">Absent Today</p>
                    <p class="text-3xl font-bold">${stats.absent}</p>
                </div>
                <div class="bg-yellow-500 text-white rounded-lg p-4 shadow-lg">
                    <p class="text-sm opacity-90">Late Arrivals</p>
                    <p class="text-3xl font-bold">${stats.late}</p>
                </div>
                <div class="bg-blue-500 text-white rounded-lg p-4 shadow-lg">
                    <p class="text-sm opacity-90">Attendance Rate</p>
                    <p class="text-3xl font-bold">${stats.rate}%</p>
                </div>
            </div>

            <div class="bg-white rounded-lg shadow-lg p-6">
                <h2 class="text-xl font-bold text-gray-800 mb-4">Grade 9A - Learners</h2>
                <div class="space-y-3">
                    ${learners.map(learner => `
                        <div class="flex items-center justify-between p-4 rounded-lg status-${learner.status}">
                            <div>
                                <p class="font-semibold text-gray-800">${learner.name}</p>
                                <p class="text-sm text-gray-600">Parent: ${learner.parentName} • ${learner.parentPhone}</p>
                            </div>
                            <div class="flex space-x-2">
                                <button onclick="markAttendance('${learner.id}', 'present')" class="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 text-sm">Present</button>
                                <button onclick="markAttendance('${learner.id}', 'late')" class="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 text-sm">Late</button>
                                <button onclick="markAttendance('${learner.id}', 'absent')" class="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm">Absent</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    } catch (error) {
        content.innerHTML = '<div class="text-center text-red-600 p-8">Error loading dashboard</div>';
    }
}

async function markAttendance(learnerId, status) {
    try {
        const response = await fetch('/api/attendance', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ learnerId, status })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showToast('Attendance Updated', data.notification.sms);
            loadTeacherDashboard(); // Refresh
        }
    } catch (error) {
        showToast('Error', 'Failed to mark attendance');
    }
}

function showToast(message, description) {
    const toast = document.createElement('div');
    toast.className = 'fixed top-4 right-4 bg-white p-4 rounded-lg shadow-lg border-l-4 border-green-500 z-50';
    toast.innerHTML = `
        <p class="font-semibold">${message}</p>
        <p class="text-sm text-gray-600">${description}</p>
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = '/login';
}