<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useMeetingsStore } from '@/stores/meetings'
import { useAuthStore } from '@/stores/auth'
import MeetingList from '@/components/MeetingList.vue'
import MeetingForm from '@/components/MeetingForm.vue'
import type { Meeting } from '@/types'

const meetingsStore = useMeetingsStore()
const authStore = useAuthStore()
const showForm = ref(false)
const editingMeeting = ref<Meeting | null>(null)

onMounted(() => {
  meetingsStore.fetchMeetings()
})

const handleCreate = () => {
  if (!authStore.canCreateMeeting) {
    alert('คุณไม่มีสิทธิ์สร้างการประชุม')
    return
  }
  editingMeeting.value = null
  showForm.value = true
}

const handleEdit = (meeting: Meeting) => {
  if (!authStore.canEditMeeting) {
    alert('คุณไม่มีสิทธิ์แก้ไขการประชุม')
    return
  }
  editingMeeting.value = meeting
  showForm.value = true
}

const handleDelete = async (id: number) => {
  if (!authStore.canDeleteMeeting) {
    alert('คุณไม่มีสิทธิ์ลบการประชุม')
    return
  }
  if (confirm('คุณต้องการลบการประชุมนี้ใช่หรือไม่?')) {
    try {
      await meetingsStore.deleteMeeting(id)
    } catch (error: any) {
      if (error.response?.status === 403) {
        alert('คุณไม่มีสิทธิ์ทำรายการนี้')
      }
    }
  }
}

const handleSubmit = async (meeting: Partial<Meeting>) => {
  try {
    if (editingMeeting.value) {
      await meetingsStore.updateMeeting(editingMeeting.value.id, meeting)
    } else {
      await meetingsStore.createMeeting(meeting)
    }
    showForm.value = false
    editingMeeting.value = null
  } catch (error: any) {
    if (error.response?.status === 403) {
      alert('คุณไม่มีสิทธิ์ทำรายการนี้')
    }
  }
}

const handleCancel = () => {
  showForm.value = false
  editingMeeting.value = null
}
</script>

<template>
  <div class="meetings-view">
    <div class="header">
      <h2>จัดการการประชุม</h2>
      <button 
        v-if="!showForm && authStore.canCreateMeeting" 
        @click="handleCreate" 
        class="btn-create"
      >
        + สร้างการประชุม
      </button>
    </div>

    <div v-if="meetingsStore.loading" class="loading">
      กำลังโหลด...
    </div>

    <div v-else-if="meetingsStore.error" class="error">
      {{ meetingsStore.error }}
    </div>

    <div v-else>
      <MeetingForm
        v-if="showForm"
        :meeting="editingMeeting"
        @submit="handleSubmit"
        @cancel="handleCancel"
      />
      <MeetingList
        v-else
        :meetings="meetingsStore.meetings"
        :can-edit="authStore.canEditMeeting"
        :can-delete="authStore.canDeleteMeeting"
        @edit="handleEdit"
        @delete="handleDelete"
      />
    </div>
  </div>
</template>

<style scoped>
.meetings-view {
  /* Modified: 2025-12-07 - Removed padding to match header line width */
  padding: 0;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

h2 {
  margin: 0;
  color: #1e293b;
}

.btn-create {
  background-color: #10b981;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  cursor: pointer;
  font-weight: 500;
  transition: background-color 0.2s;
}

.btn-create:hover {
  background-color: #059669;
}

.loading {
  text-align: center;
  padding: 2rem;
  color: #64748b;
}

.error {
  color: #ef4444;
  padding: 1rem;
  background-color: #fee2e2;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
}
</style>
