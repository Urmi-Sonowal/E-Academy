<template>
  <div class="materials">
    <header class="page-header">
      <h1>Study Materials</h1>
      <p>Access and manage your library of resources.</p>
    </header>

    <div class="filter-bar glass-card">
      <div class="filter-group">
        <label>Subject</label>
        <select v-model="filterSubject">
          <option value="All">All Subjects</option>
          <option value="Physics">Physics</option>
          <option value="Math">Math</option>
          <option value="History">History</option>
        </select>
      </div>
      <button class="upload-btn">
        <Upload :size="18" />
        <span>Upload Content</span>
      </button>
    </div>

    <div class="materials-grid">
      <div v-for="item in filteredMaterials" :key="item.id" class="glass-card material-card">
        <div class="material-type">
          <FileText v-if="item.type === 'PDF'" :size="32" color="#5DA9B0" />
          <PlayCircle v-else-if="item.type === 'Video'" :size="32" color="#5DA9B0" />
          <AlignLeft v-else :size="32" color="#5DA9B0" />
        </div>
        <div class="material-info">
          <h3>{{ item.title }}</h3>
          <p class="category">{{ item.category }} • {{ item.type }}</p>
          <div class="card-footer">
            <span class="date">{{ item.date }}</span>
            <button class="icon-btn"><Download :size="18" /></button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import api from '../api';
import { FileText, PlayCircle, AlignLeft, Download, Upload } from 'lucide-vue-next';

const materials = ref([]);
const filterSubject = ref('All');

onMounted(async () => {
  try {
    const response = await api.get('/materials');
    materials.value = response.data;
  } catch (error) {
    console.error('Error fetching materials:', error);
  }
});

const filteredMaterials = computed(() => {
  if (filterSubject.value === 'All') return materials.value;
  return materials.value.filter(m => m.category === filterSubject.value);
});
</script>

<style scoped>
.page-header {
  margin-bottom: 2rem;
}

.filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem 2rem;
  margin-bottom: 2rem;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.filter-group label {
  font-weight: 600;
  font-size: 0.9rem;
}

.filter-group select {
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid var(--accent-light);
  background: white;
  font-family: inherit;
  outline: none;
}

.upload-btn {
  display: flex;
  align-items: center;
  gap: 8px;
}

.materials-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.material-card {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.5rem;
  transition: transform 0.3s ease;
}

.material-card:hover {
  transform: translateY(-5px);
}

.material-type {
  width: 64px;
  height: 64px;
  background: var(--bg-light);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.material-info h3 {
  font-size: 1.1rem;
  margin-bottom: 0.3rem;
}

.material-info .category {
  font-size: 0.85rem;
  opacity: 0.6;
  margin-bottom: 1rem;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid var(--accent-light);
  padding-top: 1rem;
}

.date {
  font-size: 0.8rem;
  opacity: 0.5;
}

.icon-btn {
  background: none;
  border: none;
  color: var(--primary);
  padding: 4px;
  box-shadow: none;
}

.icon-btn:hover {
  color: var(--primary-dark);
  background: var(--bg-light);
  transform: none;
}
</style>
