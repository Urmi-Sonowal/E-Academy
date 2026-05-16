<template>
  <div class="app-container" :class="{ 'is-auth': isLoggedIn }">
    <!-- Sidebar -->
    <nav v-if="isLoggedIn" class="sidebar">
      <div class="logo">
        <img src="/src/assets/logo.png" alt="Logo" class="logo-img" />
        <div class="logo-text">
          <span>E-Academy</span>
          <p>Learn. Grow. Succeed.</p>
        </div>
      </div>
      
      <div class="nav-groups">
        <div class="nav-group">
          <p class="group-title">Main Menu</p>
          <router-link :to="dashboardRoute" class="nav-item">
            <LayoutDashboard :size="20" />
            <span>Dashboard</span>
          </router-link>
          <router-link to="/materials" class="nav-item">
            <BookOpen :size="20" />
            <span>Materials</span>
          </router-link>
          <router-link to="/schedule" class="nav-item">
            <Calendar :size="20" />
            <span>Schedule</span>
          </router-link>
          <router-link v-if="userRole === 'student'" to="/tests" class="nav-item">
            <ShieldCheck :size="20" />
            <span>Mock Tests</span>
          </router-link>
          <router-link v-if="userRole === 'student'" to="/notifications" class="nav-item">
            <Bell :size="20" />
            <span>Notifications</span>
          </router-link>
        </div>

        <div v-if="userRole === 'admin'" class="nav-group">
          <p class="group-title">Administration</p>
          <a href="#" class="nav-item">
            <Users :size="20" />
            <span>Users</span>
          </a>
          <a href="#" class="nav-item">
            <ShieldCheck :size="20" />
            <span>Teachers</span>
          </a>
          <a href="#" class="nav-item">
            <Settings :size="20" />
            <span>System Settings</span>
          </a>
        </div>
      </div>

      <div class="sidebar-footer">
        <div class="upgrade-card">
          <div class="u-icon"><ShieldCheck :size="20" /></div>
          <h3>{{ userRole === 'student' ? 'Upgrade to Pro' : 'You\'re in Control' }}</h3>
          <p>{{ userRole === 'student' ? 'Get access to 500+ mock tests and 1-on-1 sessions.' : 'Manage the platform and empower learning for all.' }}</p>
          <button class="upgrade-btn">{{ userRole === 'student' ? 'Upgrade Now' : 'View System Report' }}</button>
        </div>
        <button @click="handleLogout" class="logout-btn">
          <LogOut :size="20" />
          <span>Logout</span>
        </button>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="main-content" :class="{ 'no-sidebar': !isLoggedIn, 'no-topbar': isDashboard }">
      <header v-if="isLoggedIn && !isDashboard" class="top-bar">
        <div class="search-box">
          <Search :size="18" />
          <input type="text" placeholder="Search for users, courses, reports..." />
        </div>
        <div class="top-actions">
          <button class="icon-btn">
            <Bell :size="20" />
            <span class="badge-dot">5</span>
          </button>
          <button class="icon-btn">
            <MessageSquare :size="20" />
            <span class="badge-dot">2</span>
          </button>
          <div class="user-pill">
            <img :src="`https://ui-avatars.com/api/?name=${userName}&background=random`" alt="Avatar" />
            <div class="u-info">
              <span class="u-name">{{ userName }}</span>
              <span class="u-role">{{ userRoleLabel }}</span>
            </div>
            <ChevronDown :size="16" />
          </div>
        </div>
      </header>

      <div class="content-wrapper" :class="{ 'auth-view': !isLoggedIn }">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { 
  LayoutDashboard, BookOpen, Calendar, Search, Bell, 
  MessageSquare, Users, ShieldCheck, Settings, LogOut, 
  ChevronDown 
} from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();

const isLoggedIn = ref(localStorage.getItem('isLoggedIn') === 'true');
const userRole = ref(localStorage.getItem('userRole'));

// Watch for route changes to update auth state (since we use localStorage for this demo)
watch(() => route.path, () => {
  isLoggedIn.value = localStorage.getItem('isLoggedIn') === 'true';
  userRole.value = localStorage.getItem('userRole');
});

const dashboardRoute = computed(() => {
  if (userRole.value === 'admin') return '/admin';
  if (userRole.value === 'teacher') return '/teacher';
  return '/';
});

const isDashboard = computed(() => {
  const dashboards = ['/', '/admin', '/teacher'];
  return dashboards.includes(route.path);
});

const userName = computed(() => {
  if (userRole.value === 'admin') return 'Admin User';
  if (userRole.value === 'teacher') return 'Dr. Priya Sharma';
  return 'Sarah Connor';
});

