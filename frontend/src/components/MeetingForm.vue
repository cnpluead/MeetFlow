<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Meeting } from '@/types'

const props = defineProps<{
  meeting?: Meeting | null
}>()

const emit = defineEmits<{
  (e: 'submit', meeting: Partial<Meeting>): void
  (e: 'cancel'): void
}>()

const form = ref<Partial<Meeting>>({
  meeting_number: '',
  meeting_title: '',
  meeting_date: '',
  meeting_time: '',
  location: '',
  department: ''
})

watch(() => props.meeting, (newVal) => {
  if (newVal) {
    form.value = { ...newVal }
    // Format date for input type="date"
    if (form.value.meeting_date) {
      form.value.meeting_date = new Date(form.value.meeting_date).toISOString().split('T')[0]
    }
  } else {
    form.value = {
      meeting_number: '',
      meeting_title: '',
      meeting_date: '',
      meeting_time: '',
      location: '',
      department: ''
    }
  }
}, { immediate: true })

const handleSubmit = () => {
  emit('submit', form.value)
}
</script>

<template>
  <div class="meeting-form">
    <h3>{{ meeting ? 'แก้ไขการประชุม' : 'สร้างการประชุมใหม่' }}</h3>
    <form @submit.prevent="handleSubmit">
      <div class="form-group">
        <label>ครั้งที่</label>
        <input v-model="form.meeting_number" required placeholder="เช่น 1/2567" />
      </div>
      
      <div class="form-group">
        <label>หัวข้อการประชุม</label>
        <input v-model="form.meeting_title" required />
      </div>

      <div class="form-row">
        <div class="form-group">
          <label>วันที่</label>
          <input type="date" v-model="form.meeting_date" required />
        </div>
        <div class="form-group">
          <label>เวลา</label>
          <input type="time" v-model="form.meeting_time" required />
        </div>
      </div>

      <div class="form-group">
        <label>สถานที่</label>
        <input v-model="form.location" required />
      </div>

      <div class="form-group">
        <label>หน่วยงานเจ้าของเรื่อง</label>
        <input v-model="form.department" required />
      </div>

      <div class="form-actions">
        <button type="button" @click="emit('cancel')" class="btn-cancel">ยกเลิก</button>
        <button type="submit" class="btn-submit">บันทึก</button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.meeting-form {
  background-color: white;
  padding: 2rem;
  border-radius: 0.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  max-width: 600px;
  margin: 0 auto;
}

h3 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  color: #1e293b;
}

.form-group {
  margin-bottom: 1rem;
}

.form-row {
  display: flex;
  gap: 1rem;
}

.form-row .form-group {
  flex: 1;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #475569;
}

input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.25rem;
  font-size: 1rem;
}

input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
}

.btn-cancel {
  background-color: #e2e8f0;
  color: #475569;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 0.25rem;
  cursor: pointer;
}

.btn-submit {
  background-color: #3b82f6;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 0.25rem;
  cursor: pointer;
}
</style>
