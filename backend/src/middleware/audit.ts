import pgSql from '../config/database'
import type { Context } from 'hono'

interface AuditLogEntry {
    username: string
    action: string
    resourceType: string
    resourceId?: number | null
    details?: string | null
    ipAddress?: string
    userAgent?: string
}

/**
 * Log an action to the audit_logs table
 */
export const auditLog = async (entry: AuditLogEntry, c?: Context) => {
    try {
        const ipAddress = c?.req.header('x-forwarded-for') ||
            c?.req.header('x-real-ip') ||
            'unknown'
        const userAgent = c?.req.header('user-agent') || 'unknown'

        await pgSql`
            INSERT INTO audit_logs (
                username, action, resource_type, resource_id, 
                details, ip_address, user_agent, created_at
            ) VALUES (
                ${entry.username},
                ${entry.action},
                ${entry.resourceType},
                ${entry.resourceId || null},
                ${entry.details || null},
                ${ipAddress},
                ${userAgent},
                NOW()
            )
        `
    } catch (error) {
        console.error('Audit log error:', error)
        // Don't throw - audit logging should not break the main flow
    }
}

/**
 * Helper function to log common actions
 */
export const logAction = {
    login: (username: string, c?: Context) =>
        auditLog({ username, action: 'login', resourceType: 'auth' }, c),

    logout: (username: string, c?: Context) =>
        auditLog({ username, action: 'logout', resourceType: 'auth' }, c),

    createMeeting: (username: string, meetingId: number, c?: Context) =>
        auditLog({ username, action: 'create_meeting', resourceType: 'meeting', resourceId: meetingId }, c),

    updateMeeting: (username: string, meetingId: number, c?: Context) =>
        auditLog({ username, action: 'update_meeting', resourceType: 'meeting', resourceId: meetingId }, c),

    deleteMeeting: (username: string, meetingId: number, c?: Context) =>
        auditLog({ username, action: 'delete_meeting', resourceType: 'meeting', resourceId: meetingId }, c),

    createAgenda: (username: string, agendaId: number, c?: Context) =>
        auditLog({ username, action: 'create_agenda', resourceType: 'agenda', resourceId: agendaId }, c),

    updateAgenda: (username: string, agendaId: number, c?: Context) =>
        auditLog({ username, action: 'update_agenda', resourceType: 'agenda', resourceId: agendaId }, c),

    softDeleteAgenda: (username: string, agendaId: number, c?: Context) =>
        auditLog({ username, action: 'soft_delete_agenda', resourceType: 'agenda', resourceId: agendaId }, c),

    uploadReport: (username: string, meetingId: number, c?: Context) =>
        auditLog({ username, action: 'upload_report', resourceType: 'meeting', resourceId: meetingId }, c),

    uploadMultipleReports: (username: string, meetingId: number, fileCount: number, c?: Context) =>
        auditLog({ username, action: 'upload_multiple_reports', resourceType: 'meeting', resourceId: meetingId, details: `${fileCount} files` }, c),

    bulkDeleteMeetings: (username: string, count: number, c?: Context) =>
        auditLog({ username, action: 'bulk_delete_meetings', resourceType: 'meeting', details: `${count} meetings` }, c),

    bulkSoftDeleteAgendas: (username: string, count: number, c?: Context) =>
        auditLog({ username, action: 'bulk_soft_delete_agendas', resourceType: 'agenda', details: `${count} agendas` }, c),
}
