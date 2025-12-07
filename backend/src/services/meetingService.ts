import sql from '../config/database'
import type { Meeting } from '../types'

export const getAllMeetings = async (search?: string) => {
  if (search) {
    const searchPattern = `%${search}%`
    return await sql<Meeting[]>`
            SELECT * FROM meeting_reports 
            WHERE is_active = TRUE 
            AND (
                meeting_number ILIKE ${searchPattern}
                OR meeting_title ILIKE ${searchPattern}
                OR location ILIKE ${searchPattern}
                OR department ILIKE ${searchPattern}
            )
            ORDER BY meeting_date DESC, meeting_time DESC
        `
  }

  return await sql<Meeting[]>`
        SELECT * FROM meeting_reports 
        WHERE is_active = TRUE 
        ORDER BY meeting_date DESC, meeting_time DESC
    `
}

export const getMeetingsWithStats = async () => {
  return await sql`
        SELECT mr.*, 
            COUNT(ma.id) FILTER (WHERE ma.is_active = TRUE) as agenda_count
        FROM meeting_reports mr
        LEFT JOIN meeting_agendas ma ON mr.meeting_number = ma.meeting_number
        WHERE mr.is_active = TRUE
        GROUP BY mr.id
        ORDER BY mr.meeting_date DESC, mr.meeting_time DESC
    `
}

export const getMeetingsWithReports = async () => {
  return await sql<Meeting[]>`
        SELECT * FROM meeting_reports 
        WHERE is_active = TRUE 
        AND file_path IS NOT NULL
        ORDER BY meeting_date DESC, meeting_time DESC
    `
}

export const getMeetingsWithoutReports = async () => {
  return await sql<Meeting[]>`
        SELECT * FROM meeting_reports 
        WHERE is_active = TRUE 
        AND (file_path IS NULL OR file_path = '')
        ORDER BY meeting_date DESC, meeting_time DESC
    `
}

export const getMeetingById = async (id: number) => {
  const [meeting] = await sql<Meeting[]>`
        SELECT * FROM meeting_reports 
        WHERE id = ${id} AND is_active = TRUE
    `
  return meeting
}

export const createMeeting = async (meeting: Partial<Meeting>) => {
  const [newMeeting] = await sql<Meeting[]>`
        INSERT INTO meeting_reports (
            meeting_number, meeting_title, meeting_date, meeting_time, 
            location, department, created_by
        ) VALUES (
            ${meeting.meeting_number || ''}, ${meeting.meeting_title || ''}, ${meeting.meeting_date || null}, ${meeting.meeting_time || null}, 
            ${meeting.location || ''}, ${meeting.department || ''}, ${meeting.created_by || ''}
        )
        RETURNING *
    `
  return newMeeting
}

export const updateMeeting = async (id: number, meeting: Partial<Meeting>) => {
  const [updatedMeeting] = await sql<Meeting[]>`
        UPDATE meeting_reports SET
            meeting_number = ${meeting.meeting_number || ''},
            meeting_title = ${meeting.meeting_title || ''},
            meeting_date = ${meeting.meeting_date || null},
            meeting_time = ${meeting.meeting_time || null},
            location = ${meeting.location || ''},
            department = ${meeting.department || ''},
            updated_by = ${meeting.updated_by || null}
        WHERE id = ${id}
        RETURNING *
    `
  return updatedMeeting
}

export const deleteMeeting = async (id: number) => {
  await sql`
        UPDATE meeting_reports 
        SET is_active = FALSE, deleted_at = NOW() 
        WHERE id = ${id}
    `
  return { message: 'Meeting deleted successfully' }
}

