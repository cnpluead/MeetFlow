import { Hono } from 'hono'
import { authMiddleware, requireSecretary } from '../middleware/auth'
import * as fileService from '../services/fileService'
import { logAction } from '../middleware/audit'
import type { User } from '../types'

type Variables = {
    user: User
}

const upload = new Hono<{ Variables: Variables }>()

upload.use('/*', authMiddleware)

// POST /api/upload - Single file upload (20MB max) - Secretary only
upload.post('/', requireSecretary, async (c) => {
    const body = await c.req.parseBody()
    const file = body['file']
    const user = c.get('user')

    if (!file || !(file instanceof File)) {
        return c.json({ error: 'No file provided' }, 400)
    }

    try {
        const filePath = await fileService.saveFile(file, 'uploads')
        return c.json({
            message: 'File uploaded successfully',
            file: {
                name: file.name,
                path: filePath,
                size: file.size,
                type: file.type,
                uploadedBy: user.username
            }
        })
    } catch (error) {
        console.error('Upload error:', error)
        return c.json({ error: 'File upload failed' }, 500)
    }
})

// POST /api/upload/multiple - Multiple files upload (max 10 files) - Secretary only
upload.post('/multiple', requireSecretary, async (c) => {
    const body = await c.req.parseBody()
    const files = body['files']
    const user = c.get('user')

    const fileList = Array.isArray(files) ? files.slice(0, 10) : (files ? [files] : [])

    if (fileList.length === 0) {
        return c.json({ error: 'No files provided' }, 400)
    }

    const uploadedFiles = []
    const errors = []

    for (const file of fileList) {
        if (file && file instanceof File) {
            try {
                const filePath = await fileService.saveFile(file, 'uploads')
                uploadedFiles.push({
                    name: file.name,
                    path: filePath,
                    size: file.size,
                    type: file.type,
                    uploadedBy: user.username
                })
            } catch (error) {
                errors.push({ name: file.name, error: 'Upload failed' })
            }
        }
    }

    return c.json({
        message: `${uploadedFiles.length} files uploaded successfully`,
        files: uploadedFiles,
        errors: errors.length > 0 ? errors : undefined
    })
})

export default upload

