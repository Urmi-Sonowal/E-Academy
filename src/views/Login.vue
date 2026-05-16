<template>
  <div class="login-container">
    <div class="login-split">
      <!-- Left Side: Welcome -->
      <div class="welcome-section">
        <div class="logo">
          <img src="/src/assets/logo.png" alt="Logo" class="logo-img-login" />
          <div class="logo-text">
            <h2>E-Academy</h2>
            <p>Learn. Grow. Succeed.</p>
          </div>
        </div>
        
        <div class="welcome-content">
          <h1>Welcome to<br/><span>E-Academy</span></h1>
          <p>Your journey to knowledge and success starts here.</p>
          
          <div class="features-list">
            <div class="feature-item">
              <div class="f-icon"><BookOpen :size="20" /></div>
              <div class="f-text">
                <h3>Quality Education</h3>
                <p>Learn from the best anytime, anywhere.</p>
              </div>
            </div>
            <div class="feature-item">
              <div class="f-icon"><TrendingUp :size="20" /></div>
              <div class="f-text">
                <h3>Track Progress</h3>
                <p>Monitor your learning and achievements.</p>
              </div>
            </div>
          </div>
        </div>

        <div class="copyright">
          © 2024 E-Academy. All rights reserved.
        </div>
      </div>

      <!-- Right Side: Login Form -->
      <div class="form-section">
        <div class="form-card animate-fade">
          <div class="form-header">
            <h1>Login to Your Account</h1>
            <p>Select your role for quick access</p>
          </div>

          <div class="quick-roles">
            <div class="role-mini-card" @click="quickLogin('student')">
              <div class="role-icon-sm student"><User :size="18" /></div>
              <span>Student</span>
            </div>
            <div class="role-mini-card" @click="quickLogin('teacher')">
              <div class="role-icon-sm teacher"><Users :size="18" /></div>
              <span>Teacher</span>
            </div>
            <div class="role-mini-card" @click="quickLogin('admin')">
              <div class="role-icon-sm admin"><ShieldCheck :size="18" /></div>
              <span>Admin</span>
            </div>
          </div>

          <div class="method-selector">
            <button 
              class="method-btn" 
              :class="{ active: loginMethod === 'email' }"
              @click="loginMethod = 'email'"
            >
              Email Login
            </button>
            <button 
              class="method-btn" 
              :class="{ active: loginMethod === 'phone' }"
              @click="loginMethod = 'phone'"
            >
              Phone/OTP
            </button>
          </div>

          <!-- Email Form -->
          <form v-if="loginMethod === 'email'" @submit.prevent="handleLogin" class="login-form">
            <div class="input-group">
              <label>Email Address</label>
              <div class="input-wrapper">
                <Mail :size="18" class="i-icon" />
                <input v-model="email" type="email" placeholder="Enter your email" required />
              </div>
            </div>

            <div class="input-group">
              <label>Password</label>
              <div class="input-wrapper">
                <Lock :size="18" class="i-icon" />
                <input v-model="password" type="password" placeholder="Enter your password" required />
              </div>
            </div>

            <div class="form-options">
              <label class="remember-me">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>
              <a href="#" class="forgot-link">Forgot Password?</a>
            </div>

            <button type="submit" class="primary login-btn">
              Log In
            </button>
          </form>

          <!-- Phone OTP Form -->
          <form v-else @submit.prevent="handleVerifyOtp" class="login-form">
            <div class="input-group">
              <label>Phone Number</label>
              <div class="input-wrapper">
                <Phone :size="18" class="i-icon" />
                <input v-model="phone" type="tel" placeholder="Enter your phone number" required :disabled="isOtpSent" />
              </div>
            </div>

            <div v-if="isOtpSent" class="input-group">
              <label>OTP Code</label>
              <div class="input-wrapper">
                <ShieldCheck :size="18" class="i-icon" />
                <input v-model="otp" type="text" placeholder="Enter 6-digit OTP" required />
              </div>
            </div>

            <button v-if="!isOtpSent" type="button" @click="handleSendOtp" class="primary login-btn">
              Send OTP
            </button>
            <button v-else type="submit" class="primary login-btn">
              Verify & Login
            </button>
            
            <button v-if="isOtpSent" type="button" @click="isOtpSent = false" class="text-btn resend-btn">
              Change Phone Number
            </button>
          </form>

          <div class="divider">
            <span>or continue with</span>
          </div>

          <div class="social-login">
            <button type="button" class="secondary social-btn">
              <img src="https://www.google.com/favicon.ico" alt="Google" width="18" />
              Continue with Google
            </button>
            <button type="button" class="secondary social-btn">
              <img src="https://www.microsoft.com/favicon.ico" alt="Microsoft" width="18" />
              Continue with Microsoft
            </button>
          </div>

          <p class="signup-prompt">
            Don't have an account? <a href="#">Sign Up</a>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import { BookOpen, TrendingUp, User, Users, ShieldCheck, Mail, Lock, Phone } from 'lucide-vue-next';

