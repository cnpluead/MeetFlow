import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'
import type { Meeting } from '@/types'

export const useMeetingsStore = defineStore('meetings', () => {
    const meetings = ref<Meeting[]>([])
    const currentMeeting = ref<Meeting | null>(null)
    const loading = ref(false)
    const error = ref<string | null>(null)

    const fetchMeetings = async () => {
        loading.value = true
        error.value = null
        try {
            const response = await api.get('/meetings')
            meetings.value = response.data
        } catch (err: any) {
            error.value = err.response?.data?.error || 'Failed to fetch meetings'
        } finally {
            loading.value = false
        }
    }

    const getMeetingById = async (id: number) => {
        loading.value = true
        error.value = null
        try {
            const response = await api.get(`/meetings/${id}`)
            currentMeeting.value = response.data
            return response.data
        } catch (err: any) {
            error.value = err.response?.data?.error || 'Failed to fetch meeting'
            return null
        } finally {
            loading.value = false
        }
    }

    const createMeeting = async (meeting: Partial<Meeting>) => {
        loading.value = true
        error.value = null
        try {
            const response = await api.post('/meetings', meeting)
            meetings.value.unshift(response.data)
            return response.data
        } catch (err: any) {
            error.value = err.response?.data?.error || 'Failed to create meeting'
            throw err
        } finally {
            loading.value = false
        }
    }

    const updateMeeting = async (id: number, meeting: Partial<Meeting>) => {
        loading.value = true
        error.value = null
        try {
            const response = await api.put(`/meetings/${id}`, meeting)
            const index = meetings.value.findIndex((m: Meeting) => m.id === id)
            if (index !== -1) {
                meetings.value[index] = response.data
            }
            if (currentMeeting.value?.id === id) {
                currentMeeting.value = response.data
            }
            return response.data
        } catch (err: any) {
            error.value = err.response?.data?.error || 'Failed to update meeting'
            throw err
        } finally {
            loading.value = false
        }
    }

    const deleteMeeting = async (id: number) => {
        loading.value = true
        error.value = null
        try {
            await api.delete(`/meetings/${id}`)
            meetings.value = meetings.value.filter((m: Meeting) => m.id !== id)
            if (currentMeeting.value?.id === id) {
                currentMeeting.value = null
            }
        } catch (err: any) {
            error.value = err.response?.data?.error || 'Failed to delete meeting'
            throw err
        } finally {
            loading.value = false
        }
    }

    const uploadReport = async (id: number, file: File) => {
        loading.value = true
        error.value = null
        try {
            const formData = new FormData()
            formData.append('file', file)

            const response = await api.post(`/reports/${id}/upload`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })

            // Update meeting in list
            const index = meetings.value.findIndex((m: Meeting) => m.id === id)
            if (index !== -1) {
                meetings.value[index] = { ...meetings.value[index], ...response.data }
            }
            return response.data
        } catch (err: any) {
            error.value = err.response?.data?.error || 'Failed to upload report'
            throw err
        } finally {
            loading.value = false
        }
    }

    return {
        meetings,
        currentMeeting,
        loading,
        error,
        fetchMeetings,
        getMeetingById,
        createMeeting,
        updateMeeting,
        deleteMeeting,
        uploadReport
    }
})
