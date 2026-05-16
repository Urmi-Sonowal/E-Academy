<template>
  <div class="student-dashboard">
    <!-- Header: Search & Profile -->
    <header class="dashboard-header">
      <div class="search-bar glass-card">
        <Search :size="20" class="search-icon" />
        <input type="text" placeholder="Search courses, materials, tests..." />
      </div>
      <div class="header-actions">
        <button @click="toggleDarkMode" class="icon-btn glass-card">
          <Moon v-if="!isDarkMode" :size="20" />
          <Sun v-else :size="20" />
        </button>
        <div class="notification-pill glass-card">
          <Bell :size="20" />
          <span class="badge">3</span>
        </div>
        <div class="profile-pill glass-card">
          <img src="https://ui-avatars.com/api/?name=Sarah+Connor&background=008080&color=fff" alt="Profile" />
          <div class="profile-info">
            <h4>Sarah Connor</h4>
            <span>NEET Aspirant</span>
          </div>
          <ChevronDown :size="16" />
        </div>
      </div>
    </header>

    <div class="main-content">
      <!-- Left Column -->
      <div class="content-left">
        <!-- Welcome Section -->
        <section class="welcome-banner">
          <div class="banner-text">
            <h1>Welcome back, Sarah! 👋</h1>
            <p>You have completed 75% of your weekly targets. Keep it up!</p>
            <button class="primary ghost-btn">View My Goals</button>
          </div>
          <div class="banner-img">
            <img src="https://img.freepik.com/free-vector/online-certification-concept_23-2148575662.jpg" alt="Study" />
          </div>
        </section>

        <!-- Stats Row -->
        <div class="stats-grid">
          <div class="glass-card stat-card" v-for="stat in topStats" :key="stat.label">
            <div class="stat-icon" :style="{ background: stat.bg, color: stat.color }">
              <component :is="stat.icon" :size="24" />
            </div>
            <div class="stat-details">
              <h3>{{ stat.value }}</h3>
              <p>{{ stat.label }}</p>
            </div>
            <div class="stat-trend" :class="stat.trend > 0 ? 'up' : 'down'">
              <TrendingUp v-if="stat.trend > 0" :size="14" />
              <TrendingDown v-else :size="14" />
              {{ Math.abs(stat.trend) }}%
            </div>
          </div>
        </div>

        <!-- Progress Tracker & Live Session -->
        <div class="middle-grid">
          <div class="glass-card progress-card">
            <div class="card-header">
              <h3>Subject-wise Progress</h3>
              <button class="text-btn">View Details</button>
            </div>
            <div class="progress-list">
              <div v-for="item in stats?.student?.progress" :key="item.subject" class="progress-item">
                <div class="p-info">
                  <span>{{ item.subject }}</span>
                  <span>{{ item.progress }}%</span>
                </div>
                <div class="p-bar">
                  <div class="p-fill" :style="{ width: item.progress + '%', background: item.color }"></div>
                </div>
              </div>
            </div>
          </div>

          <div class="glass-card live-card">
            <div class="live-badge">LIVE SESSION</div>
            <h3>NEET Biology Prep</h3>
            <p>Dr. Priya is discussing "Cell Structure" now.</p>
            <div class="live-meta">
              <span><Users :size="14" /> 124+ Students Joined</span>
            </div>
            <button class="primary join-btn">Join Now <ArrowRight :size="18" /></button>
          </div>
        </div>

        <!-- Continue Learning -->
        <section class="learning-section">
          <div class="card-header">
            <h3>Continue Learning</h3>
            <button class="text-btn">Explore All</button>
          </div>
          <div class="course-cards">
            <div v-for="course in courses" :key="course.id" class="glass-card course-item">
              <div class="course-thumb">
                <img :src="course.image" alt="Course" />
                <div class="play-btn"><Play :size="20" fill="white" /></div>
              </div>
              <div class="course-content">
                <h4>{{ course.title }}</h4>
                <p>{{ course.topic }}</p>
                <div class="course-progress">
                  <div class="mini-bar"><div class="mini-fill" :style="{ width: course.progress + '%' }"></div></div>
                  <span>{{ course.progress }}%</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- System Activity (Workflow) -->
        <section class="glass-card activity-card">
          <div class="card-header">
            <h3>System Activity</h3>
            <div class="workflow-tags">
              <span class="w-tag admin">Admin</span>
              <span class="w-tag teacher">Teacher</span>
              <span class="w-tag student">Student</span>
            </div>
          </div>
          <div class="activity-timeline">
            <div v-for="act in stats?.student?.activity" :key="act.id" class="activity-item" :class="act.type">
              <div class="activity-dot"></div>
              <div class="activity-content">
                <p>{{ act.text }}</p>
                <span>{{ act.time }}</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Right Column -->
      <div class="content-right">
        <!-- Daily Goals -->
        <div class="glass-card goal-card">
          <div class="card-header">
            <h3>Daily Goals</h3>
            <button class="icon-btn small"><Plus :size="16" /></button>
          </div>
          <div class="goal-list">
            <div v-for="goal in stats?.student?.dailyGoals" :key="goal.id" class="goal-item">
              <div class="checkbox" :class="{ checked: goal.completed }" @click="goal.completed = !goal.completed">
                <Check v-if="goal.completed" :size="14" />
              </div>
              <span :class="{ completed: goal.completed }">{{ goal.text }}</span>
            </div>
          </div>
        </div>

        <!-- Upcoming Classes -->
        <div class="glass-card upcoming-card">
          <h3>Upcoming Classes</h3>
          <div class="class-list">
            <div v-for="session in schedules" :key="session.id" class="class-item glass-card">
              <div class="class-time">
                <span>{{ session.time.split(' ')[0] }}</span>
                <small>{{ session.time.split(' ')[1] }}</small>
              </div>
              <div class="class-info">
                <h4>{{ session.subject }}</h4>
                <p>{{ session.teacher_name }}</p>
              </div>
              <div class="class-actions">
                <button class="reminder-toggle" @click="toggleReminder(session.id)" :class="{ active: reminders.includes(session.id) }">
                  <Bell :size="16" />
                  <span v-if="!reminders.includes(session.id)">Remind Me</span>
                  <span v-else>Reminder Set</span>
                </button>
                <div class="class-type" :class="session.status.toLowerCase()">
                  {{ session.status }}
                  <span v-if="session.status === 'Upcoming'" class="notif-symbol"></span>
                </div>
              </div>
            </div>
          </div>
          <button class="secondary full-width">View Full Schedule</button>
        </div>

        <!-- Performance / Activity Graph -->
        <div class="glass-card performance-card">
          <h3>Activity Overview</h3>
          <div class="chart-placeholder">
            <BarChart3 :size="48" color="#AEE3E0" />
            <p>Peak activity at 9:00 AM</p>
          </div>
        </div>

        <!-- Leaderboard -->
        <div class="glass-card leaderboard-card">
          <div class="card-header">
            <h3>Leaderboard</h3>
            <span class="rank-pill">#{{ stats?.student?.rank }} Rank</span>
          </div>
          <div class="leader-list">
            <div v-for="n in 3" :key="n" class="leader-item">
              <span class="l-pos">{{ n }}</span>
              <img :src="`https://ui-avatars.com/api/?name=User+${n}&background=random`" alt="User" />
              <div class="l-info">
                <h4>User {{ n }}</h4>
                <p>2,450 Points</p>
              </div>
              <TrendingUp :size="16" color="#10b981" />
            </div>
          </div>
          <button class="text-btn full-width">View Full Leaderboard</button>
        </div>

        <!-- AI Recommendation -->
        <div class="glass-card ai-card">
          <div class="ai-header">
            <Sparkles :size="20" color="#008080" />
            <h3>AI Insights</h3>
          </div>
          <div v-for="rec in stats?.student?.recommendations" :key="rec.subject" class="rec-item">
            <p>You seem weak in <strong>{{ rec.subject }} - {{ rec.topic }}</strong>. {{ rec.reason }}.</p>
            <button class="primary small">Start Practice</button>
          </div>
        </div>

        <!-- Doubt Support -->
        <div class="doubt-support">
          <button class="doubt-btn">
            <MessageSquare :size="24" />
            <div class="btn-text">
              <h4>Ask Doubt</h4>
              <p>Chat with Mentor</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../api';
