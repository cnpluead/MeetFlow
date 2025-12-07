import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'
import type { Agenda } from '@/types'

export const useAgendasStore = defineStore('agendas', () => {
    const agendas = ref<Agenda[]>([])
    const currentAgenda = ref<Agenda | null>(null)
    const loading = ref(false)
    const error = ref<string | null>(null)

    const fetchAgendas = async () => {
        loading.value = true
        error.value = null
        try {
            const response = await api.get('/agendas')
            // Filter to only show active agendas (backend should already filter, but double-check)
            // Modified: 2025-12-07 - Added sorting by agenda_number ascending
            const filteredAgendas = response.data.filter((a: Agenda) => a.is_active !== false)
            agendas.value = filteredAgendas.sort((a: Agenda, b: Agenda) => {
                const numA = parseFloat(a.agenda_number) || 0
                const numB = parseFloat(b.agenda_number) || 0
                return numA - numB
            })
        } catch (err: any) {
            error.value = err.response?.data?.error || 'Failed to fetch agendas'
        } finally {
            loading.value = false
        }
    }

    const createAgenda = async (agenda: Partial<Agenda>) => {
        loading.value = true
        error.value = null
        try {
            const response = await api.post('/agendas', agenda)
            agendas.value.unshift(response.data)
            return response.data
        } catch (err: any) {
            error.value = err.response?.data?.error || 'Failed to create agenda'
            throw err
        } finally {
            loading.value = false
        }
    }

    const updateAgenda = async (id: number, agenda: Partial<Agenda>) => {
        loading.value = true
        error.value = null
        try {
            const response = await api.put(`/agendas/${id}`, agenda)
            const index = agendas.value.findIndex((a: Agenda) => a.id === id)
            if (index !== -1) {
                agendas.value[index] = response.data
            }
            return response.data
        } catch (err: any) {
            error.value = err.response?.data?.error || 'Failed to update agenda'
            throw err
        } finally {
            loading.value = false
        }
    }

    const deleteAgenda = async (id: number) => {
        loading.value = true
        error.value = null
        try {
            await api.delete(`/agendas/${id}`)
            agendas.value = agendas.value.filter((a: Agenda) => a.id !== id)
        } catch (err: any) {
            error.value = err.response?.data?.error || 'Failed to delete agenda'
            throw err
        } finally {
            loading.value = false
        }
    }

    const uploadFiles = async (id: number, files: File[]) => {
        loading.value = true
        error.value = null
        try {
            const formData = new FormData()
            files.forEach((file: File) => {
                formData.append('files', file)
            })

            const response = await api.post(`/agendas/${id}/upload`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            return response.data
        } catch (err: any) {
            error.value = err.response?.data?.error || 'Failed to upload files'
            throw err
        } finally {
            loading.value = false
        }
    }

    return {
        agendas,
        currentAgenda,
        loading,
        error,
        fetchAgendas,
        createAgenda,
        updateAgenda,
        deleteAgenda,
        uploadFiles
    }
})
