/**
 * Runtime configuration loader
 * Loads config from /config.json at runtime (not build time)
 * This allows changing API URLs without rebuilding the frontend
 */

interface AppConfig {
    API_BASE_URL: string
    APP_TITLE: string
}

// Default config for development
const defaultConfig: AppConfig = {
    API_BASE_URL: '/api',
    APP_TITLE: 'MeetFlow'
}

let cachedConfig: AppConfig | null = null

/**
 * Load runtime config from /config.json
 * Returns cached config if already loaded
 */
export async function loadConfig(): Promise<AppConfig> {
    if (cachedConfig) {
        return cachedConfig
    }

    try {
        const response = await fetch('/config.json', {
            cache: 'no-cache' // Always get fresh config
        })

        if (!response.ok) {
            console.warn('Config load failed, using defaults')
            cachedConfig = defaultConfig
            return defaultConfig
        }

        const config = await response.json()
        cachedConfig = {
            ...defaultConfig,
            ...config
        }

        console.log('Runtime config loaded:', cachedConfig)
        return cachedConfig as AppConfig
    } catch (error) {
        console.warn('Config load error, using defaults:', error)
        cachedConfig = defaultConfig
        return defaultConfig
    }
}

/**
 * Get cached config (must call loadConfig first)
 */
export function getConfig(): AppConfig {
    if (!cachedConfig) {
        console.warn('Config not loaded yet, returning defaults')
        return defaultConfig
    }
    return cachedConfig
}

/**
 * Get API base URL from config
 */
export function getApiBaseUrl(): string {
    return getConfig().API_BASE_URL
}
