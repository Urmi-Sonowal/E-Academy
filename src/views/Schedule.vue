<template>
  <div class="schedule">
    <header class="page-header">
      <h1>Class Schedule</h1>
      <p>Your upcoming live sessions and class timings.</p>
    </header>

    <div class="schedule-container">
      <div class="glass-card calendar-sidebar">
        <h3>May 2026</h3>
        <div class="calendar-grid">
          <div v-for="d in 31" :key="d" class="day" :class="{ active: d === 14 }">{{ d }}</div>
        </div>
      </div>

      <div class="schedule-list">
        <div v-for="session in schedules" :key="session.id" class="glass-card session-card">
          <div class="time-slot">
            <span class="time">{{ session.time }}</span>
            <div class="divider"></div>
          </div>
          <div class="session-content">
            <div class="session-header">
              <h3>{{ session.subject }}</h3>
              <span class="status-badge" :class="session.status.toLowerCase()">{{ session.status }}</span>
            </div>
            <p class="teacher">by {{ session.teacher }}</p>
            <div class="actions" v-if="session.status === 'Live'">
              <button class="join-btn">Join Now</button>
            </div>
            <div class="actions" v-else>
              <button class="reminder-btn">Set Reminder</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';

const schedules = ref([]);

onMounted(async () => {
  try {
    const response = await api.get('/schedule');
    schedules.value = response.data;
  } catch (error) {
    console.error('Error fetching schedule:', error);
  }
});
</script>

<style scoped>
.page-header {
  margin-bottom: 2rem;
}

.schedule-container {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 2rem;
}

.calendar-sidebar {
  height: fit-content;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  margin-top: 1rem;
}

.day {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.day:hover {
  background: var(--accent-light);
}

.day.active {
  background: var(--primary);
  color: white;
  font-weight: 700;
}

.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.session-card {
  display: flex;
  gap: 2rem;
  padding: 1.5rem;
}

.time-slot {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 80px;
}

.time {
  font-weight: 700;
  color: var(--primary-dark);
  font-size: 0.9rem;
  white-space: nowrap;
}

.divider {
  width: 2px;
  flex: 1;
  background: var(--accent-light);
  margin-top: 10px;
}

.session-content {
  flex: 1;
}

.session-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 700;
}

.status-badge.live {
  background: #FFEBEB;
  color: #FF4D4D;
}

.status-badge.upcoming {
  background: #EBF7FF;
  color: #3AABFF;
}

.teacher {
  font-size: 0.9rem;
  opacity: 0.6;
  margin-bottom: 1.5rem;
}

.join-btn {
  background: var(--primary);
  border: none;
  padding: 8px 24px;
}

.reminder-btn {
  background: white;
  color: var(--primary-dark);
  border: 1px solid var(--primary-dark);
}

@media (max-width: 900px) {
  .schedule-container {
    grid-template-columns: 1fr;
  }
}
</style>
