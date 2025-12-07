import { Hono } from 'hono'
import { authMiddleware, requireSecretary } from '../middleware/auth'
import * as meetingService from '../services/meetingService'
import { logAction } from '../middleware/audit'
import type { User } from '../types'

type Variables = {
    user: User
}

const meetings = new Hono<{ Variables: Variables }>()

meetings.use('/*', authMiddleware)

// GET /api/meetings - List all meetings (with optional search)
meetings.get('/', async (c) => {
    try {
        const search = c.req.query('search')
        const meetings = await meetingService.getAllMeetings(search)
        return c.json(meetings)
    } catch (error) {
        console.error('Error fetching meetings:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// GET /api/meetings/with-stats - Meetings with agenda count
meetings.get('/with-stats', async (c) => {
    try {
        const meetings = await meetingService.getMeetingsWithStats()
        return c.json(meetings)
    } catch (error) {
        console.error('Error fetching meetings with stats:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// GET /api/meetings/with-reports - Meetings that have reports
meetings.get('/with-reports', async (c) => {
    try {
        const meetings = await meetingService.getMeetingsWithReports()
        return c.json(meetings)
    } catch (error) {
        console.error('Error fetching meetings with reports:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// GET /api/meetings/without-reports - Meetings without reports
meetings.get('/without-reports', async (c) => {
    try {
        const meetings = await meetingService.getMeetingsWithoutReports()
        return c.json(meetings)
    } catch (error) {
        console.error('Error fetching meetings without reports:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// GET /api/meetings/:id - Get meeting by ID
meetings.get('/:id', async (c) => {
    const id = parseInt(c.req.param('id'))
    try {
        const meeting = await meetingService.getMeetingById(id)
        if (!meeting) {
            return c.json({ error: 'Meeting not found' }, 404)
        }
        return c.json(meeting)
    } catch (error) {
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// POST /api/meetings - Create meeting (legacy, with potential file)
meetings.post('/', requireSecretary, async (c) => {
    const body = await c.req.json()
    const user = c.get('user')

    try {
        const newMeeting = await meetingService.createMeeting({
            ...body,
            created_by: user.username
        })
        if (newMeeting) {
            await logAction.createMeeting(user.username, newMeeting.id, c)
            return c.json(newMeeting, 201)
        }
        return c.json({ error: 'Failed to create meeting' }, 500)
    } catch (error) {
        console.error('Error creating meeting:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// POST /api/meetings/create - Create meeting without file
meetings.post('/create', requireSecretary, async (c) => {
    const body = await c.req.json()
    const user = c.get('user')

    try {
        const newMeeting = await meetingService.createMeeting({
            ...body,
            created_by: user.username
        })
        if (newMeeting) {
            await logAction.createMeeting(user.username, newMeeting.id, c)
            return c.json(newMeeting, 201)
        }
        return c.json({ error: 'Failed to create meeting' }, 500)
    } catch (error) {
        console.error('Error creating meeting:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// PUT /api/meetings/:id - Update meeting
meetings.put('/:id', requireSecretary, async (c) => {
    const id = parseInt(c.req.param('id'))
    const body = await c.req.json()
    const user = c.get('user')

    try {
        const updatedMeeting = await meetingService.updateMeeting(id, {
            ...body,
            updated_by: user.id
        })
        await logAction.updateMeeting(user.username, id, c)
        return c.json(updatedMeeting)
    } catch (error) {
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// DELETE /api/meetings/:id - Delete meeting (soft delete)
meetings.delete('/:id', requireSecretary, async (c) => {
    const id = parseInt(c.req.param('id'))
    const user = c.get('user')

    try {
        await meetingService.deleteMeeting(id)
        await logAction.deleteMeeting(user.username, id, c)
        return c.json({ message: 'Meeting deleted' })
    } catch (error) {
        return c.json({ error: 'Internal server error' }, 500)
    }
})

export default meetings

