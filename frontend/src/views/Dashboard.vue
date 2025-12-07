<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()

// Format full name from user data
const fullName = computed(() => {
  const user = authStore.user
  if (!user) return ''
  
  // Combine prefix + fname + lname if available
  const parts = []
  if (user.prefix) parts.push(user.prefix)
  if (user.fname) parts.push(user.fname)
  if (user.lname) parts.push(user.lname)
  
  return parts.length > 0 ? parts.join(' ') : user.username
})

// Format role display (capitalize first letter)
const roleDisplay = computed(() => {
  const role = authStore.user?.role || 'user'
  return role.charAt(0).toUpperCase() + role.slice(1)
})

const handleLogout = () => {
  authStore.logout()
}
</script>

<template>
  <div class="dashboard-layout">
    <nav class="sidebar">
      <div class="logo">
        <h2>MeetFlow</h2>
      </div>
      <div class="menu">
        <router-link to="/" class="menu-item" active-class="active">
          📊 Dashboard
        </router-link>
        <router-link to="/meetings" class="menu-item" active-class="active">
          📅 การประชุม
        </router-link>
        <router-link to="/agendas" class="menu-item" active-class="active">
          📝 วาระการประชุม
        </router-link>
        <router-link to="/reports" class="menu-item" active-class="active">
          📑 รายงาน
        </router-link>
      </div>
      <div class="user-profile">
        <div class="user-info">
          <span class="user-fullname">{{ fullName }}</span>
          <span class="user-role">({{ roleDisplay }})</span>
        </div>
        <button @click="handleLogout" class="logout-btn">ออกจากระบบ</button>
      </div>
    </nav>
    
    <main class="content">
      <header class="top-bar">
        <h1>Dashboard</h1>
      </header>
      <div class="view-content">
        <router-view></router-view>
      </div>
    </main>
  </div>
</template>

<style scoped>
.dashboard-layout {
  display: flex;
  height: 100vh;
}

.sidebar {
  /* Modified: 2025-12-07 - Fixed sidebar position */
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  width: 260px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.03);
  z-index: 10;
}

.content {
  /* Modified: 2025-12-07 - Adjusted margin for fixed sidebar */
  margin-left: 260px;
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #f1f5f9;
  min-height: 100vh;
}

.logo {
  padding: 1.5rem 1.25rem;
  border-bottom: 1px solid #e2e8f0;
  background: white;
}

.logo h2 {
  margin: 0;
  color: #1e40af;
  font-size: 1.5rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.logo h2::before {
  content: '📋';
  font-size: 1.25rem;
}

.menu {
  flex: 1;
  padding: 1.25rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  color: #475569;
  text-decoration: none;
  border-radius: 0.625rem;
  transition: all 0.15s ease;
  font-weight: 500;
}

.menu-item:hover {
  background-color: #f1f5f9;
  color: #3b82f6;
  transform: translateX(2px);
}

.menu-item.active {
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
  color: #1d4ed8;
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(59, 130, 246, 0.1);
}

.user-profile {
  padding: 1.25rem;
  border-top: 1px solid #e2e8f0;
  background: white;
}

.user-info {
  display: flex;
  flex-direction: column;
  margin-bottom: 0.75rem;
  padding: 0.75rem;
  background-color: #f8fafc;
  border-radius: 0.5rem;
  text-align: center;
}

.user-fullname {
  font-weight: 600;
  color: #1e293b;
  font-size: 0.9rem;
  line-height: 1.4;
}

.user-role {
  font-size: 0.8rem;
  color: #3b82f6;
  font-weight: 500;
  margin-top: 0.25rem;
}

.logout-btn {
  width: 100%;
  padding: 0.625rem;
  background-color: #fee2e2;
  color: #dc2626;
  border: 1px solid #fecaca;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.15s ease;
  font-weight: 500;
  font-size: 0.9rem;
}

.logout-btn:hover {
  background-color: #fecaca;
  border-color: #f87171;
}

.content {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #f1f5f9;
  overflow: hidden;
}

.top-bar {
  background-color: white;
  padding: 1.25rem 2.5rem;
  border-bottom: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
}

.top-bar h1 {
  margin: 0;
  font-size: 1.5rem;
  color: #1e293b;
  font-weight: 600;
}

.view-content {
  flex: 1;
  padding: 2.5rem;
  overflow-y: auto;
}
</style>
