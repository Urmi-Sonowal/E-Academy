import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database(path.join(__dirname, 'academy.db'));

// Enable foreign keys
db.pragma('foreign_keys = ON');

export const initDB = () => {
  // Users table
  db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT UNIQUE,
      password TEXT NOT NULL,
      role TEXT CHECK(role IN ('student', 'teacher', 'admin')) NOT NULL,
      avatar TEXT,
      otp TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();

  // Courses table
  db.prepare(`
    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT,
      teacher_id INTEGER,
      image TEXT,
      progress INTEGER DEFAULT 0,
      students_count INTEGER DEFAULT 0,
      FOREIGN KEY (teacher_id) REFERENCES users (id)
    )
  `).run();

  // Materials table
  db.prepare(`
    CREATE TABLE IF NOT EXISTS materials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT,
      type TEXT,
      status TEXT,
      file_path TEXT,
      uploader_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (uploader_id) REFERENCES users (id)
    )
  `).run();

  // Schedules table
  db.prepare(`
    CREATE TABLE IF NOT EXISTS schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject TEXT NOT NULL,
      time TEXT NOT NULL,
      teacher_id INTEGER,
      status TEXT CHECK(status IN ('Live', 'Upcoming', 'Completed')),
      type TEXT,
      FOREIGN KEY (teacher_id) REFERENCES users (id)
    )
  `).run();

  // Announcements table
  db.prepare(`
    CREATE TABLE IF NOT EXISTS announcements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      type TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();

  // Seed initial data if empty
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount === 0) {
    const salt = bcrypt.genSaltSync(10);
    const adminPass = bcrypt.hashSync('admin123', salt);
    const teacherPass = bcrypt.hashSync('teacher123', salt);
    const studentPass = bcrypt.hashSync('student123', salt);

    // Insert Users
    const insertUser = db.prepare('INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)');
    insertUser.run('Admin User', 'admin@eacademy.com', '1234567890', adminPass, 'admin');
    const teacher = insertUser.run('Dr. Priya Sharma', 'priya@eacademy.com', '9876543210', teacherPass, 'teacher');
    insertUser.run('Sarah Connor', 'student@eacademy.com', '5556667777', studentPass, 'student');

    // Insert Courses
    const insertCourse = db.prepare('INSERT INTO courses (title, description, category, teacher_id, image, progress, students_count) VALUES (?, ?, ?, ?, ?, ?, ?)');
    insertCourse.run('NEET Biology', 'Cell Structure & Function', 'Biology', teacher.lastInsertRowid, 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8', 75, 68);
    insertCourse.run('NEET Chemistry', 'Organic Chemistry', 'Chemistry', teacher.lastInsertRowid, 'https://images.unsplash.com/photo-1532187875605-2fe358a77e76', 60, 54);

    // Insert Materials
    const insertMaterial = db.prepare('INSERT INTO materials (title, category, type, status, uploader_id) VALUES (?, ?, ?, ?, ?)');
    insertMaterial.run('Cell Biology Notes', 'Biology', 'PDF', 'Due Today', teacher.lastInsertRowid);
    insertMaterial.run('Organic Molecules', 'Chemistry', 'Video', 'Due Tomorrow', teacher.lastInsertRowid);

    // Insert Schedules
    const insertSchedule = db.prepare('INSERT INTO schedules (subject, time, teacher_id, status, type) VALUES (?, ?, ?, ?, ?)');
    insertSchedule.run('NEET Biology - Live', '09:00 AM', teacher.lastInsertRowid, 'Live', 'Cell Structure');
    insertSchedule.run('Q&A Session', '02:00 PM', teacher.lastInsertRowid, 'Upcoming', 'Doubt Solving');

    // Insert Announcements
    const insertAnn = db.prepare('INSERT INTO announcements (title, content, type) VALUES (?, ?, ?)');
    insertAnn.run('System Maintenance', 'System maintenance scheduled on 25th May.', 'System');
    insertAnn.run('Holiday Notice', 'No live classes on 25th May.', 'Announcement');
  }
};

export default db;
