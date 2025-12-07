<script setup lang="ts">
import { ref } from 'vue'
import type { Agenda } from '@/types'

defineProps<{
  agendas: Agenda[]
  canEdit?: boolean
  canDelete?: boolean
  canUpload?: boolean
}>()

const emit = defineEmits<{
  (e: 'edit', agenda: Agenda): void
  (e: 'delete', id: number): void
  (e: 'upload', agenda: Agenda): void
}>()

// Track expanded descriptions
const expandedIds = ref<Set<number>>(new Set())

const toggleDescription = (id: number) => {
  if (expandedIds.value.has(id)) {
    expandedIds.value.delete(id)
  } else {
    expandedIds.value.add(id)
  }
}

const isExpanded = (id: number) => expandedIds.value.has(id)

const getAgendaTypeColor = (type: string) => {
  switch (type) {
    case 'วาระที่ 1': return '#64748b'
    case 'วาระที่ 2': return '#0ea5e9'
    case 'วาระที่ 3': return '#22c55e'
    case 'วาระที่ 4': return '#eab308'
    case 'วาระที่ 5': return '#f97316'
    default: return '#94a3b8'
  }
}
</script>

<template>
  <div class="agenda-list">
    <div v-if="agendas.length === 0" class="no-data">
      <span class="no-data-icon">📋</span>
      <p>ไม่พบข้อมูลวาระการประชุม</p>
    </div>
    <div v-else class="grid-container">
      <div v-for="agenda in agendas" :key="agenda.id" class="agenda-card">
        <div class="card-header">
          <span class="meeting-info">
            <span class="meeting-icon">📅</span>
            {{ agenda.meeting_title }} ({{ agenda.meeting_number }})
          </span>
          <span class="agenda-type" :style="{ backgroundColor: getAgendaTypeColor(agenda.agenda_type) }">
            {{ agenda.agenda_type }}
          </span>
        </div>
        
        <div class="card-body">
          <h4 class="agenda-topic">{{ agenda.agenda_topic }}</h4>
          <div class="meta-info">
            <div class="meta-item">
              <span class="meta-label">วาระที่:</span>
              <span class="meta-value">{{ agenda.agenda_number }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">หน่วยงาน:</span>
              <span class="meta-value">{{ agenda.submitting_department }}</span>
            </div>
          </div>
          <div v-if="agenda.description" class="description-wrapper">
            <p 
              :class="['description', { expanded: isExpanded(agenda.id) }]"
              @click="toggleDescription(agenda.id)"
            >
              {{ agenda.description }}
            </p>
            <button 
              v-if="agenda.description && agenda.description.length > 100" 
              class="expand-btn"
              @click="toggleDescription(agenda.id)"
            >
              {{ isExpanded(agenda.id) ? 'ย่อ ▲' : 'อ่านเพิ่มเติม ▼' }}
            </button>
          </div>
        </div>

        <div v-if="canUpload || canEdit || canDelete" class="card-actions">
          <button v-if="canUpload" @click="emit('upload', agenda)" class="btn-upload">
            📎 แนบไฟล์
          </button>
          <div v-if="canEdit || canDelete" class="action-group">
            <button v-if="canEdit" @click="emit('edit', agenda)" class="btn-edit">
              ✏️ แก้ไข
            </button>
            <button v-if="canDelete" @click="emit('delete', agenda.id)" class="btn-delete">
              🗑️ ลบ
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.agenda-list {
  width: 100%;
}

.no-data {
  text-align: center;
  padding: 3rem 2rem;
  color: #64748b;
  background-color: white;
  border-radius: 0.75rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.no-data-icon {
  font-size: 3rem;
  display: block;
  margin-bottom: 1rem;
}

.no-data p {
  margin: 0;
  font-size: 1rem;
}

.grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.75rem;
}

.agenda-card {
  background-color: white;
  border-radius: 0.75rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  border: 1px solid #e2e8f0;
}

.agenda-card:hover {
  transform: scale(1.02);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  border-color: #cbd5e1;
}

.card-header {
  padding: 1rem 1.25rem;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.meeting-info {
  font-size: 0.85rem;
  color: #475569;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.meeting-icon {
  font-size: 1rem;
}

.agenda-type {
  padding: 0.35rem 0.75rem;
  border-radius: 1rem;
  color: white;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.card-body {
  padding: 1.25rem;
  flex: 1;
}

.agenda-topic {
  margin: 0 0 1rem 0;
  color: #1e293b;
  font-size: 1.1rem;
  font-weight: 600;
  line-height: 1.4;
}

.meta-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
  padding: 0.75rem;
  background-color: #f8fafc;
  border-radius: 0.5rem;
}

.meta-item {
  display: flex;
  font-size: 0.875rem;
}

.meta-label {
  color: #64748b;
  font-weight: 500;
  min-width: 5rem;
}

.meta-value {
  color: #334155;
  font-weight: 500;
}

.description-wrapper {
  margin-top: 0.5rem;
}

.description {
  font-size: 0.875rem;
  color: #64748b;
  margin: 0;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  line-clamp: 3;
  overflow: hidden;
  cursor: pointer;
  padding: 0.75rem;
  background-color: #fafafa;
  border-radius: 0.5rem;
  border: 1px solid #e2e8f0;
  transition: all 0.2s ease;
}

.description:hover {
  background-color: #f1f5f9;
  border-color: #cbd5e1;
}

.description.expanded {
  -webkit-line-clamp: unset;
  line-clamp: unset;
  max-height: none;
}

.expand-btn {
  display: block;
  margin-top: 0.5rem;
  background: none;
  border: none;
  color: #3b82f6;
  font-size: 0.8rem;
  cursor: pointer;
  padding: 0.25rem 0;
  transition: color 0.2s;
}

.expand-btn:hover {
  color: #2563eb;
  text-decoration: underline;
}

.card-actions {
  padding: 1rem 1.25rem;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #fafafa;
  gap: 0.75rem;
}

.action-group {
  display: flex;
  gap: 0.625rem;
}

.btn-upload {
  background-color: #e0f2fe;
  color: #0369a1;
  border: 1px solid #bae6fd;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.15s ease;
}

.btn-upload:hover {
  background-color: #bae6fd;
  border-color: #7dd3fc;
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
}

.btn-edit:hover {
  background-color: #2563eb;
  transform: translateY(-1px);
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
}

.btn-delete:hover {
  background-color: #fecaca;
  border-color: #f87171;
}
</style>

