<template>
  <div class="teacher-dashboard">
    <div class="main-layout">
      <!-- Left Content -->
      <div class="dashboard-content">
        <header class="dashboard-header">
          <div class="welcome">
            <h1>Welcome back, Dr. Priya! 👋</h1>
            <p>Here's what's happening in your classes today.</p>
          </div>
          <div class="header-actions">
            <button class="secondary"><Calendar :size="18" /> Schedule</button>
            <button class="primary"><Plus :size="18" /> Create Assignment</button>
          </div>
        </header>

        <!-- Stats Row -->
        <div class="stats-grid">
          <div class="glass-card stat-card" v-for="stat in teacherStats" :key="stat.label">
            <div class="stat-icon" :style="{ background: stat.bg, color: stat.color }">
              <component :is="stat.icon" :size="24" />
            </div>
            <div class="stat-info">
              <h3>{{ stat.value }}</h3>
              <p>{{ stat.label }}</p>
            </div>
            <button class="text-link">View all <ChevronRight :size="14" /></button>
          </div>
        </div>

        <!-- My Courses -->
        <section class="courses-section">
          <div class="section-header">
            <h3>My Courses</h3>
            <button class="text-btn">View All Courses <ChevronRight :size="16" /></button>
          </div>
          <div class="courses-grid">
            <div v-for="course in courses" :key="course.id" class="glass-card course-card">
              <div class="course-thumb">
                <img :src="course.image" :alt="course.name" />
                <span class="course-tag">{{ course.category }}</span>
              </div>
              <div class="course-details">
                <h4>{{ course.name }}</h4>
                <p>{{ course.topic }}</p>
                <div class="course-meta">
                  <span><Users :size="14" /> {{ course.students }} Students</span>
                </div>
                <div class="course-progress">
                  <div class="progress-info">
                    <span>{{ course.progress }}% Completed</span>
                  </div>
                  <div class="progress-bar">
                    <div class="progress" :style="{ width: course.progress + '%' }"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Performance & Assignments -->
        <div class="bottom-grid">
          <div class="glass-card performance-card">
            <div class="section-header">
              <h3>Students Performance Overview</h3>
              <select class="mini-select">
                <option>This Month</option>
              </select>
            </div>
            <div class="perf-chart-wrapper">
              <Doughnut :data="performanceData" :options="perfOptions" />
              <div class="chart-center">
                <h2>245</h2>
                <p>Total Students</p>
              </div>
            </div>
            <div class="perf-legend">
              <div v-for="item in stats?.teacher?.performanceDistribution" :key="item.label" class="perf-item">
                <span class="dot" :style="{ background: getPerfColor(item.label) }"></span>
                <span class="label">{{ item.label }}</span>
                <span class="val">{{ item.value }} ({{ item.percentage }}%)</span>
              </div>
            </div>
            <button class="primary outline-btn">View Detailed Report</button>
          </div>

          <div class="glass-card assignments-card">
            <div class="section-header">
              <h3>Recent Assignments</h3>
              <button class="text-btn">View All</button>
            </div>
            <div class="assignment-list">
              <div v-for="task in assignments" :key="task.id" class="task-item">
                <div class="task-info">
                  <h4>{{ task.name }}</h4>
                  <p>{{ task.subject }}</p>
                </div>
                <div class="task-meta">
                  <span class="status">{{ task.status }}</span>
                  <span class="score">{{ task.submissions }}</span>
                </div>
              </div>
            </div>
            <button class="primary ghost-btn">Go to Assignments</button>
          </div>
        </div>
      </div>

      <!-- Right Sidebar -->
      <aside class="dashboard-sidebar">
        <!-- Today's Schedule -->
        <div class="glass-card schedule-card">
          <div class="section-header">
            <h3>Today's Schedule</h3>
            <span class="date-text">20 May 2024</span>
          </div>
          <div class="schedule-list">
            <div v-for="item in schedule" :key="item.id" class="sched-item glass-card" :class="item.status.toLowerCase()">
              <div class="time-box">
                <span class="time">{{ item.time }}</span>
              </div>
              <div class="sched-info">
                <h4>{{ item.subject }}</h4>
                <p>{{ item.type }}</p>
              </div>
              <div class="sched-actions">
                <button class="notif-btn" @click="toggleReminder(item.id)" :class="{ active: reminders.includes(item.id) }">
                  <Bell :size="16" />
                </button>
                <span class="status-dot"></span>
              </div>
            </div>
          </div>
          <button class="text-btn full-width">View Full Calendar</button>
        </div>

        <!-- To Do List -->
        <div class="glass-card todo-card">
          <div class="section-header">
            <h3>To Do List</h3>
            <button class="text-btn">View All</button>
          </div>
          <div class="todo-list">
            <div v-for="todo in todos" :key="todo.id" class="todo-item">
              <div class="todo-check">
                <FileText :size="18" />
              </div>
              <div class="todo-info">
                <h4>{{ todo.text }}</h4>
                <p>{{ todo.subject }}</p>
              </div>
              <span class="due-tag" :class="todo.status.toLowerCase().replace(' ', '-')">{{ todo.status }}</span>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="quick-actions">
          <h3>Quick Actions</h3>
          <div class="actions-grid">
            <button class="action-btn">
              <div class="a-icon"><FilePlus :size="20" /></div>
              <span>Create Assignment</span>
            </button>
            <button class="action-btn">
              <div class="a-icon"><Video :size="20" /></div>
              <span>Start Live Class</span>
            </button>
            <button class="action-btn">
              <div class="a-icon"><Upload :size="20" /></div>
              <span>Upload Material</span>
            </button>
            <button class="action-btn">
              <div class="a-icon"><HelpCircle :size="20" /></div>
              <span>Create Quiz</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../api';
