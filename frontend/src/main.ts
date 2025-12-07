import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './style.css'
import { loadConfig } from './config/runtime'
import { initializeApi } from './services/api'
import { useAuthStore } from './stores/auth'

// Initialize app with runtime config
async function bootstrap() {
    // Load runtime config first
    await loadConfig()

    // Initialize API with loaded config
    initializeApi()

    // Create Vue app with Pinia
    const app = createApp(App)
    const pinia = createPinia()
    app.use(pinia)
    app.use(router)

    // Initialize auth store from token (for page reloads)
    const authStore = useAuthStore()
    await authStore.initializeFromToken()

    app.mount('#app')
}

bootstrap()

