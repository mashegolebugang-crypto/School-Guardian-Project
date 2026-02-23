const express = require('express');
const path = require('path');
const cors = require('cors');
const mysql = require('mysql2');               // <-- ADDED

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// ========== MySQL CONNECTION ==========
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Binaryvix@75',          // your MySQL password
    database: 'school_guardian'
});

db.connect(err => {
    if (err) {
        console.error('❌ MySQL connection error:', err);
        process.exit(1);
    }
    console.log('✅ Connected to MySQL');
});

// ========== IN‑MEMORY DATA (for existing web routes) ==========
let learners = [
    { 
        id: '1', 
        name: 'Thabo Molefe', 
        age: 14, 
        grade: 'Grade 9', 
        class: '9A', 
        parentName: 'Nomsa Molefe', 
        parentPhone: '0725351088',
        parentEmail: 'nomsa@email.com',
        status: 'present'
    },
    { 
        id: '2', 
        name: 'Lerato Ndlovu', 
        age: 13, 
        grade: 'Grade 9', 
        class: '9A', 
        parentName: 'Sipho Ndlovu', 
        parentPhone: '0827654321',
        parentEmail: 'sipho@email.com',
        status: 'absent'
    },
    { 
        id: '3', 
        name: 'Amahle Dlamini', 
        age: 14, 
        grade: 'Grade 9', 
        class: '9A', 
        parentName: 'Zanele Dlamini', 
        parentPhone: '0713456789',
        parentEmail: 'zanele@email.com',
        status: 'late'
    }
];

let users = {
    teachers: [
        { id: 't1', name: 'Mr Sipho Radebe', email: 'teacher@school.com', password: '123', role: 'teacher' }
    ],
    parents: [
        { id: 'p1', name: 'Nomsa Molefe', email: 'nomsa@email.com', password: '123', role: 'parent', childId: '1' }
    ],
    admins: [
        { id: 'a1', name: 'Admin User', email: 'admin@school.com', password: '123', role: 'admin' }
    ],
    students: [
        { id: 's1', name: 'Thabo Molefe', email: 'thabo@student.com', password: '123', role: 'student', learnerId: '1' }
    ]
};

// ========== EXISTING WEB ROUTES (unchanged) ==========
app.post('/api/login', (req, res) => {
    const { email, password, role } = req.body;
    let user = null;
    if (role === 'teacher') {
        user = users.teachers.find(u => u.email === email && u.password === password);
    } else if (role === 'parent') {
        user = users.parents.find(u => u.email === email && u.password === password);
    } else if (role === 'admin') {
        user = users.admins.find(u => u.email === email && u.password === password);
    } else if (role === 'student') {
        user = users.students.find(u => u.email === email && u.password === password);
    }
    if (user) {
        res.json({ 
            success: true, 
            user: { 
                id: user.id,
                name: user.name, 
                role: user.role,
                childId: user.childId || null,
                learnerId: user.learnerId || null
            } 
        });
    } else {
        res.status(401).json({ success: false, error: 'Invalid credentials' });
    }
});

app.get('/api/learners', (req, res) => {
    res.json(learners);
});

app.get('/api/learners/:id', (req, res) => {
    const learner = learners.find(l => l.id === req.params.id);
    if (learner) res.json(learner);
    else res.status(404).json({ error: 'Learner not found' });
});

app.get('/api/learners/class/:class', (req, res) => {
    const classLearners = learners.filter(l => l.class === req.params.class);
    res.json(classLearners);
});

app.post('/api/attendance', (req, res) => {
    const { learnerId, status } = req.body;
    const learner = learners.find(l => l.id === learnerId);
    if (learner) {
        learner.status = status;
        res.json({ 
            success: true, 
            message: `${learner.name} marked as ${status}`,
            notification: {
                sms: `✓ SMS sent to ${learner.parentName} (${learner.parentPhone})`,
                email: `✓ Email sent to ${learner.parentEmail}`,
                whatsapp: `✓ WhatsApp notification sent`
            }
        });
    } else {
        res.status(404).json({ error: 'Learner not found' });
    }
});

app.get('/api/stats', (req, res) => {
    const present = learners.filter(l => l.status === 'present').length;
    const absent = learners.filter(l => l.status === 'absent').length;
    const late = learners.filter(l => l.status === 'late').length;
    const total = learners.length;
    res.json({ present, absent, late, total, rate: total ? Math.round((present / total) * 100) : 0 });
});

// ========== NEW MOBILE APP ENDPOINTS (using MySQL) ==========

// GET /api/attendance/range?start=YYYY-MM-DD&end=YYYY-MM-DD&class=XXX
app.get('/api/attendance/range', (req, res) => {
    const { start, end, class: className } = req.query;

    // Get learners in the specified class (join with classes table)
    const learnerQuery = `
        SELECT learners.id, learners.full_name
        FROM learners
        JOIN classes ON learners.class_id = classes.id
        WHERE classes.name = ?
    `;
    db.query(learnerQuery, [className], (err, learners) => {
        if (err) return res.status(500).json({ error: err.message });

        if (learners.length === 0) {
            return res.json({ learners: [], attendance: [] });
        }

        const learnerIds = learners.map(l => l.id);

        // Get attendance for these learners in the date range
        const attendanceQuery = `
            SELECT learner_id, date, status
            FROM attendance
            WHERE learner_id IN (?) AND date BETWEEN ? AND ?
        `;
        db.query(attendanceQuery, [learnerIds, start, end], (err, attendance) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ learners, attendance });
        });
    });
});

// POST /api/attendance/mark
app.post('/api/attendance/mark', (req, res) => {
    const { learnerId, date, status } = req.body;
    const timeIn = status !== 'absent' ? new Date().toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' }) : null;

    const query = `
        INSERT INTO attendance (learner_id, date, status, time_in)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE status = VALUES(status), time_in = VALUES(time_in)
    `;

    db.query(query, [learnerId, date, status, timeIn], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, message: 'Attendance updated' });
    });
});

// ========== FRONTEND ROUTES (serve HTML) ==========
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/login.html'));
});

app.get('/teacher', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/teacher.html'));
});

app.get('/parent', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/parent.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/admin.html'));
});

app.get('/student', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/student.html'));
});

app.listen(PORT, () => {
    console.log('\n' + '='.repeat(50));
    console.log('🚀 SCHOOL GUARDIAN SERVER RUNNING');
    console.log('='.repeat(50));
    console.log(`📱 Server: http://localhost:${PORT}`);
    console.log(`🗄️  MySQL connected`);
    console.log('\n🔑 Login Pages:');
    console.log(`   • http://localhost:${PORT}/`);
    console.log(`   • http://localhost:${PORT}/login`);
    console.log(`   • http://localhost:${PORT}/teacher`);
    console.log(`   • http://localhost:${PORT}/parent`);
    console.log(`   • http://localhost:${PORT}/admin`);
    console.log(`   • http://localhost:${PORT}/student`);
    console.log('\n👤 Demo Credentials (in‑memory):');
    console.log('   Teacher: teacher@school.com / 123');
    console.log('   Parent: nomsa@email.com / 123');
    console.log('   Admin: admin@school.com / 123');
    console.log('   Student: thabo@student.com / 123');
    console.log('='.repeat(50) + '\n');
});