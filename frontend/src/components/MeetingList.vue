<script setup lang="ts">
import type { Meeting } from '@/types'

defineProps<{
  meetings: Meeting[]
  canEdit?: boolean
  canDelete?: boolean
}>()

const emit = defineEmits<{
  (e: 'edit', meeting: Meeting): void
  (e: 'delete', id: number): void
}>()

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}
</script>

<template>
  <div class="meeting-list">
    <div v-if="meetings.length === 0" class="no-data">
      ไม่พบข้อมูลการประชุม
    </div>
    <div v-else class="table-container">
      <table>
        <thead>
          <tr>
            <th>ครั้งที่</th>
            <th>หัวข้อการประชุม</th>
            <th>วันที่</th>
            <th>เวลา</th>
            <th>สถานที่</th>
            <th>หน่วยงาน</th>
            <th v-if="canEdit || canDelete">จัดการ</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="meeting in meetings" :key="meeting.id">
            <td>{{ meeting.meeting_number }}</td>
            <td>{{ meeting.meeting_title }}</td>
            <td>{{ formatDate(meeting.meeting_date) }}</td>
            <td>{{ meeting.meeting_time }}</td>
            <td>{{ meeting.location }}</td>
            <td>{{ meeting.department }}</td>
            <td v-if="canEdit || canDelete" class="actions">
              <button v-if="canEdit" @click="emit('edit', meeting)" class="btn-edit">แก้ไข</button>
              <button v-if="canDelete" @click="emit('delete', meeting.id)" class="btn-delete">ลบ</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.meeting-list {
  width: 100%;
}

.no-data {
  text-align: center;
  padding: 3rem 2rem;
  color: #64748b;
  background-color: white;
  border-radius: 0.75rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.no-data::before {
  content: '📅';
  display: block;
  font-size: 3rem;
  margin-bottom: 1rem;
}

.table-container {
  overflow-x: auto;
  background-color: white;
  border-radius: 0.75rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e2e8f0;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  padding: 1rem 1.25rem;
  text-align: left;
  border-bottom: 1px solid #e2e8f0;
}

th {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  font-weight: 600;
  color: #374151;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

tbody tr {
  transition: background-color 0.15s ease;
}

tbody tr:hover {
  background-color: #f8fafc;
}

tbody tr:last-child td {
  border-bottom: none;
}

.actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.btn-edit {
  background-color: #3b82f6;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.15s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
}

.btn-edit::before {
  content: '✏️';
  font-size: 0.75rem;
}

.btn-edit:hover {
  background-color: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25);
}

.btn-delete {
  background-color: #fee2e2;
  color: #dc2626;
  border: 1px solid #fecaca;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.15s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
}

.btn-delete::before {
  content: '🗑️';
  font-size: 0.75rem;
}

.btn-delete:hover {
  background-color: #fecaca;
  border-color: #f87171;
}
</style>
