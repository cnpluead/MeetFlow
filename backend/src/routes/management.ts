import { Hono } from 'hono'
import { authMiddleware, requireSecretary } from '../middleware/auth'
import pgSql from '../config/database'
import { logAction } from '../middleware/audit'
import type { User } from '../types'

type Variables = {
    user: User
}

const management = new Hono<{ Variables: Variables }>()

management.use('/*', authMiddleware)
management.use('/*', requireSecretary) // All management routes require secretary role

// GET /api/management/statistics - System statistics
management.get('/statistics', async (c) => {
    try {
        const [stats] = await pgSql`
            SELECT 
                (SELECT COUNT(*) FROM meeting_reports WHERE is_active = TRUE) as total_meetings,
                (SELECT COUNT(*) FROM meeting_agendas WHERE is_active = TRUE) as total_agendas,
                (SELECT COUNT(*) FROM meeting_files) as total_meeting_files,
                (SELECT COUNT(*) FROM agenda_files WHERE is_active = TRUE) as total_agenda_files,
                (SELECT COUNT(*) FROM users WHERE is_active = TRUE) as total_users
        `
        return c.json(stats)
    } catch (error) {
        console.error('Statistics error:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// GET /api/management/storage-breakdown - Storage usage by type
management.get('/storage-breakdown', async (c) => {
    try {
        const result = await pgSql`
            SELECT 
                COALESCE((SELECT SUM(file_size) FROM meeting_reports WHERE file_path IS NOT NULL AND is_active = TRUE), 0) as meeting_reports_size,
                COALESCE((SELECT SUM(file_size) FROM meeting_files), 0) as meeting_files_size,
                COALESCE((SELECT SUM(file_size) FROM agenda_files WHERE is_active = TRUE), 0) as agenda_files_size,
                COALESCE((SELECT SUM(file_size) FROM meeting_agendas WHERE file_path IS NOT NULL AND is_active = TRUE), 0) as agenda_reports_size
        `

        const storage = result[0] || {
            meeting_reports_size: 0,
            meeting_files_size: 0,
            agenda_files_size: 0,
            agenda_reports_size: 0
        }

        const total = Number(storage.meeting_reports_size || 0) +
            Number(storage.meeting_files_size || 0) +
            Number(storage.agenda_files_size || 0) +
            Number(storage.agenda_reports_size || 0)

        return c.json({
            ...storage,
            total_size: total,
            total_size_formatted: formatBytes(total)
        })
    } catch (error) {
        console.error('Storage breakdown error:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// GET /api/management/recent-activities - Recent audit log entries
management.get('/recent-activities', async (c) => {
    try {
        const limit = parseInt(c.req.query('limit') || '50')
        const activities = await pgSql`
            SELECT * FROM audit_logs 
            ORDER BY created_at DESC 
            LIMIT ${limit}
        `
        return c.json(activities)
    } catch (error) {
        console.error('Recent activities error:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// GET /api/management/meetings - All meetings for management
management.get('/meetings', async (c) => {
    try {
        const meetings = await pgSql`
            SELECT mr.*, 
                COUNT(ma.id) FILTER (WHERE ma.is_active = TRUE) as agenda_count,
                COUNT(mf.id) as file_count
            FROM meeting_reports mr
            LEFT JOIN meeting_agendas ma ON mr.meeting_number = ma.meeting_number
            LEFT JOIN meeting_files mf ON mr.id = mf.meeting_id
            WHERE mr.is_active = TRUE
            GROUP BY mr.id
            ORDER BY mr.created_at DESC
        `
        return c.json(meetings)
    } catch (error) {
        console.error('Management meetings error:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// GET /api/management/agendas - All agendas for management
management.get('/agendas', async (c) => {
    try {
        const agendas = await pgSql`
            SELECT ma.*, mr.meeting_title,
                COUNT(af.id) FILTER (WHERE af.is_active = TRUE) as file_count
            FROM meeting_agendas ma
            LEFT JOIN meeting_reports mr ON ma.meeting_number = mr.meeting_number
            LEFT JOIN agenda_files af ON ma.id = af.agenda_id
            WHERE ma.is_active = TRUE
            GROUP BY ma.id, mr.meeting_title
            ORDER BY ma.created_at DESC
        `
        return c.json(agendas)
    } catch (error) {
        console.error('Management agendas error:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// GET /api/management/files - All files for management
management.get('/files', async (c) => {
    try {
        const meetingFiles = await pgSql`
            SELECT 'meeting' as type, mf.*, mr.meeting_title
            FROM meeting_files mf
            LEFT JOIN meeting_reports mr ON mf.meeting_id = mr.id
            ORDER BY mf.created_at DESC
        `

        const agendaFiles = await pgSql`
            SELECT 'agenda' as type, af.*, ma.agenda_topic
            FROM agenda_files af
            LEFT JOIN meeting_agendas ma ON af.agenda_id = ma.id
            WHERE af.is_active = TRUE
            ORDER BY af.created_at DESC
        `

        return c.json({
            meeting_files: meetingFiles,
            agenda_files: agendaFiles,
            total_count: meetingFiles.length + agendaFiles.length
        })
    } catch (error) {
        console.error('Management files error:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// DELETE /api/management/files/:type/:id - Delete specific file
management.delete('/files/:type/:id', async (c) => {
    const type = c.req.param('type')
    const id = parseInt(c.req.param('id'))
    const user = c.get('user')

    try {
        if (type === 'meeting') {
            await pgSql`DELETE FROM meeting_files WHERE id = ${id}`
        } else if (type === 'agenda') {
            await pgSql`
                UPDATE agenda_files 
                SET is_active = FALSE, deleted_at = NOW() 
                WHERE id = ${id}
            `
        } else {
            return c.json({ error: 'Invalid file type' }, 400)
        }

        return c.json({ message: 'File deleted successfully' })
    } catch (error) {
        console.error('Delete file error:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// POST /api/management/meetings/bulk-delete - Bulk delete meetings
management.post('/meetings/bulk-delete', async (c) => {
    const { ids } = await c.req.json()
    const user = c.get('user')

    if (!Array.isArray(ids) || ids.length === 0) {
        return c.json({ error: 'No meeting IDs provided' }, 400)
    }

    try {
        await pgSql`
            UPDATE meeting_reports 
            SET is_active = FALSE, deleted_at = NOW() 
            WHERE id = ANY(${ids})
        `

        await logAction.bulkDeleteMeetings(user.username, ids.length, c)
        return c.json({ message: `${ids.length} meetings deleted successfully` })
    } catch (error) {
        console.error('Bulk delete meetings error:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// POST /api/management/agendas/bulk-delete - Bulk soft delete agendas
management.post('/agendas/bulk-delete', async (c) => {
    const { ids } = await c.req.json()
    const user = c.get('user')

    if (!Array.isArray(ids) || ids.length === 0) {
        return c.json({ error: 'No agenda IDs provided' }, 400)
    }

    try {
        // Soft delete agendas
        await pgSql`
            UPDATE meeting_agendas 
            SET is_active = FALSE, deleted_at = NOW() 
            WHERE id = ANY(${ids})
        `

        // Also soft delete related files
        await pgSql`
            UPDATE agenda_files 
            SET is_active = FALSE, deleted_at = NOW() 
            WHERE agenda_id = ANY(${ids})
        `

        await logAction.bulkSoftDeleteAgendas(user.username, ids.length, c)
        return c.json({ message: `${ids.length} agendas deleted successfully` })
    } catch (error) {
        console.error('Bulk delete agendas error:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// Helper function to format bytes
function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export default management