import { 
  BookOpen, Users, FileText, BarChart3, ChevronRight, Plus, 
  Calendar, FilePlus, Video, Upload, HelpCircle 
} from 'lucide-vue-next';
import { Doughnut } from 'vue-chartjs';
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement } from 'chart.js';

ChartJS.register(Title, Tooltip, Legend, ArcElement);

const stats = ref(null);
const schedule = ref([]);
const todos = ref([]);
const reminders = ref([]);

const toggleReminder = (id) => {
  const index = reminders.value.indexOf(id);
  if (index === -1) {
    reminders.value.push(id);
    alert('Reminder set for this class!');
  } else {
    reminders.value.splice(index, 1);
  }
};

const teacherStats = computed(() => [
  { label: 'Courses Assigned', value: stats.value?.teacher?.coursesAssigned || '0', icon: BookOpen, bg: '#E0F2F2', color: '#008080' },
  { label: 'Total Students', value: stats.value?.teacher?.totalStudents || '0', icon: Users, bg: '#E0F2E0', color: '#008000' },
  { label: 'Assignments', value: stats.value?.teacher?.assignments || '0', icon: FileText, bg: '#F2F2E0', color: '#808000' },
  { label: 'Avg. Performance', value: (stats.value?.teacher?.avgPerformance || '0') + '%', icon: BarChart3, bg: '#F2E0F2', color: '#800080' }
]);

const courses = ref([
  { id: 1, name: 'NEET Biology', topic: 'Cell Biology', category: 'Biology', students: 68, progress: 75, image: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=400&h=200&fit=crop' },
  { id: 2, name: 'NEET Chemistry', topic: 'Organic Chemistry', category: 'Chemistry', students: 54, progress: 60, image: 'https://images.unsplash.com/photo-1532187875605-2fe358a77e76?w=400&h=200&fit=crop' },
  { id: 3, name: 'UPSC Polity', topic: 'Indian Constitution', category: 'Polity', students: 72, progress: 80, image: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=400&h=200&fit=crop' },
  { id: 4, name: 'Mathematics', topic: 'Calculus & Algebra', category: 'Mathematics', students: 51, progress: 65, image: 'https://images.unsplash.com/photo-1509228468518-180dd482195e?w=400&h=200&fit=crop' }
]);

const assignments = ref([
  { id: 1, name: 'Cell Structure Diagram', subject: 'NEET Biology', status: 'Submitted', submissions: '58 / 68' },
  { id: 2, name: 'Organic Molecules Worksheet', subject: 'NEET Chemistry', status: 'Submitted', submissions: '42 / 54' },
  { id: 3, name: 'Fundamental Rights Notes', subject: 'UPSC Polity', status: 'Submitted', submissions: '60 / 72' },
  { id: 4, name: 'Calculus Problem Set', subject: 'Mathematics', status: 'Submitted', submissions: '33 / 51' }
]);

const performanceData = computed(() => {
  if (!stats.value?.teacher?.performanceDistribution) return { labels: [], datasets: [] };
  const dist = stats.value.teacher.performanceDistribution;
  return {
    labels: dist.map(d => d.label),
    datasets: [{
      data: dist.map(d => d.value),
      backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'],
      borderWidth: 0,
      hoverOffset: 10
    }]
  };
});

const perfOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  cutout: '80%'
};

const getPerfColor = (label) => {
  const colors = { 'Excellent': '#10b981', 'Good': '#3b82f6', 'Average': '#f59e0b', 'Needs Improvement': '#ef4444' };
  return colors[label];
};

onMounted(async () => {
  try {
    const [dashRes, matRes, schedRes] = await Promise.all([
      api.get('/dashboard'),
      api.get('/materials'),
      api.get('/schedule')
    ]);
    stats.value = dashRes.data.stats;
    todos.value = matRes.data;
    schedule.value = schedRes.data;
  } catch (error) {
    console.error('Error fetching teacher data:', error);
  }
});
</script>

<style scoped>
.teacher-dashboard {
  padding: 0;
}

.main-layout {
  display: flex;
  gap: 2rem;
}

.dashboard-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.welcome h1 { font-size: 1.75rem; margin-bottom: 0.25rem; }
.welcome p { color: var(--text-muted); }

.header-actions { display: flex; gap: 1rem; }

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.25rem;
}