import { 
  Search, Bell, Moon, Sun, ChevronDown, BookOpen, TrendingUp, TrendingDown,
  Clock, Users, Play, Check, Plus, ArrowRight, BarChart3, Sparkles, MessageSquare
} from 'lucide-vue-next';

const stats = ref(null);
const schedules = ref([]);
const isDarkMode = ref(false);
const reminders = ref([]);

const toggleReminder = (id) => {
  const index = reminders.value.indexOf(id);
  if (index === -1) {
    reminders.value.push(id);
    alert('Reminder set for the class!');
  } else {
    reminders.value.splice(index, 1);
  }
};

const topStats = computed(() => [
  { label: 'Study Hours', value: stats.value?.student?.studyHours || '0', icon: Clock, bg: '#E0F2F2', color: '#008080', trend: 12 },
  { label: 'Courses', value: stats.value?.student?.coursesEnrolled || '0', icon: BookOpen, bg: '#F2E0F2', color: '#800080', trend: 8 },
  { label: 'Attendance', value: (stats.value?.student?.attendance || '0') + '%', icon: Users, bg: '#E0F2E0', color: '#008000', trend: 5 },
  { label: 'Avg Score', value: (stats.value?.student?.avgScore || '0') + '%', icon: TrendingUp, bg: '#E0E0F2', color: '#000080', trend: -2 }
]);

