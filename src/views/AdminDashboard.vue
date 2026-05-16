<template>
  <div class="admin-dashboard">
    <div class="dashboard-header">
      <div class="welcome">
        <h1>Welcome back, Admin! 👋</h1>
        <p>Here's an overview of the platform.</p>
      </div>
      <div class="header-actions">
        <select class="time-filter glass-card">
          <option>This Month</option>
          <option>Last Month</option>
          <option>This Year</option>
        </select>
        <button class="primary"><Plus :size="18" /> Add New Course</button>
      </div>
    </div>

    <!-- Stats Row -->
    <div class="stats-grid">
      <div class="glass-card stat-card" v-for="stat in mainStats" :key="stat.label">
        <div class="stat-icon" :style="{ background: stat.bg, color: stat.color }">
          <component :is="stat.icon" :size="24" />
        </div>
        <div class="stat-info">
          <h3>{{ stat.value }}</h3>
          <p>{{ stat.label }}</p>
        </div>
        <button class="icon-link"><ChevronRight :size="18" /></button>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="charts-grid">
      <div class="glass-card chart-container">
        <div class="chart-header">
          <h3>User Role Distribution</h3>
          <button class="text-btn">View All</button>
        </div>
        <div class="pie-chart-wrapper">
          <Pie :data="roleData" :options="chartOptions" />
          <div class="chart-overlay">
            <h2>10,386</h2>
            <p>Total Users</p>
          </div>
        </div>
        <div class="chart-legend">
          <div v-for="role in stats?.admin?.roleDistribution" :key="role.label" class="legend-item">
            <span class="dot" :style="{ background: getRoleColor(role.label) }"></span>
            <span class="label">{{ role.label }}</span>
            <span class="value">{{ role.value.toLocaleString() }} ({{ role.percentage }}%)</span>
          </div>
        </div>
      </div>

      <div class="glass-card table-container">
        <div class="chart-header">
          <h3>Recent Registrations</h3>
          <button class="text-btn">View All</button>
        </div>
        <div class="registrations-list">
          <div v-for="user in recentUsers" :key="user.email" class="reg-item">
            <img :src="`https://ui-avatars.com/api/?name=${user.name}&background=random`" alt="User" />
            <div class="user-info">
              <h4>{{ user.name }}</h4>
              <p>{{ user.email }}</p>
            </div>
            <span class="badge" :class="`badge-${user.role.toLowerCase()}`">{{ user.role }}</span>
            <span class="time">{{ user.time }}</span>
          </div>
        </div>
      </div>

      <div class="glass-card status-container">
        <div class="chart-header">
          <h3>System Status</h3>
          <button class="text-btn">Details</button>
        </div>
        <div class="status-list">
          <div v-for="(status, key) in stats?.admin?.systemStatus" :key="key" class="status-item">
            <div class="status-info">
              <CheckCircle v-if="status === 'Operational' || status === 'Healthy' || status === 'Up to date' || status === 'Active'" :size="18" color="#10b981" />
              <AlertCircle v-else :size="18" color="#f59e0b" />
              <span>{{ formatKey(key) }}</span>
            </div>
            <div v-if="key === 'storage'" class="progress-bar">
              <div class="progress" :style="{ width: status + '%' }"></div>
              <span>{{ status }}%</span>
            </div>
            <span v-else class="status-value" :class="{ 'text-success': isGoodStatus(status) }">{{ status }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Platform Overview Row -->
    <div class="overview-grid">
      <div class="glass-card platform-stats">
        <div class="chart-header">
          <h3>Platform Overview</h3>
        </div>
        <div class="overview-list">
          <div v-for="item in stats?.admin?.platformOverview" :key="item.label" class="overview-item">
            <div class="overview-icon">
              <Users v-if="item.label.includes('Users')" :size="20" />
              <BookOpen v-else-if="item.label.includes('Courses')" :size="20" />
              <Video v-else-if="item.label.includes('Classes')" :size="20" />
              <FileText v-else :size="20" />
            </div>
            <div class="overview-details">
              <h4>{{ item.label }}</h4>
              <div class="ov-value">
                <span>{{ item.value }}</span>
                <span class="trend text-success"><TrendingUp :size="14" /> +{{ item.trend }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="glass-card announcements-container">
        <div class="chart-header">
          <h3>Recent Announcements</h3>
          <button class="text-btn">View All</button>
        </div>
        <div class="announcements-list">
          <div v-for="ann in announcements" :key="ann.id" class="ann-item">
            <div class="ann-icon"><Megaphone :size="18" /></div>
            <div class="ann-content">
              <h4>{{ ann.title }}</h4>
              <p>{{ ann.text }}</p>
              <span>{{ ann.time }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../api';
import { 
  Users, BookOpen, ShieldCheck, TrendingUp, ChevronRight, 
  Plus, CheckCircle, AlertCircle, Video, FileText, Megaphone 
} from 'lucide-vue-next';
import { Pie } from 'vue-chartjs';
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement, CategoryScale } from 'chart.js';

ChartJS.register(Title, Tooltip, Legend, ArcElement, CategoryScale);

const stats = ref(null);
const announcements = ref([
  { id: 1, title: 'System Maintenance', text: 'System maintenance scheduled on 25th May from 1:00 AM to 3:00 AM.', time: '2 hours ago' },
  { id: 2, title: 'New Feature Released', text: "We've added new analytics reports. Check them out now!", time: '1 day ago' },
  { id: 3, title: 'Holiday Notice', text: 'There will be no live classes on 25th May on account of public holiday.', time: '2 days ago' }
]);

const recentUsers = ref([
  { name: 'Riya Sharma', email: 'riya.sharma@email.com', role: 'Student', time: '2 hours ago' },
  { name: 'Amit Verma', email: 'amit.verma@email.com', role: 'Student', time: '5 hours ago' },
  { name: 'Dr. Priya Mehta', email: 'priya.mehta@email.com', role: 'Teacher', time: '1 day ago' },
  { name: 'Rahul Singh', email: 'rahul.singh@email.com', role: 'Student', time: '1 day ago' }
]);

const mainStats = computed(() => [
  { label: 'Total Users', value: stats.value?.admin?.totalUsers?.toLocaleString() || '0', icon: Users, bg: '#E0F2F2', color: '#008080' },
  { label: 'Total Courses', value: stats.value?.admin?.totalCourses || '0', icon: BookOpen, bg: '#F2E0F2', color: '#800080' },
  { label: 'Total Teachers', value: stats.value?.admin?.totalTeachers || '0', icon: ShieldCheck, bg: '#E0F2E0', color: '#008000' },
  { label: 'Total Students', value: stats.value?.admin?.totalStudents?.toLocaleString() || '0', icon: Users, bg: '#E0E0F2', color: '#000080' }
]);

const roleData = computed(() => {
  if (!stats.value?.admin?.roleDistribution) return { labels: [], datasets: [] };
  const dist = stats.value.admin.roleDistribution;
  return {
    labels: dist.map(d => d.label),
    datasets: [{
      data: dist.map(d => d.value),
      backgroundColor: ['#008080', '#5DA9B0', '#004D4D'],
      borderWidth: 0,
      hoverOffset: 10
    }]
  };
});

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false }
  },
  cutout: '75%'
};