.stat-card {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-info h3 { font-size: 1.5rem; margin-bottom: 2px; }
.stat-info p { font-size: 0.85rem; color: var(--text-muted); }

.text-link {
  background: none;
  color: var(--primary);
  font-size: 0.8rem;
  font-weight: 700;
  padding: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

/* Courses */
.courses-section {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-header h3 { font-size: 1.1rem; }

.courses-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.25rem;
}

.course-card {
  padding: 0;
  overflow: hidden;
}

.course-thumb {
  height: 120px;
  position: relative;
}

.course-thumb img {
  width: 100%;
  height: 100%;
  object-fit: crop;
}

.course-tag {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(255, 255, 255, 0.9);
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--primary-dark);
}

.course-details {
  padding: 1rem;
}

.course-details h4 { font-size: 0.95rem; margin-bottom: 2px; }
.course-details p { font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.75rem; }

.course-meta {
  font-size: 0.75rem;
  color: var(--text-muted);
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.course-progress .progress-info {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  font-weight: 600;
  margin-bottom: 4px;
}

.course-progress .progress-bar {
  height: 6px;
  background: var(--bg-main);
  border-radius: 10px;
}

.course-progress .progress {
  height: 100%;
  background: var(--primary);
  border-radius: 10px;
}

/* Performance & Assignments */
.bottom-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.perf-chart-wrapper {
  height: 180px;
  position: relative;
  margin: 1rem 0;
}

.chart-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.chart-center h2 { font-size: 1.5rem; margin: 0; }
.chart-center p { font-size: 0.75rem; color: var(--text-muted); margin: 0; }

.perf-legend {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.perf-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
}

.perf-item .dot { width: 8px; height: 8px; border-radius: 50%; }
.perf-item .val { margin-left: auto; font-weight: 600; }

.outline-btn { width: 100%; background: none; border: 1px solid var(--primary); color: var(--primary); }

.assignment-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin: 1rem 0;
}

.task-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--border-color);
}

.task-info h4 { font-size: 0.9rem; margin-bottom: 2px; }
.task-info p { font-size: 0.75rem; color: var(--text-muted); margin: 0; }

.task-meta { text-align: right; }
.task-meta .status { display: block; font-size: 0.7rem; font-weight: 700; color: #10b981; }
.task-meta .score { font-size: 0.85rem; font-weight: 600; }

.ghost-btn { width: 100%; background: #F0F9F9; color: var(--primary); }

/* Sidebar */
.dashboard-sidebar {
  width: 320px;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.date-text { font-size: 0.85rem; color: var(--text-muted); }

.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin: 1rem 0;
}

.sched-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 12px;
  border-radius: 12px;
  background: var(--bg-main);
  position: relative;
  transition: all 0.3s ease;
}

.sched-item:hover {
  transform: translateX(5px);
}

.sched-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 12px;
}

.notif-btn {
  background: none;
  border: 1px solid var(--border-color);
  padding: 6px;
  color: var(--text-muted);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notif-btn.active {
  background: var(--primary);
  color: white;
  border-color: var(--primary);
}

.sched-item.live { border-left: 4px solid #ef4444; }
.sched-item.upcoming { border-left: 4px solid var(--primary); }

.time-box .time { font-size: 0.8rem; font-weight: 700; color: var(--primary-dark); }
.sched-info h4 { font-size: 0.85rem; margin-bottom: 2px; }
.sched-info p { font-size: 0.75rem; color: var(--text-muted); margin: 0; }

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary);
}

.live .status-dot { background: #ef4444; box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.1); }

.todo-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin: 1rem 0;
}

.todo-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.todo-check {
  width: 36px;
  height: 36px;
  background: #F0F4F4;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary);
}

.todo-info h4 { font-size: 0.85rem; margin: 0; }
.todo-info p { font-size: 0.75rem; color: var(--text-muted); margin: 0; }

.due-tag {
  margin-left: auto;
  font-size: 0.7rem;
  font-weight: 700;
}

.due-today { color: #ef4444; }
.due-tomorrow { color: #f59e0b; }

.quick-actions h3 { font-size: 1.1rem; margin-bottom: 1rem; }
.actions-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.action-btn {
  background: var(--white);
  border: 1px solid var(--border-color);
  padding: 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  border-radius: 16px;
}

.action-btn:hover { border-color: var(--primary); background: #F0F9F9; }

.a-icon {
  width: 40px;
  height: 40px;
  background: #F8FAFA;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary);
}

.action-btn span { font-size: 0.75rem; font-weight: 700; text-align: center; }

@media (max-width: 1400px) {
  .main-layout { flex-direction: column; }
  .dashboard-sidebar { width: 100%; display: grid; grid-template-columns: 1fr 1fr; }
  .quick-actions { grid-column: span 2; }
}

@media (max-width: 1024px) {
  .stats-grid, .courses-grid { grid-template-columns: 1fr 1fr; }
  .dashboard-sidebar { grid-template-columns: 1fr; }
  .quick-actions { grid-column: span 1; }
}
</style>
