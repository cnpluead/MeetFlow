<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useMeetingsStore } from '@/stores/meetings'
import { useAuthStore } from '@/stores/auth'
import type { Meeting } from '@/types'

const meetingsStore = useMeetingsStore()
const authStore = useAuthStore()
const fileInput = ref<HTMLInputElement | null>(null)
const selectedMeetingId = ref<number | null>(null)

onMounted(() => {
  meetingsStore.fetchMeetings()
})

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const handleUploadClick = (meeting: Meeting) => {
  if (!authStore.canUploadReports) {
    alert('คุณไม่มีสิทธิ์อัปโหลดรายงาน')
    return
  }
  selectedMeetingId.value = meeting.id
  fileInput.value?.click()
}

const handleFileChange = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (file && selectedMeetingId.value) {
    try {
      await meetingsStore.uploadReport(selectedMeetingId.value, file)
      alert('อัปโหลดรายงานการประชุมสำเร็จ')
    } catch (error: any) {
      if (error.response?.status === 403) {
        alert('คุณไม่มีสิทธิ์ทำรายการนี้')
      } else {
        alert('เกิดข้อผิดพลาดในการอัปโหลด')
      }
    }
    // Reset
    target.value = ''
    selectedMeetingId.value = null
  }
}

const handleDownload = async (meeting: Meeting) => {
  try {
    // Get auth token
    const token = localStorage.getItem('token')
    if (!token) {
      alert('กรุณาเข้าสู่ระบบก่อนดาวน์โหลด')
      return
    }
    
    // Fetch the file as blob
    const response = await fetch(`/api/reports/${meeting.id}/download`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || 'Download failed')
    }
    
    // Create blob and download
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    
    // Extract filename from Content-Disposition or use default
    const contentDisposition = response.headers.get('Content-Disposition')
    let fileName = `report_${meeting.meeting_number}.pdf`
    if (contentDisposition) {
      const match = contentDisposition.match(/filename="?([^"]+)"?/)
      if (match && match[1]) fileName = decodeURIComponent(match[1])
    }
    
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error: any) {
    console.error('Download error:', error)
    alert(error.message || 'เกิดข้อผิดพลาดในการดาวน์โหลด')
  }
}
</script>

<template>
  <div class="reports-view">
    <div class="header">
      <h2>รายงานการประชุม</h2>
    </div>

    <input
      type="file"
      ref="fileInput"
      accept=".pdf,.doc,.docx"
      style="display: none"
      @change="handleFileChange"
    />

    <div v-if="meetingsStore.loading" class="loading">
      กำลังโหลด...
    </div>

    <div v-else-if="meetingsStore.error" class="error">
      {{ meetingsStore.error }}
    </div>

    <div v-else class="table-container">
      <table>
        <thead>
          <tr>
            <th>ครั้งที่</th>
            <th>หัวข้อการประชุม</th>
            <th>วันที่</th>
            <th>สถานะรายงาน</th>
            <th>จัดการ</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="meeting in meetingsStore.meetings" :key="meeting.id">
            <td>{{ meeting.meeting_number }}</td>
            <td>{{ meeting.meeting_title }}</td>
            <td>{{ formatDate(meeting.meeting_date) }}</td>
            <td>
              <span v-if="meeting.file_path" class="status-success">
                ✅ มีไฟล์รายงานแล้ว
              </span>
              <span v-else class="status-pending">
                ⚠️ ยังไม่มีไฟล์
              </span>
            </td>
            <td class="actions">
              <button 
                v-if="meeting.file_path" 
                @click="handleDownload(meeting)" 
                class="btn-download"
              >
                ดาวน์โหลด
              </button>
              <button 
                v-if="authStore.canUploadReports"
                @click="handleUploadClick(meeting)" 
                class="btn-upload"
              >
                {{ meeting.file_path ? 'อัปโหลดใหม่' : 'อัปโหลด' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.reports-view {
  /* Modified: 2025-12-07 - Removed padding to match header line width */
  padding: 0;
}

.header {
  margin-bottom: 2rem;
}

h2 {
  margin: 0;
  color: #1e293b;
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

.table-container {
  overflow-x: auto;
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #e2e8f0;
}

th {
  background-color: #f8fafc;
  font-weight: 600;
  color: #475569;
}

tr:hover {
  background-color: #f1f5f9;
}

.status-success {
  color: #10b981;
  font-weight: 500;
}

.status-pending {
  color: #f59e0b;
  font-weight: 500;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.btn-download {
  background-color: #3b82f6;
  color: white;
  border: none;
  padding: 0.25rem 0.75rem;
  border-radius: 0.25rem;
  cursor: pointer;
}

.btn-upload {
  background-color: #f1f5f9;
  color: #475569;
  border: none;
  padding: 0.25rem 0.75rem;
  border-radius: 0.25rem;
  cursor: pointer;
}

.btn-upload:hover {
  background-color: #e2e8f0;
}
</style>
