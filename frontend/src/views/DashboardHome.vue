<script setup lang="ts">
</script>

<template>
  <div class="dashboard-home">
    <div class="welcome-card">
      <h2>ยินดีต้อนรับสู่ระบบจัดการการประชุม</h2>
      <p>เลือกเมนูทางด้านซ้ายเพื่อดำเนินการ</p>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">📅</div>
        <div class="stat-info">
          <h3>การประชุมวันนี้</h3>
          <p class="stat-value">0</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📝</div>
        <div class="stat-info">
          <h3>วาระรอเสนอ</h3>
          <p class="stat-value">0</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📑</div>
        <div class="stat-info">
          <h3>รายงานล่าสุด</h3>
          <p class="stat-value">0</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.welcome-card {
  background: white;
  padding: 2rem;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  margin-bottom: 2rem;
}

.welcome-card h2 {
  margin: 0;
  color: #1e293b;
}

.welcome-card p {
  color: #64748b;
  margin-top: 0.5rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stat-icon {
  font-size: 2.5rem;
  background-color: #eff6ff;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.stat-info h3 {
  margin: 0;
  font-size: 0.875rem;
  color: #64748b;
  font-weight: 500;
}

.stat-value {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
}
</style>
