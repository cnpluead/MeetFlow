import { Hono } from 'hono'
import pgSql from '../config/database'
import mariaPool from '../config/mariadb'

const health = new Hono()

// Basic health check (no auth required)
health.get('/', async (c) => {
    return c.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: '1.1.4'
    })
})

// Detailed health check (no auth required, but provides DB status)
health.get('/detailed', async (c) => {
    const healthStatus: any = {
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: '1.1.4',
        services: {
            postgresql: { status: 'unknown' },
            mariadb: { status: 'unknown' }
        }
    }

    // Check PostgreSQL
    try {
        const pgResult = await pgSql`SELECT NOW() as time`
        healthStatus.services.postgresql = {
            status: 'healthy',
            responseTime: new Date().toISOString()
        }
    } catch (error) {
        healthStatus.services.postgresql = {
            status: 'unhealthy',
            error: 'Connection failed'
        }
        healthStatus.status = 'degraded'
    }

    // Check MariaDB
    try {
        const [mariaResult]: any = await mariaPool.query('SELECT NOW() as time')
        healthStatus.services.mariadb = {
            status: 'healthy',
            responseTime: new Date().toISOString()
        }
    } catch (error) {
        healthStatus.services.mariadb = {
            status: 'unhealthy',
            error: 'Connection failed'
        }
        healthStatus.status = 'degraded'
    }

    const httpStatus = healthStatus.status === 'ok' ? 200 : 503
    return c.json(healthStatus, httpStatus)
})

export default health
