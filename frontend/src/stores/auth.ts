import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../services/api'

interface User {
    id: number | null
    username: string
    role: string
    prefix?: string
    fname?: string
    lname?: string
    department?: string
}

export const useAuthStore = defineStore('auth', () => {
    const user = ref<User | null>(null)
    const token = ref<string | null>(localStorage.getItem('token'))

    // Basic auth state
    const isAuthenticated = computed(() => !!token.value)
    const userRole = computed(() => user.value?.role || 'user')

    // Role checks
    const isSecretary = computed(() => userRole.value === 'secretary')
    const isManager = computed(() => userRole.value === 'manager')
    const isUser = computed(() => userRole.value === 'user')

    // Permission checks based on PRD
    // Meetings: only secretary can create/edit/delete
    const canCreateMeeting = computed(() => isSecretary.value)
    const canEditMeeting = computed(() => isSecretary.value)
    const canDeleteMeeting = computed(() => isSecretary.value)

    // Agendas: secretary or manager can create/edit/delete
    const canCreateAgenda = computed(() => isSecretary.value || isManager.value)
    const canEditAgenda = computed(() => isSecretary.value || isManager.value)
    const canDeleteAgenda = computed(() => isSecretary.value || isManager.value)
    const canUploadAgendaFiles = computed(() => isSecretary.value || isManager.value)

    // Reports: only secretary can upload
    const canUploadReports = computed(() => isSecretary.value)

    // Management: only secretary
    const canAccessManagement = computed(() => isSecretary.value)

    const login = async (credentials: { username: string; password: string }) => {
        try {
            const response = await api.post('/auth/login', credentials)
            token.value = response.data.token
            user.value = response.data.user
            localStorage.setItem('token', token.value!)
            return true
        } catch (error) {
            console.error('Login failed:', error)
            throw error
        }
    }

    const logout = () => {
        token.value = null
        user.value = null
        localStorage.removeItem('token')
        window.location.href = '/login'
    }

    // Initialize user from token on page reload
    const initializeFromToken = async () => {
        if (token.value && !user.value) {
            try {
                const response = await api.get('/auth/me')
                user.value = response.data
            } catch (error) {
                // Token invalid, clear it
                logout()
            }
        }
    }

    return {
        // State
        user,
        token,

        // Auth status
        isAuthenticated,
        userRole,

        // Role checks
        isSecretary,
        isManager,
        isUser,

        // Permission checks
        canCreateMeeting,
        canEditMeeting,
        canDeleteMeeting,
        canCreateAgenda,
        canEditAgenda,
        canDeleteAgenda,
        canUploadAgendaFiles,
        canUploadReports,
        canAccessManagement,

        // Actions
        login,
        logout,
        initializeFromToken
    }
})