const courses = ref([
  { id: 1, title: 'NEET Biology', topic: 'Cell Structure', progress: 85, image: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=400&h=200&fit=crop' },
  { id: 2, title: 'UPSC Polity', topic: 'Fundamental Rights', progress: 60, image: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=400&h=200&fit=crop' }
]);

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value;
  document.body.classList.toggle('dark-mode');
};

onMounted(async () => {
  try {
    const response = await api.get('/dashboard');
    stats.value = response.data.stats;
    schedules.value = response.data.schedules;
  } catch (error) {
    console.error('Error fetching student dashboard:', error);
  }
});
</script>

<style scoped>
.student-dashboard {
  padding-bottom: 2rem;
}

/* Header */
.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  gap: 2rem;
}

.search-bar {
  flex: 1;
  max-width: 600px;
  display: flex;
  align-items: center;
  padding: 0.75rem 1.5rem;
  gap: 1rem;
}

.search-bar input {
  flex: 1;
  background: none;
  border: none;
  outline: none;
  font-family: inherit;
  font-size: 1rem;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.icon-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
}

.notification-pill {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  color: var(--text-muted);
}

.badge {
  position: absolute;
  top: 8px;
  right: 8px;
  background: #ef4444;
  color: white;
  font-size: 0.65rem;
  font-weight: 700;
  padding: 2px 5px;
  border-radius: 10px;
}

.profile-pill {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.4rem 1rem 0.4rem 0.4rem;
}

.profile-pill img {
  width: 36px;
  height: 36px;
  border-radius: 10px;
}

.profile-info h4 {
  font-size: 0.9rem;
  margin: 0;
}

.profile-info span {
  font-size: 0.75rem;
  color: var(--text-muted);
}

/* Main Layout */
.main-content {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 2rem;
}

