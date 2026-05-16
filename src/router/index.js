import { createRouter, createWebHistory } from 'vue-router';
import Dashboard from '../views/Dashboard.vue';
import Materials from '../views/Materials.vue';
import Schedule from '../views/Schedule.vue';
import Login from '../views/Login.vue';
import AdminDashboard from '../views/AdminDashboard.vue';
import TeacherDashboard from '../views/TeacherDashboard.vue';

const routes = [
    {
        path: '/login',
        name: 'Login',
        component: Login,
        meta: { guest: true }
    },
    {
        path: '/',
        name: 'Dashboard',
        component: Dashboard,
        meta: { requiresAuth: true, role: 'student' }
    },
    {
        path: '/admin',
        name: 'AdminDashboard',
        component: AdminDashboard,
        meta: { requiresAuth: true, role: 'admin' }
    },
    {
        path: '/teacher',
        name: 'TeacherDashboard',
        component: TeacherDashboard,
        meta: { requiresAuth: true, role: 'teacher' }
    },
    {
        path: '/materials',
        name: 'Materials',
        component: Materials,
        meta: { requiresAuth: true }
    },
    {
        path: '/schedule',
        name: 'Schedule',
        component: Schedule,
        meta: { requiresAuth: true }
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes
});

router.beforeEach((to, from, next) => {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userRole = localStorage.getItem('userRole');

    if (to.meta.requiresAuth && !isLoggedIn) {
        next('/login');
    } else if (to.meta.guest && isLoggedIn) {
        if (userRole === 'admin') next('/admin');
        else if (userRole === 'teacher') next('/teacher');
        else next('/');
    } else {
        next();
    }
});

export default router;

