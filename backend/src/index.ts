import { Hono } from 'hono'
import { cors } from 'hono/cors'

import authRoutes from './routes/auth'
import meetingsRoutes from './routes/meetings'
import agendasRoutes from './routes/agendas'
import reportsRoutes from './routes/reports'
import managementRoutes from './routes/management'
import healthRoutes from './routes/health'
import uploadRoutes from './routes/upload'

const app = new Hono()

// CORS configuration from environment
const corsOrigins = process.env.CORS_ORIGINS?.split(',') || ['*']
app.use('/*', cors({
    origin: corsOrigins,
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}))

app.get('/', (c) => c.text('MeetFlow API v1.1.4'))

app.route('/api/auth', authRoutes)
app.route('/api/meetings', meetingsRoutes)
app.route('/api/agendas', agendasRoutes)
app.route('/api/reports', reportsRoutes)
app.route('/api/management', managementRoutes)
app.route('/api/health', healthRoutes)
app.route('/api/upload', uploadRoutes)

const port = parseInt(process.env.BACKEND_PORT || process.env.PORT || '3001')
const host = process.env.HOST || '0.0.0.0' // Bind to all interfaces for network access

console.log(`🚀 Server running on http://${host}:${port}`)

export default {
    port,
    hostname: host,
    fetch: app.fetch
}