.content-left {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.content-right {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* Welcome Banner */
.welcome-banner {
  background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
  border-radius: 24px;
  padding: 2rem 3rem;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  overflow: hidden;
  position: relative;
}

.banner-text h1 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.banner-text p {
  font-size: 1.1rem;
  opacity: 0.9;
  margin-bottom: 1.5rem;
  max-width: 400px;
}

.ghost-btn {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(4px);
}

.banner-img img {
  width: 240px;
  height: auto;
  filter: drop-shadow(0 10px 20px rgba(0,0,0,0.2));
}

/* Stats */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;
}

.stat-card {
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  position: relative;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-details h3 {
  font-size: 1.5rem;
  margin-bottom: 2px;
}

.stat-details p {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.stat-trend {
  position: absolute;
  top: 1rem;
  right: 1rem;
  font-size: 0.75rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 2px;
}

.stat-trend.up { color: #10b981; }
.stat-trend.down { color: #ef4444; }

/* Middle Grid */
.middle-grid {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 1.5rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.progress-list {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.progress-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.p-info {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  font-weight: 600;
}

.p-bar {
  height: 8px;
  background: var(--bg-main);
  border-radius: 10px;
  overflow: hidden;
}

.p-fill {
  height: 100%;
  border-radius: 10px;
  transition: width 1s ease-out;
}

.live-card {
  background: #fff5f5;
  border-color: #feb2b2;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.live-badge {
  background: #ef4444;
  color: white;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 800;
  width: fit-content;
}

.live-card h3 { font-size: 1.25rem; }
.live-card p { font-size: 0.9rem; color: var(--text-muted); }

.live-meta {
  font-size: 0.8rem;
  font-weight: 600;
  color: #ef4444;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: auto;
}

.join-btn {
  margin-top: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

/* Learning Section */
.course-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.course-item {
  padding: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.course-thumb {
  height: 140px;
  position: relative;
}

.course-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.play-btn {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 44px;
  height: 44px;
  background: rgba(44, 106, 116, 0.8);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(4px);
}

.course-content {
  padding: 1.25rem;
}

.course-content h4 { font-size: 1.1rem; margin-bottom: 2px; }
.course-content p { font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1rem; }

.course-progress {
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.8rem;
  font-weight: 700;
}

.mini-bar {
  flex: 1;
  height: 6px;
  background: var(--bg-main);
  border-radius: 10px;
}

.mini-fill {
  height: 100%;
  background: var(--primary);
  border-radius: 10px;
}

/* Activity Tracker (Workflow) */
.workflow-tags {
  display: flex;
  gap: 0.5rem;
}

.w-tag {
  font-size: 0.65rem;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 4px;
}

.w-tag.admin { background: #E0E0F2; color: #000080; }
.w-tag.teacher { background: #F2F2E0; color: #808000; }
.w-tag.student { background: #E0F2F2; color: #008080; }

.activity-timeline {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  position: relative;
  padding-left: 1.5rem;
}

.activity-timeline::before {
  content: '';
  position: absolute;
  left: 3px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--border-color);
}

.activity-item {
  position: relative;
}

.activity-dot {
  position: absolute;
  left: -24px;
  top: 6px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: white;
  border: 2px solid var(--primary);
  z-index: 1;
}

.admin .activity-dot { border-color: #000080; }
.teacher .activity-dot { border-color: #808000; }

.activity-content p {
  font-size: 0.9rem;
  margin-bottom: 2px;
}

.activity-content span {
  font-size: 0.75rem;
  color: var(--text-muted);
}

/* Right Side Styles */
.goal-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.goal-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.9rem;
}

.checkbox {
  width: 20px;
  height: 20px;
  border: 2px solid var(--border-color);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.checkbox.checked {
  background: var(--primary);
  border-color: var(--primary);
  color: white;
}

.completed {
  text-decoration: line-through;
  opacity: 0.5;
}

.class-list {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  margin: 1.5rem 0;
}

.class-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem !important;
}

.class-actions {
  margin-left: auto;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.5rem;
}

.reminder-toggle {
  background: none;
  border: 1px solid var(--border-color);
  padding: 4px 8px;
  font-size: 0.7rem;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  gap: 4px;
}

.reminder-toggle.active {
  background: var(--primary-light);
  color: white;
  border-color: var(--primary-light);
}

.notif-symbol {
  width: 8px;
  height: 8px;
  background: #f59e0b;
  border-radius: 50%;
  display: inline-block;
  margin-left: 4px;
  box-shadow: 0 0 8px #f59e0b;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { transform: scale(0.95); opacity: 0.7; }
  70% { transform: scale(1.1); opacity: 1; }
  100% { transform: scale(0.95); opacity: 0.7; }
}

.class-time {
  text-align: center;
  min-width: 50px;
}

.class-time span {
  display: block;
  font-weight: 700;
  font-size: 1rem;
}

.class-time small {
  font-size: 0.7rem;
  text-transform: uppercase;
  color: var(--text-muted);
}

.class-info h4 { font-size: 0.9rem; margin-bottom: 2px; }
.class-info p { font-size: 0.75rem; color: var(--text-muted); }

.class-type {
  margin-left: auto;
  font-size: 0.7rem;
  font-weight: 800;
  padding: 4px 8px;
  border-radius: 6px;
}

.class-type.live { background: #FFEBEB; color: #ef4444; }
.class-type.upcoming { background: #F0F9F9; color: var(--primary); }

.chart-placeholder {
  height: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #F8FAFA;
  border-radius: 12px;
  margin-top: 1rem;
  gap: 0.5rem;
}

.chart-placeholder p { font-size: 0.75rem; color: var(--text-muted); }

.rank-pill {
  background: var(--accent);
  color: var(--primary-dark);
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 700;
}

.leader-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin: 1rem 0;
}

.leader-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.l-pos { font-weight: 800; width: 20px; opacity: 0.5; }
.leader-item img { width: 32px; height: 32px; border-radius: 50%; }
.l-info h4 { font-size: 0.85rem; margin: 0; }
.l-info p { font-size: 0.7rem; color: var(--text-muted); margin: 0; }

.ai-card {
  background: #F0F9F9;
  border-color: var(--primary-light);
}

.ai-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 1rem;
}

.rec-item p { font-size: 0.85rem; margin-bottom: 1rem; }

.doubt-support {
  margin-top: auto;
}

.doubt-btn {
  width: 100%;
  background: white;
  border: 2px dashed var(--primary-light);
  padding: 1.25rem;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 1rem;
  color: var(--primary);
}

.btn-text { text-align: left; }
.btn-text h4 { font-size: 1rem; margin: 0; }
.btn-text p { font-size: 0.8rem; color: var(--text-muted); margin: 0; }

/* Responsive */
@media (max-width: 1200px) {
  .main-content { grid-template-columns: 1fr; }
  .stats-grid { grid-template-columns: 1fr 1fr; }
}

@media (max-width: 768px) {
  .stats-grid { grid-template-columns: 1fr; }
  .middle-grid { grid-template-columns: 1fr; }
  .course-cards { grid-template-columns: 1fr; }
  .dashboard-header { flex-direction: column; align-items: flex-start; }
  .search-bar { width: 100%; max-width: none; }
}
</style>
