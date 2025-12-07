import axios, { type AxiosInstance } from 'axios'
import { getApiBaseUrl } from '@/config/runtime'

let api: AxiosInstance | null = null

/**
 * Initialize API instance with runtime config
 * Must be called after loadConfig() in main.ts
 */
export function initializeApi(): AxiosInstance {
    const baseURL = getApiBaseUrl()

    api = axios.create({
        baseURL,
        headers: {
            'Content-Type': 'application/json'
        }
    })

    // Request interceptor - add auth token
    api.interceptors.request.use(config => {
        const token = localStorage.getItem('token')
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    })

    // Response interceptor - handle 401
    api.interceptors.response.use(
        response => response,
        error => {
            if (error.response?.status === 401) {
                localStorage.removeItem('token')
                window.location.href = '/login'
            }
            return Promise.reject(error)
        }
    )

    console.log('API initialized with baseURL:', baseURL)
    return api
}

/**
 * Get API instance (must call initializeApi first)
 */
export function getApi(): AxiosInstance {
    if (!api) {
        // Fallback: create with default if not initialized
        return initializeApi()
    }
    return api
}

// Export default getter for backward compatibility
export default {
    get: (...args: Parameters<AxiosInstance['get']>) => getApi().get(...args),
    post: (...args: Parameters<AxiosInstance['post']>) => getApi().post(...args),
    put: (...args: Parameters<AxiosInstance['put']>) => getApi().put(...args),
    delete: (...args: Parameters<AxiosInstance['delete']>) => getApi().delete(...args),
    patch: (...args: Parameters<AxiosInstance['patch']>) => getApi().patch(...args),
}

