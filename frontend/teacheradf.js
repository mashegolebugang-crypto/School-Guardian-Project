// This is an additional teacher.js file as per your structure
// You can keep this empty or add more teacher-specific functions

console.log('Secondary teacher.js loaded');

// Additional teacher utilities
const TeacherUtils = {
    formatClassList: function(learners) {
        return learners.map(l => `${l.name} (${l.status})`).join(', ');
    },
    
    getAttendanceSummary: function(learners) {
        return {
            present: learners.filter(l => l.status === 'present').length,
            absent: learners.filter(l => l.status === 'absent').length,
            late: learners.filter(l => l.status === 'late').length
        };
    }
};