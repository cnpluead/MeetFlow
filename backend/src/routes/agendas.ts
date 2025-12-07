import { Hono } from 'hono'
import { authMiddleware, requireSecretaryOrManager } from '../middleware/auth'
import * as agendaService from '../services/agendaService'
import * as fileService from '../services/fileService'
import { logAction } from '../middleware/audit'
import type { User } from '../types'

type Variables = {
    user: User
}

const agendas = new Hono<{ Variables: Variables }>()

agendas.use('/*', authMiddleware)

// GET /api/agendas - List all agendas (with optional search and meeting filter)
agendas.get('/', async (c) => {
    try {
        const search = c.req.query('search')
        const meetingNumber = c.req.query('meeting_number')
        const agendas = await agendaService.getAllAgendas(search, meetingNumber)
        return c.json(agendas)
    } catch (error) {
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// GET /api/agendas/:id - Get agenda by ID with files
agendas.get('/:id', async (c) => {
    const id = parseInt(c.req.param('id'))
    try {
        const agenda = await agendaService.getAgendaById(id)
        if (!agenda) {
            return c.json({ error: 'Agenda not found' }, 404)
        }
        return c.json(agenda)
    } catch (error) {
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// GET /api/agendas/:id/files - Get files for agenda
agendas.get('/:id/files', async (c) => {
    const id = parseInt(c.req.param('id'))
    try {
        const files = await agendaService.getAgendaFiles(id)
        return c.json(files)
    } catch (error) {
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// POST /api/agendas - Create agenda (Secretary or Manager)
agendas.post('/', requireSecretaryOrManager, async (c) => {
    const body = await c.req.json()
    const user = c.get('user')

    try {
        const newAgenda = await agendaService.createAgenda({
            ...body,
            created_by: user.username
        })
        if (newAgenda) {
            await logAction.createAgenda(user.username, newAgenda.id, c)
            return c.json(newAgenda, 201)
        }
        return c.json({ error: 'Failed to create agenda' }, 500)
    } catch (error) {
        console.error(error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// POST /api/agendas/with-files - Create agenda with files (max 5)
agendas.post('/with-files', requireSecretaryOrManager, async (c) => {
    const body = await c.req.parseBody()
    const user = c.get('user')

    try {
        // Parse JSON data from formData
        const agendaData = JSON.parse(body['data'] as string || '{}')

        // Create agenda first
        const newAgenda = await agendaService.createAgenda({
            ...agendaData,
            created_by: user.username
        })

        if (!newAgenda) {
            return c.json({ error: 'Failed to create agenda' }, 500)
        }

        // Handle files (max 5)
        const files = body['files']
        const fileList = Array.isArray(files) ? files.slice(0, 5) : (files ? [files] : [])
        const uploadedFiles = []

        for (const file of fileList) {
            if (file && file instanceof File) {
                const filePath = await fileService.saveFile(file, 'agendas')
                await agendaService.addFileToAgenda(newAgenda.id, file.name, filePath, file.size, user.username)
                uploadedFiles.push({ name: file.name, path: filePath })
            }
        }

        await logAction.createAgenda(user.username, newAgenda.id, c)
        return c.json({ agenda: newAgenda, files: uploadedFiles }, 201)
    } catch (error) {
        console.error('Error creating agenda with files:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// PUT /api/agendas/:id - Update agenda (Secretary or Manager)
agendas.put('/:id', requireSecretaryOrManager, async (c) => {
    const id = parseInt(c.req.param('id'))
    const body = await c.req.json()
    const user = c.get('user')

    try {
        const updatedAgenda = await agendaService.updateAgenda(id, {
            ...body,
            updated_by: user.username
        })
        await logAction.updateAgenda(user.username, id, c)
        return c.json(updatedAgenda)
    } catch (error) {
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// PUT /api/agendas/:id/with-files - Update agenda with files
agendas.put('/:id/with-files', requireSecretaryOrManager, async (c) => {
    const id = parseInt(c.req.param('id'))
    const body = await c.req.parseBody()
    const user = c.get('user')

    try {
        // Parse JSON data from formData
        const agendaData = JSON.parse(body['data'] as string || '{}')

        // Update agenda
        const updatedAgenda = await agendaService.updateAgenda(id, {
            ...agendaData,
            updated_by: user.username
        })

        // Handle new files (max 5)
        const files = body['files']
        const fileList = Array.isArray(files) ? files.slice(0, 5) : (files ? [files] : [])
        const uploadedFiles = []

        for (const file of fileList) {
            if (file && file instanceof File) {
                const filePath = await fileService.saveFile(file, 'agendas')
                await agendaService.addFileToAgenda(id, file.name, filePath, file.size, user.username)
                uploadedFiles.push({ name: file.name, path: filePath })
            }
        }

        await logAction.updateAgenda(user.username, id, c)
        return c.json({ agenda: updatedAgenda, newFiles: uploadedFiles })
    } catch (error) {
        console.error('Error updating agenda with files:', error)
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// DELETE /api/agendas/:id - Soft delete agenda (Secretary or Manager)
agendas.delete('/:id', requireSecretaryOrManager, async (c) => {
    const id = parseInt(c.req.param('id'))
    const user = c.get('user')

    try {
        await agendaService.deleteAgenda(id)
        await logAction.softDeleteAgenda(user.username, id, c)
        return c.json({ message: 'Agenda deleted' })
    } catch (error) {
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// POST /api/agendas/:id/upload - Upload files to existing agenda
agendas.post('/:id/upload', requireSecretaryOrManager, async (c) => {
    const id = parseInt(c.req.param('id'))
    const body = await c.req.parseBody()
    const files = body['files']
    const user = c.get('user')

    // Handle multiple files (max 5)
    const fileList = Array.isArray(files) ? files.slice(0, 5) : (files ? [files] : [])
    const uploadedFiles = []

    try {
        for (const file of fileList) {
            if (file && file instanceof File) {
                const filePath = await fileService.saveFile(file, 'agendas')
                await agendaService.addFileToAgenda(id, file.name, filePath, file.size, user.username)
                uploadedFiles.push({ name: file.name, path: filePath })
            }
        }
        return c.json({ message: 'Files uploaded', files: uploadedFiles })
    } catch (error) {
        console.error('File upload error:', error)
        return c.json({ error: 'File upload failed' }, 500)
    }
})

export default agendas