const userRoleLabel = computed(() => {
  if (userRole.value === 'admin') return 'Super Administrator';
  if (userRole.value === 'teacher') return 'Senior Teacher';
  return 'NEET Aspirant';
});

const handleLogout = () => {
  localStorage.removeItem('isLoggedIn');
  localStorage.removeItem('userRole');
  isLoggedIn.value = false;
  router.push('/login');
};
</script>

<style scoped>
.app-container {
  display: flex;
  min-height: 100vh;
  width: 100%;
}

.sidebar {
  width: 280px;
  background: var(--sidebar-bg);
  display: flex;
  flex-direction: column;
  padding: 2rem 1.5rem;
  position: fixed;
  height: 100vh;
  z-index: 100;
  color: white;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 3rem;
  padding: 0 0.5rem;
}

.logo-img {
  width: 44px;
  height: 44px;
  object-fit: contain;
  border-radius: 12px;
}

.logo-text span {
  display: block;
  font-size: 1.2rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.logo-text p {
  font-size: 0.7rem;
  opacity: 0.6;
  margin-top: -2px;
}

.nav-groups {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.group-title {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  opacity: 0.4;
  font-weight: 700;
  margin-bottom: 1rem;
  padding: 0 0.5rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 12px;
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  transition: all 0.3s ease;
  margin-bottom: 4px;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: white;
}

.nav-item.router-link-active {
  background: var(--primary);
  color: white;
  box-shadow: 0 4px 12px rgba(44, 106, 116, 0.2);
}

.sidebar-footer {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.upgrade-card {
  background: rgba(255, 255, 255, 0.05);
  padding: 1.25rem;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.u-icon {
  width: 36px;
  height: 36px;
  background: var(--accent);
  color: var(--primary-dark);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.75rem;
}

.upgrade-card h3 {
  color: white;
  font-size: 0.9rem;
  margin-bottom: 4px;
}

.upgrade-card p {
  font-size: 0.75rem;
  opacity: 0.6;
  margin-bottom: 1rem;
}

.upgrade-btn {
  width: 100%;
  padding: 0.6rem;
  font-size: 0.8rem;
  background: white;
  color: var(--primary-dark);
}

.logout-btn {
  background: none;
  color: rgba(255, 255, 255, 0.6);
  justify-content: flex-start;
  padding: 12px;
}

.logout-btn:hover {
  color: #ff4d4d;
}

.main-content {
  margin-left: 280px;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  transition: all 0.3s ease;
}

.main-content.no-sidebar {
  margin-left: 0;
}

.top-bar {
  height: 80px;
  padding: 0 3rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(240, 247, 247, 0.8);
  backdrop-filter: blur(12px);
  position: sticky;
  top: 0;
  z-index: 90;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--white);
  padding: 0.8rem 1.5rem;
  border-radius: 16px;
  width: 460px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.02);
  border: 1px solid var(--border-color);
}

.search-box input {
  border: none;
  outline: none;
  width: 100%;
  font-family: inherit;
  font-size: 0.9rem;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.icon-btn {
  background: var(--white);
  color: var(--text-main);
  width: 44px;
  height: 44px;
  border-radius: 12px;
  position: relative;
  border: 1px solid var(--border-color);
}

.badge-dot {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #ff4d4d;
  color: white;
  font-size: 0.7rem;
  font-weight: 700;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--white);
}

.user-pill {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 12px 6px 6px;
  background: var(--white);
  border: 1px solid var(--border-color);
  border-radius: 50px;
  cursor: pointer;
  margin-left: 1rem;
}

.user-pill img {
  width: 36px;
  height: 36px;
  border-radius: 50%;
}

.u-info {
  display: flex;
  flex-direction: column;
}

.u-name {
  font-size: 0.85rem;
  font-weight: 700;
}

.u-role {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.content-wrapper {
  padding: 2rem 3rem;
  flex: 1;
}

.content-wrapper.auth-view {
  padding: 0;
}

.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

@media (max-width: 1200px) {
  .sidebar { width: 80px; padding: 2rem 1rem; }
  .logo-text, .group-title, .nav-item span, .sidebar-footer .upgrade-card, .sidebar-footer .logout-btn span { display: none; }
  .main-content { margin-left: 80px; }
  .search-box { width: 300px; }
  .nav-item { justify-content: center; }
}

@media (max-width: 768px) {
  .sidebar { display: none; }
  .main-content { margin-left: 0; }
  .top-bar { padding: 0 1rem; }
  .search-box { display: none; }
}
</style>