const getRoleColor = (label) => {
  if (label === 'Students') return '#008080';
  if (label === 'Teachers') return '#5DA9B0';
  return '#004D4D';
};

const formatKey = (key) => {
  return key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1');
};

const isGoodStatus = (status) => {
  return ['Operational', 'Healthy', 'Up to date', 'Active'].includes(status);
};

onMounted(async () => {
  try {
    const response = await api.get('/dashboard');
    stats.value = response.data.stats;
  } catch (error) {
    console.error('Error fetching admin data:', error);
  }
});
</script>

<style scoped>
.admin-dashboard {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.welcome h1 {
  font-size: 1.75rem;
  margin-bottom: 0.25rem;
}

.welcome p {
  color: var(--text-muted);
}

.header-actions {
  display: flex;
  gap: 1rem;
}

.time-filter {
  padding: 0.6rem 1rem;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  font-weight: 600;
  outline: none;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.25rem;
}

.stat-icon {
  width: 54px;
  height: 54px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-info h3 {
  font-size: 1.5rem;
  margin-bottom: 2px;
}

.stat-info p {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.icon-link {
  margin-left: auto;
  background: none;
  color: var(--text-muted);
  padding: 4px;
}

/* Charts & Tables */
.charts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 1.5rem;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.chart-header h3 {
  font-size: 1.1rem;
}

.text-btn {
  background: none;
  color: var(--primary);
  font-size: 0.85rem;
  padding: 0;
}

.pie-chart-wrapper {
  height: 200px;
  position: relative;
  margin-bottom: 1.5rem;
}

.chart-overlay {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.chart-overlay h2 {
  font-size: 1.5rem;
  margin: 0;
}

.chart-overlay p {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin: 0;
}

.chart-legend {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.legend-item {
  display: flex;
  align-items: center;
  font-size: 0.85rem;
}

.legend-item .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 8px;
}

.legend-item .label {
  color: var(--text-muted);
  margin-right: 8px;
}

.legend-item .value {
  margin-left: auto;
  font-weight: 600;
}

/* Registrations */
.registrations-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.reg-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--border-color);
}

.reg-item:last-child {
  border-bottom: none;
}

.reg-item img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}

.reg-item .user-info h4 {
  font-size: 0.9rem;
  margin: 0;
}

.reg-item .user-info p {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin: 0;
}

.reg-item .badge {
  margin-left: auto;
}

.reg-item .time {
  font-size: 0.75rem;
  color: var(--text-muted);
  width: 80px;
  text-align: right;
}

.badge-student { background: #E0F2F2; color: #008080; }
.badge-teacher { background: #F2F2E0; color: #808000; }

/* Status */
.status-list {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-info {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.9rem;
  font-weight: 500;
}

.status-value {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-muted);
}

.text-success { color: #10b981; }

.progress-bar {
  width: 100px;
  height: 8px;
  background: var(--bg-main);
  border-radius: 10px;
  position: relative;
}

.progress {
  height: 100%;
  background: var(--primary);
  border-radius: 10px;
}

.progress-bar span {
  position: absolute;
  right: -35px;
  top: -5px;
  font-size: 0.75rem;
  font-weight: 600;
}

/* Overview */
.overview-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 1.5rem;
}

.overview-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.overview-item {
  display: flex;
  gap: 1.25rem;
  padding: 1rem;
  background: #F8FAFA;
  border-radius: 16px;
}

.overview-icon {
  width: 44px;
  height: 44px;
  background: var(--white);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary);
}

.overview-details h4 {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.ov-value {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ov-value span:first-child {
  font-size: 1.25rem;
  font-weight: 700;
}

.trend {
  font-size: 0.75rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 2px;
}

/* Announcements */
.announcements-list {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.ann-item {
  display: flex;
  gap: 1rem;
}

.ann-icon {
  width: 36px;
  height: 36px;
  background: #F0F4F4;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary);
}

.ann-content h4 {
  font-size: 0.9rem;
  margin-bottom: 2px;
}

.ann-content p {
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.ann-content span {
  font-size: 0.7rem;
  opacity: 0.6;
}

@media (max-width: 1200px) {
  .charts-grid {
    grid-template-columns: 1fr 1fr;
  }
  .overview-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
  .overview-list {
    grid-template-columns: 1fr;
  }
}
</style>
