<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useMeetingsStore } from '@/stores/meetings'
import type { Agenda } from '@/types'

const props = defineProps<{
  agenda?: Agenda | null
}>()

const emit = defineEmits<{
  (e: 'submit', agenda: Partial<Agenda>): void
  (e: 'cancel'): void
}>()

const meetingsStore = useMeetingsStore()

const form = ref<Partial<Agenda>>({
  meeting_number: '',
  agenda_number: '',
  agenda_topic: '',
  agenda_type: 'วาระที่ 1',
  submitting_department: '',
  description: ''
})

onMounted(() => {
  if (meetingsStore.meetings.length === 0) {
    meetingsStore.fetchMeetings()
  }
})

watch(() => props.agenda, (newVal) => {
  if (newVal) {
    form.value = { ...newVal }
  } else {
    form.value = {
      meeting_number: '',
      agenda_number: '',
      agenda_topic: '',
      agenda_type: 'วาระที่ 1',
      submitting_department: '',
      description: ''
    }
  }
}, { immediate: true })

const handleSubmit = () => {
  emit('submit', form.value)
}
</script>

<template>
  <div class="agenda-form">
    <h3>{{ agenda ? 'แก้ไขวาระการประชุม' : 'สร้างวาระการประชุมใหม่' }}</h3>
    <form @submit.prevent="handleSubmit">
      <div class="form-group">
        <label>เลือกการประชุม</label>
        <select v-model="form.meeting_number" required>
          <option value="" disabled>เลือกการประชุม</option>
          <option v-for="meeting in meetingsStore.meetings" :key="meeting.id" :value="meeting.meeting_number">
            {{ meeting.meeting_title }} ({{ meeting.meeting_number }})
          </option>
        </select>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label>ประเภทวาระ</label>
          <select v-model="form.agenda_type" required>
            <option value="วาระที่ 1">วาระที่ 1 เรื่องแจ้งเพื่อทราบ</option>
            <option value="วาระที่ 2">วาระที่ 2 รับรองรายงานการประชุม</option>
            <option value="วาระที่ 3">วาระที่ 3 เรื่องสืบเนื่อง</option>
            <option value="วาระที่ 4">วาระที่ 4 เรื่องเสนอเพื่อพิจารณา</option>
            <option value="วาระที่ 5">วาระที่ 5 เรื่องอื่นๆ</option>
          </select>
        </div>
        <div class="form-group">
          <label>ระเบียบวาระที่</label>
          <input v-model="form.agenda_number" required placeholder="เช่น 4.1" />
        </div>
      </div>
      
      <div class="form-group">
        <label>หัวข้อวาระ</label>
        <input v-model="form.agenda_topic" required />
      </div>

      <div class="form-group">
        <label>หน่วยงานเจ้าของเรื่อง</label>
        <input v-model="form.submitting_department" required />
      </div>

      <div class="form-group">
        <label>รายละเอียดเพิ่มเติม</label>
        <textarea v-model="form.description" rows="4"></textarea>
      </div>

      <div class="form-actions">
        <button type="button" @click="emit('cancel')" class="btn-cancel">ยกเลิก</button>
        <button type="submit" class="btn-submit">บันทึก</button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.agenda-form {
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

input, select, textarea {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.25rem;
  font-size: 1rem;
}

input:focus, select:focus, textarea:focus {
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
