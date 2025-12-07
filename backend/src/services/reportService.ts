import sql from '../config/database'
import type { Report } from '../types'

export const getAllReports = async () => {
  return await sql<Report[]>`
        SELECT * FROM meeting_reports 
        WHERE is_active = TRUE AND file_path IS NOT NULL
        ORDER BY meeting_date DESC
    `
}

export const uploadReport = async (id: number, filePath: string, fileSize: number, uploadedBy: string) => {
  const [updatedReport] = await sql<Report[]>`
        UPDATE meeting_reports SET
            file_path = ${filePath},
            file_size = ${fileSize},
            updated_by = ${uploadedBy},
            updated_at = NOW()
        WHERE id = ${id}
        RETURNING *
    `
  return updatedReport
}

export const getReportById = async (id: number) => {
  const [report] = await sql<Report[]>`
    SELECT * FROM meeting_reports 
    WHERE id = ${id} AND is_active = TRUE
  `
  return report
}
