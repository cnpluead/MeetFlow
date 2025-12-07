<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAgendasStore } from '@/stores/agendas'
import { useAuthStore } from '@/stores/auth'
import AgendaList from '@/components/AgendaList.vue'
import AgendaForm from '@/components/AgendaForm.vue'
import type { Agenda } from '@/types'

const agendasStore = useAgendasStore()
const authStore = useAuthStore()
const showForm = ref(false)
const editingAgenda = ref<Agenda | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const selectedAgendaId = ref<number | null>(null)

onMounted(() => {
  agendasStore.fetchAgendas()
})

const handleCreate = () => {
  if (!authStore.canCreateAgenda) {
    alert('คุณไม่มีสิทธิ์สร้างวาระการประชุม')
    return
  }
  editingAgenda.value = null
  showForm.value = true
}

const handleEdit = (agenda: Agenda) => {
  if (!authStore.canEditAgenda) {
    alert('คุณไม่มีสิทธิ์แก้ไขวาระการประชุม')
    return
  }
  editingAgenda.value = agenda
  showForm.value = true
}

const handleDelete = async (id: number) => {
  if (!authStore.canDeleteAgenda) {
    alert('คุณไม่มีสิทธิ์ลบวาระการประชุม')
    return
  }
  if (confirm('คุณต้องการลบวาระการประชุมนี้ใช่หรือไม่?')) {
    try {
      await agendasStore.deleteAgenda(id)
    } catch (error: any) {
      if (error.response?.status === 403) {
        alert('คุณไม่มีสิทธิ์ทำรายการนี้')
      }
    }
  }
}

const handleUploadClick = (agenda: Agenda) => {
  if (!authStore.canUploadAgendaFiles) {
    alert('คุณไม่มีสิทธิ์อัปโหลดไฟล์')
    return
  }
  selectedAgendaId.value = agenda.id
  fileInput.value?.click()
}

const handleFileChange = async (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0 && selectedAgendaId.value) {
    const files = Array.from(target.files)
    try {
      await agendasStore.uploadFiles(selectedAgendaId.value, files)
      alert('อัปโหลดไฟล์สำเร็จ')
    } catch (error: any) {
      if (error.response?.status === 403) {
        alert('คุณไม่มีสิทธิ์ทำรายการนี้')
      }
    }
    // Reset
    target.value = ''
    selectedAgendaId.value = null
  }
}

const handleSubmit = async (agenda: Partial<Agenda>) => {
  try {
    if (editingAgenda.value) {
      await agendasStore.updateAgenda(editingAgenda.value.id, agenda)
    } else {
      await agendasStore.createAgenda(agenda)
    }
    showForm.value = false
    editingAgenda.value = null
  } catch (error: any) {
    if (error.response?.status === 403) {
      alert('คุณไม่มีสิทธิ์ทำรายการนี้')
    }
  }
}

const handleCancel = () => {
  showForm.value = false
  editingAgenda.value = null
}
</script>

<template>
  <div class="agendas-view">
    <div class="header">
      <h2>จัดการวาระการประชุม</h2>
      <button 
        v-if="!showForm && authStore.canCreateAgenda" 
        @click="handleCreate" 
        class="btn-create"
      >
        + สร้างวาระการประชุม
      </button>
    </div>

    <input
      type="file"
      ref="fileInput"
      multiple
      style="display: none"
      @change="handleFileChange"
    />

    <div v-if="agendasStore.loading" class="loading">
      กำลังโหลด...
    </div>

    <div v-else-if="agendasStore.error" class="error">
      {{ agendasStore.error }}
    </div>

    <div v-else>
      <AgendaForm
        v-if="showForm"
        :agenda="editingAgenda"
        @submit="handleSubmit"
        @cancel="handleCancel"
      />
      <AgendaList
        v-else
        :agendas="agendasStore.agendas"
        :can-edit="authStore.canEditAgenda"
        :can-delete="authStore.canDeleteAgenda"
        :can-upload="authStore.canUploadAgendaFiles"
        @edit="handleEdit"
        @delete="handleDelete"
        @upload="handleUploadClick"
      />
    </div>
  </div>
</template>

<style scoped>
.agendas-view {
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
