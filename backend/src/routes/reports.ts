import { Hono } from 'hono'
import { authMiddleware, requireSecretary } from '../middleware/auth'
import * as reportService from '../services/reportService'
import * as fileService from '../services/fileService'
import * as agendaService from '../services/agendaService'
import { logAction } from '../middleware/audit'
import type { User } from '../types'

type Variables = {
    user: User
}

const reports = new Hono<{ Variables: Variables }>()

reports.use('/*', authMiddleware)

// GET /api/reports - List all reports (all authenticated users can view)
reports.get('/', async (c) => {
    try {
        const reports = await reportService.getAllReports()
        return c.json(reports)
    } catch (error) {
        return c.json({ error: 'Internal server error' }, 500)
    }
})

// POST /api/reports/:id/upload - Upload single report file (Secretary only)
reports.post('/:id/upload', requireSecretary, async (c) => {
    const id = parseInt(c.req.param('id'))
    const body = await c.req.parseBody()
    const file = body['file']
    const user = c.get('user')

    if (file && file instanceof File) {
        try {
            const filePath = await fileService.saveFile(file, 'reports')
            const updatedReport = await reportService.uploadReport(id, filePath, file.size, user.username)

            // Deactivate all agendas for this meeting after report upload
            // This marks the meeting as "completed"
            if (updatedReport && updatedReport.meeting_number) {
                const deactivatedCount = await agendaService.deactivateAgendasByMeetingNumber(updatedReport.meeting_number)
                console.log(`📝 Deactivated ${deactivatedCount} agendas for meeting ${updatedReport.meeting_number}`)
            }

            await logAction.uploadReport(user.username, id, c)
            return c.json(updatedReport)
        } catch (error) {
            console.error('File upload error:', error)
            return c.json({ error: 'File upload failed' }, 500)
        }
    }

    return c.json({ error: 'No file uploaded' }, 400)
})

// POST /api/reports/:id/upload-multiple - Upload multiple report files (Secretary only)
reports.post('/:id/upload-multiple', requireSecretary, async (c) => {
    const id = parseInt(c.req.param('id'))
    const body = await c.req.parseBody()
    const files = body['files']
    const user = c.get('user')

    // Handle multiple files (max 10)
    const fileList = Array.isArray(files) ? files.slice(0, 10) : (files ? [files] : [])

    if (fileList.length === 0) {
        return c.json({ error: 'No files uploaded' }, 400)
    }

    const uploadedFiles = []
    const errors = []

    for (const file of fileList) {
        if (file && file instanceof File) {
            try {
                const filePath = await fileService.saveFile(file, 'reports')
                await reportService.uploadReport(id, filePath, file.size, user.username)
                uploadedFiles.push({ name: file.name, path: filePath })
            } catch (error) {
                errors.push({ name: file.name, error: 'Upload failed' })
            }
        }
    }

    if (uploadedFiles.length > 0) {
        await logAction.uploadMultipleReports(user.username, id, uploadedFiles.length, c)
    }

    return c.json({
        message: `${uploadedFiles.length} files uploaded successfully`,
        files: uploadedFiles,
        errors: errors.length > 0 ? errors : undefined
    })
})

// GET /api/reports/:id/download - Download report file (all authenticated users)
reports.get('/:id/download', async (c) => {
    const id = parseInt(c.req.param('id'))

    try {
        const report = await reportService.getReportById(id)

        if (!report || !report.file_path) {
            return c.json({ error: 'Report file not found' }, 404)
        }

        const filePath = report.file_path
        const fullPath = `${process.cwd()}/${filePath}`

        // Check if file exists
        const file = Bun.file(fullPath)
        const exists = await file.exists()

        if (!exists) {
            return c.json({ error: 'File does not exist on server' }, 404)
        }

        // Get filename from path
        const fileName = filePath.split('/').pop() || 'report.pdf'

        // Determine content type
        const ext = fileName.split('.').pop()?.toLowerCase()
        let contentType = 'application/octet-stream'
        if (ext === 'pdf') contentType = 'application/pdf'
        else if (ext === 'doc') contentType = 'application/msword'
        else if (ext === 'docx') contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

        // Stream the file
        const arrayBuffer = await file.arrayBuffer()

        return new Response(arrayBuffer, {
            headers: {
                'Content-Type': contentType,
                'Content-Disposition': `attachment; filename="${encodeURIComponent(fileName)}"`,
                'Content-Length': file.size.toString()
            }
        })
    } catch (error) {
        console.error('Download error:', error)
        return c.json({ error: 'Download failed' }, 500)
    }
})

// POST /api/reports/sync-agendas - Deactivate agendas for all meetings with existing reports (Secretary only)
reports.post('/sync-agendas', requireSecretary, async (c) => {
    try {
        const allReports = await reportService.getAllReports()

        let totalDeactivated = 0
        const synced: { meeting_number: string; deactivated: number }[] = []

        for (const report of allReports) {
            if (report.meeting_number && report.file_path) {
                const count = await agendaService.deactivateAgendasByMeetingNumber(report.meeting_number)
                totalDeactivated += count
                if (count > 0) {
                    synced.push({ meeting_number: report.meeting_number, deactivated: count })
                }
            }
        }

        console.log(`🔄 Synced: deactivated ${totalDeactivated} agendas across ${synced.length} meetings`)

        return c.json({
            message: `Synced successfully`,
            total_deactivated: totalDeactivated,
            meetings_affected: synced
        })
    } catch (error) {
        console.error('Sync error:', error)
        return c.json({ error: 'Sync failed' }, 500)
    }
})

export default reports

