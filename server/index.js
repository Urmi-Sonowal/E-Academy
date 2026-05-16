import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import db, { initDB } from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const JWT_SECRET = 'e_academy_secret_key_2024';

// Initialize Database
initDB();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Multer Configuration for File Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, 'uploads/'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Middleware: Authenticate JWT
const authenticate = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (ex) {
    res.status(400).json({ error: 'Invalid token.' });
  }
};

// Middleware: Role Check
const authorize = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }
    next();
  };
};

// --- AUTH ENDPOINTS ---

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(400).json({ error: 'Invalid email or password.' });
  }

  const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token, user: { id: user.id, name: user.name, role: user.role, email: user.email } });
});

app.post('/api/auth/send-otp', (req, res) => {
  const { phone } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);

  if (!user) {
    return res.status(404).json({ error: 'User not found with this phone number.' });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  db.prepare('UPDATE users SET otp = ? WHERE phone = ?').run(otp, phone);

  console.log(`[OTP] Sent OTP ${otp} to phone ${phone}`);
  res.json({ message: 'OTP sent successfully. (Check server logs for the code)' });
});

app.post('/api/auth/verify-otp', (req, res) => {
  const { phone, otp } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);

  if (!user || user.otp !== otp) {
    return res.status(400).json({ error: 'Invalid OTP or phone number.' });
  }

  // Clear OTP after successful login
  db.prepare('UPDATE users SET otp = NULL WHERE phone = ?').run(phone);

  const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token, user: { id: user.id, name: user.name, role: user.role, email: user.email, phone: user.phone } });
});

// --- DASHBOARD ENDPOINTS ---

app.get('/api/dashboard', authenticate, (req, res) => {
  // Common data for all roles
  const materials = db.prepare('SELECT * FROM materials LIMIT 5').all();
  const schedules = db.prepare(`
    SELECT s.*, u.name as teacher_name 
    FROM schedules s 
    JOIN users u ON s.teacher_id = u.id 
    LIMIT 5
  `).all();
  const announcements = db.prepare('SELECT * FROM announcements ORDER BY created_at DESC LIMIT 3').all();

  // Role-specific stats
  let stats = {};
  if (req.user.role === 'admin') {
    stats = {
      admin: {
        totalUsers: db.prepare('SELECT COUNT(*) as count FROM users').get().count,
        totalCourses: db.prepare('SELECT COUNT(*) as count FROM courses').get().count,
        totalTeachers: db.prepare('SELECT COUNT(*) as count FROM users WHERE role = "teacher"').get().count,
        totalStudents: db.prepare('SELECT COUNT(*) as count FROM users WHERE role = "student"').get().count,
        roleDistribution: [
          { label: 'Students', value: 10386, percentage: 86 }, // Mocking complex analytics
          { label: 'Teachers', value: 85, percentage: 9 },
          { label: 'Admins', value: 15, percentage: 5 }
        ],
        platformOverview: [
          { label: 'New Users', value: 342, trend: 12 },
          { label: 'New Courses', value: 18, trend: 8 },
          { label: 'Live Classes Conducted', value: 96, trend: 15 },
          { label: 'Assignments Submitted', value: 1248, trend: 10 }
        ],
        systemStatus: {
          server: 'Operational',
          liveClasses: 'Active',
          storage: 62,
          database: 'Healthy',
          backup: 'Up to date'
        }
      }
    };
  } else if (req.user.role === 'teacher') {
    stats = {
      teacher: {
        coursesAssigned: db.prepare('SELECT COUNT(*) as count FROM courses WHERE teacher_id = ?').get(req.user.id).count,
        totalStudents: 245,
        assignments: 18,
        avgPerformance: 92,
        performanceDistribution: [
          { label: 'Excellent', value: 95, percentage: 39 },
          { label: 'Good', value: 85, percentage: 35 },
          { label: 'Average', value: 45, percentage: 18 },
          { label: 'Needs Improvement', value: 20, percentage: 8 }
        ]
      }
    };
  } else if (req.user.role === 'student') {
    stats = {
      student: {
        studyHours: 42,
        coursesEnrolled: db.prepare('SELECT COUNT(*) as count FROM courses').get().count,
        attendance: 94,
        avgScore: 88,
        progress: [
          { subject: 'Biology', progress: 75, color: '#10b981' },
          { subject: 'Chemistry', progress: 60, color: '#3b82f6' },
          { subject: 'Physics', progress: 45, color: '#f59e0b' }
        ],
        dailyGoals: [
          { id: 1, text: 'Complete Cell Biology Quiz', completed: true },
          { id: 2, text: 'Watch Organic Chemistry Live', completed: false },
          { id: 3, text: 'Practice 50 Physics MCQs', completed: false }
        ],
        recommendations: [
          { subject: 'Physics', topic: 'Thermodynamics', reason: 'Focus more on numericals' }
        ],
        rank: 12,
        totalInRank: 150,
        activity: [
          { id: 1, text: 'Admin approved Live Session: NEET 2024 Prep', time: '10 mins ago', type: 'admin' },
          { id: 2, text: 'Teacher Dr. Priya uploaded "Organic Notes"', time: '1 hour ago', type: 'teacher' },
          { id: 3, text: 'You joined "Biology Doubts" session', time: '2 hours ago', type: 'student' }
        ]
      }
    };
  }

  res.json({ materials, schedules, announcements, stats });
});

// --- COURSES & MATERIALS ---

app.get('/api/courses', authenticate, (req, res) => {
  const courses = db.prepare('SELECT * FROM courses').all();
  res.json(courses);
});

app.get('/api/materials', authenticate, (req, res) => {
  const materials = db.prepare('SELECT * FROM materials').all();
  res.json(materials);
});

app.post('/api/materials', authenticate, authorize(['admin', 'teacher']), upload.single('file'), (req, res) => {
  const { title, category, type } = req.body;
  const filePath = req.file ? `/uploads/${req.file.filename}` : null;

  const result = db.prepare(`
    INSERT INTO materials (title, category, type, status, file_path, uploader_id) 
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(title, category, type, 'New', filePath, req.user.id);

  res.json({ id: result.lastInsertRowid, title, category, type, filePath });
});

// --- USER MANAGEMENT (Admin Only) ---

app.get('/api/admin/users', authenticate, authorize(['admin']), (req, res) => {
  const users = db.prepare('SELECT id, name, email, role, created_at FROM users').all();
  res.json(users);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
