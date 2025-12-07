import sql from '../config/database'
import type { Agenda } from '../types'

export const getAllAgendas = async (search?: string, meetingNumber?: string) => {
  let query

  if (meetingNumber) {
    query = sql<Agenda[]>`
      SELECT ma.*, mr.meeting_title 
      FROM meeting_agendas ma
      LEFT JOIN meeting_reports mr ON ma.meeting_number = mr.meeting_number
      WHERE ma.is_active = TRUE AND ma.meeting_number = ${meetingNumber}
      ORDER BY ma.agenda_number ASC
    `
  } else if (search) {
    const searchPattern = `%${search}%`
    query = sql<Agenda[]>`
      SELECT ma.*, mr.meeting_title 
      FROM meeting_agendas ma
      LEFT JOIN meeting_reports mr ON ma.meeting_number = mr.meeting_number
      WHERE ma.is_active = TRUE 
      AND (
        ma.agenda_number ILIKE ${searchPattern}
        OR ma.agenda_topic ILIKE ${searchPattern}
        OR ma.submitting_department ILIKE ${searchPattern}
        OR mr.meeting_title ILIKE ${searchPattern}
      )
      ORDER BY ma.created_at DESC
    `
  } else {
    query = sql<Agenda[]>`
      SELECT ma.*, mr.meeting_title 
      FROM meeting_agendas ma
      LEFT JOIN meeting_reports mr ON ma.meeting_number = mr.meeting_number
      WHERE ma.is_active = TRUE 
      ORDER BY ma.created_at DESC
    `
  }

  return await query
}

export const getAgendaById = async (id: number) => {
  const [agenda] = await sql`
    SELECT ma.*, mr.meeting_title,
      (SELECT json_agg(af.*) 
       FROM agenda_files af 
       WHERE af.agenda_id = ma.id AND af.is_active = TRUE
      ) as files
    FROM meeting_agendas ma
    LEFT JOIN meeting_reports mr ON ma.meeting_number = mr.meeting_number
    WHERE ma.id = ${id} AND ma.is_active = TRUE
  `
  return agenda
}

export const getAgendaFiles = async (agendaId: number) => {
  return await sql`
    SELECT * FROM agenda_files 
    WHERE agenda_id = ${agendaId} AND is_active = TRUE
    ORDER BY created_at DESC
  `
}

export const getAgendasByMeetingId = async (meetingId: number) => {
  // First get meeting_number from meeting_id
  const [meeting] = await sql`SELECT meeting_number FROM meeting_reports WHERE id = ${meetingId}`

  if (!meeting) return []

  return await sql<Agenda[]>`
    SELECT * FROM meeting_agendas 
    WHERE meeting_number = ${meeting.meeting_number} AND is_active = TRUE
    ORDER BY agenda_number ASC
  `
}

export const createAgenda = async (agenda: Partial<Agenda>) => {
  const [newAgenda] = await sql<Agenda[]>`
    INSERT INTO meeting_agendas (
      meeting_number, agenda_number, agenda_topic, agenda_type, 
      submitting_department, description, file_path, file_size, created_by
    ) VALUES (
      ${agenda.meeting_number || ''}, ${agenda.agenda_number || ''}, ${agenda.agenda_topic || ''}, 
      ${agenda.agenda_type || ''}, ${agenda.submitting_department || ''}, ${agenda.description || ''},
      ${agenda.file_path || null}, ${agenda.file_size || null}, ${agenda.created_by || 'system'}
    )
    RETURNING *
  `
  return newAgenda
}

export const updateAgenda = async (id: number, agenda: Partial<Agenda>) => {
  const [updatedAgenda] = await sql<Agenda[]>`
    UPDATE meeting_agendas SET
      meeting_number = COALESCE(${agenda.meeting_number}, meeting_number),
      agenda_number = COALESCE(${agenda.agenda_number}, agenda_number),
      agenda_topic = COALESCE(${agenda.agenda_topic}, agenda_topic),
      agenda_type = COALESCE(${agenda.agenda_type}, agenda_type),
      submitting_department = COALESCE(${agenda.submitting_department}, submitting_department),
      description = COALESCE(${agenda.description}, description),
      updated_by = ${agenda.updated_by || 'system'}
    WHERE id = ${id}
    RETURNING *
  `
  return updatedAgenda
}

export const deleteAgenda = async (id: number) => {
  // Soft delete the agenda
  await sql`
    UPDATE meeting_agendas 
    SET is_active = FALSE, deleted_at = NOW() 
    WHERE id = ${id}
  `

  // Also soft delete related files
  await sql`
    UPDATE agenda_files 
    SET is_active = FALSE, deleted_at = NOW() 
    WHERE agenda_id = ${id}
  `

  return { message: 'Agenda deleted successfully' }
}

export const addFileToAgenda = async (agendaId: number, fileName: string, filePath: string, fileSize: number, uploadedBy: string) => {
  const [newFile] = await sql`
    INSERT INTO agenda_files (
      agenda_id, file_name, file_path, file_size, uploaded_by
    ) VALUES (
      ${agendaId}, ${fileName}, ${filePath}, ${fileSize}, ${uploadedBy}
    )
    RETURNING *
  `
  return newFile
}

/**
 * Deactivate all agendas for a meeting when a report is uploaded
 * This marks the meeting as "completed" - agendas are preserved but hidden from active views
 */
export const deactivateAgendasByMeetingNumber = async (meetingNumber: string) => {
  const result = await sql`
    UPDATE meeting_agendas 
    SET is_active = FALSE, 
        updated_at = NOW()
    WHERE meeting_number = ${meetingNumber}
    RETURNING id
  `
  return result.length // Return count of deactivated agendas
}