const router = useRouter();
const loginMethod = ref('email');
const email = ref('');
const password = ref('');
const phone = ref('');
const otp = ref('');
const isOtpSent = ref(false);

const quickLogin = (role) => {
  loginMethod.value = 'email';
  if (role === 'admin') {
    email.value = 'admin@eacademy.com';
    password.value = 'admin123';
  } else if (role === 'teacher') {
    email.value = 'priya@eacademy.com';
    password.value = 'teacher123';
  } else {
    email.value = 'student@eacademy.com';
    password.value = 'student123';
  }
};

const handleLogin = async () => {
  try {
    const response = await axios.post('http://localhost:3001/api/auth/login', {
      email: email.value,
      password: password.value
    });
    completeLogin(response.data);
  } catch (error) {
    alert(error.response?.data?.error || 'Login failed.');
  }
};

const handleSendOtp = async () => {
  if (!phone.value) return alert('Please enter phone number');
  try {
    const response = await axios.post('http://localhost:3001/api/auth/send-otp', {
      phone: phone.value
    });
    alert(response.data.message);
    isOtpSent.value = true;
  } catch (error) {
    alert(error.response?.data?.error || 'Failed to send OTP.');
  }
};

const handleVerifyOtp = async () => {
  try {
    const response = await axios.post('http://localhost:3001/api/auth/verify-otp', {
      phone: phone.value,
      otp: otp.value
    });
    completeLogin(response.data);
  } catch (error) {
    alert(error.response?.data?.error || 'Invalid OTP.');
  }
};

const completeLogin = ({ token, user }) => {
  localStorage.setItem('token', token);
  localStorage.setItem('userRole', user.role);
  localStorage.setItem('isLoggedIn', 'true');
  localStorage.setItem('userName', user.name);
  
  if (user.role === 'admin') router.push('/admin');
  else if (user.role === 'teacher') router.push('/teacher');
  else router.push('/');
};
</script>


<style scoped>
.quick-roles {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}

