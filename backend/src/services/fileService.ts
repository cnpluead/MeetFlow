import { mkdir, unlink } from 'node:fs/promises'
import { join } from 'node:path'

const UPLOAD_DIR = 'uploads'
const MAX_FILE_SIZE = 20 * 1024 * 1024 // 20MB

// Supported file types per PRD
const ALLOWED_EXTENSIONS = [
    // Documents
    'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'md', 'csv',
    // Images
    'jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg',
    // Archives
    'zip', 'rar', '7z', 'tar', 'gz',
    // Video
    'mp4', 'mpeg', 'mov', 'avi', 'wmv',
    // Audio
    'mp3', 'wav', 'ogg'
]

/**
 * Safely encode Thai filename
 */
const sanitizeFilename = (filename: string): string => {
    // Fix Thai filename encoding (latin1 to utf8)
    try {
        const utf8Name = Buffer.from(filename, 'latin1').toString('utf8')
        // Remove unsafe characters, keep Thai characters
        const safeName = utf8Name.replace(/[^\wก-ฮะ-์\. \-]/g, '')
        return safeName || 'file'
    } catch {
        return filename.replace(/[^\w\. \-]/g, '') || 'file'
    }
}

/**
 * Validate file type
 */
const isValidFileType = (filename: string): boolean => {
    const ext = filename.split('.').pop()?.toLowerCase()
    return ext ? ALLOWED_EXTENSIONS.includes(ext) : false
}

/**
 * Validate file size (20MB max)
 */
const isValidFileSize = (size: number): boolean => {
    return size <= MAX_FILE_SIZE
}

/**
 * Save file to disk with Thai filename support
 */
export const saveFile = async (file: File, subDir: string = ''): Promise<string> => {
    // Validate file size
    if (!isValidFileSize(file.size)) {
        throw new Error(`File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit`)
    }

    // Validate file type
    if (!isValidFileType(file.name)) {
        throw new Error(`File type not allowed. Supported types: ${ALLOWED_EXTENSIONS.join(', ')}`)
    }

    const uploadPath = join(process.cwd(), UPLOAD_DIR, subDir)
    await mkdir(uploadPath, { recursive: true })

    // Sanitize filename for Thai support
    const safeFileName = sanitizeFilename(file.name)
    const fileName = `${Date.now()}_${safeFileName}`
    const filePath = join(uploadPath, fileName)

    await Bun.write(filePath, file)

    // Return relative path for DB storage (use forward slashes)
    return join(UPLOAD_DIR, subDir, fileName).replace(/\\/g, '/')
}

/**
 * Delete file from disk
 */
export const deleteFile = async (filePath: string): Promise<boolean> => {
    try {
        const fullPath = join(process.cwd(), filePath)
        await unlink(fullPath)
        return true
    } catch (error) {
        console.error('Delete file error:', error)
        return false
    }
}

/**
 * Get file type category from extension
 */
export const getFileCategory = (filename: string): string => {
    const ext = filename.split('.').pop()?.toLowerCase() || ''

    if (['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'md', 'csv'].includes(ext)) {
        return 'document'
    }
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'].includes(ext)) {
        return 'image'
    }
    if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
        return 'archive'
    }
    if (['mp4', 'mpeg', 'mov', 'avi', 'wmv'].includes(ext)) {
        return 'video'
    }
    if (['mp3', 'wav', 'ogg'].includes(ext)) {
        return 'audio'
    }
    return 'other'
}