.role-mini-card {
  background: var(--white);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.role-mini-card:hover {
  border-color: var(--primary);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}

.role-icon-sm {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.role-icon-sm.student { background: #E0F2F2; color: #008080; }
.role-icon-sm.teacher { background: #F2F2E0; color: #808000; }
.role-icon-sm.admin { background: #E0E0F2; color: #000080; }

.role-mini-card span {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-main);
}

.method-selector {
  display: flex;
  background: var(--bg-main);
  padding: 4px;
  border-radius: 12px;
  margin-bottom: 2rem;
}

.method-btn {
  flex: 1;
  padding: 0.75rem;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  background: transparent;
  color: var(--text-muted);
}

.method-btn.active {
  background: var(--white);
  color: var(--primary-dark);
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.resend-btn {
  width: 100%;
  margin-top: 0.5rem;
  font-size: 0.8rem;
}

.login-container {
  min-height: 100vh;
  background: var(--bg-main);
  display: flex;
}

.login-split {
  display: flex;
  width: 100%;
}

.welcome-section {
  flex: 1;
  background: linear-gradient(135deg, var(--primary-dark) 0%, #002D2D 100%);
  padding: 4rem;
  color: white;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
}

.welcome-section::after {
  content: '';
  position: absolute;
  top: -20%;
  right: -10%;
  width: 60%;
  height: 60%;
  background: radial-gradient(circle, var(--primary-light) 0%, transparent 70%);
  opacity: 0.1;
  border-radius: 50%;
}

.logo {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.logo-img-login {
  width: 54px;
  height: 54px;
  object-fit: contain;
  background: white;
  border-radius: 14px;
  padding: 4px;
}

.logo-text h2 {
  color: white;
  font-size: 1.25rem;
  margin: 0;
}

.logo-text p {
  font-size: 0.8rem;
  opacity: 0.7;
}

.welcome-content {
  max-width: 480px;
}

.welcome-content h1 {
  color: white;
  font-size: 3.5rem;
  line-height: 1.1;
  margin-bottom: 1.5rem;
}

.welcome-content h1 span {
  color: var(--accent);
}

.welcome-content p {
  font-size: 1.1rem;
  opacity: 0.8;
  margin-bottom: 3rem;
}

.features-list {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.feature-item {
  display: flex;
  gap: 1.25rem;
  align-items: center;
}

.f-icon {
  width: 44px;
  height: 44px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent);
}

.f-text h3 {
  color: white;
  font-size: 1rem;
  margin-bottom: 2px;
}

.f-text p {
  font-size: 0.85rem;
  margin: 0;
  opacity: 0.6;
}

.copyright {
  font-size: 0.85rem;
  opacity: 0.5;
}

/* Form Section */
.form-section {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.form-card {
  width: 100%;
  max-width: 460px;
}

.form-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.form-header h1 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.form-header p {
  color: var(--text-muted);
}

.role-selector {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}

.role-card {
  background: var(--white);
  border: 2px solid var(--border-color);
  border-radius: 16px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.role-card:hover {
  border-color: var(--primary-light);
  transform: translateY(-2px);
}

.role-card.active {
  border-color: var(--primary);
  background: #F0F9F9;
}

.role-icon {
  width: 48px;
  height: 48px;
  background: #F8FAFA;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary);
}

.role-card.active .role-icon {
  background: var(--primary);
  color: white;
}

.role-card span {
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--text-main);
}

.check-dot {
  width: 16px;
  height: 16px;
  border: 2px solid var(--border-color);
  border-radius: 50%;
  position: absolute;
  bottom: 12px;
}

.role-card.active .check-dot {
  background: var(--primary);
  border-color: var(--primary);
  box-shadow: 0 0 0 4px rgba(44, 106, 116, 0.1);
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.input-group label {
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--text-main);
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.i-icon {
  position: absolute;
  left: 1rem;
  color: var(--text-muted);
}

.input-wrapper input {
  width: 100%;
  padding: 0.8rem 1rem 0.8rem 3rem;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  font-family: inherit;
  font-size: 1rem;
  transition: all 0.2s ease;
}

.input-wrapper input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 4px rgba(44, 106, 116, 0.05);
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.forgot-link {
  color: var(--primary);
  text-decoration: none;
  font-weight: 600;
}

.login-btn {
  width: 100%;
  padding: 1rem;
  font-size: 1rem;
}

.divider {
  display: flex;
  align-items: center;
  text-align: center;
  color: var(--text-muted);
  font-size: 0.85rem;
}

.divider::before, .divider::after {
  content: '';
  flex: 1;
  border-bottom: 1px solid var(--border-color);
}

.divider span {
  padding: 0 1rem;
}

.social-login {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.social-btn {
  width: 100%;
  font-size: 0.9rem;
}

.signup-prompt {
  text-align: center;
  font-size: 0.95rem;
  color: var(--text-muted);
}

.signup-prompt a {
  color: var(--primary);
  text-decoration: none;
  font-weight: 700;
}

@media (max-width: 1024px) {
  .welcome-section {
    display: none;
  }
}
</style>
