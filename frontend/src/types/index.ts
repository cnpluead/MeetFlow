export interface User {
    id: number
    username: string
    role: 'admin' | 'manager' | 'secretary' | 'user'
    department?: string
    created_at?: string
    is_active?: boolean
}

export interface Meeting {
    id: number
    meeting_number: string
    meeting_title: string
    meeting_date: string
    meeting_time: string
    location: string
    department: string
    file_path?: string
    file_size?: number
    created_at?: string
    updated_at?: string
    created_by?: string
    updated_by?: string
    is_active?: boolean
}

export interface Agenda {
    id: number
    meeting_number: string
    meeting_title?: string // Joined from meeting_reports
    agenda_number: string
    agenda_topic: string
    agenda_type: string
    submitting_department: string
    description?: string
    file_path?: string
    file_size?: number
    created_at?: string
    updated_at?: string
    created_by?: string
    is_active?: boolean
}

export interface Report {
    id: number
    meeting_number: string
    meeting_title: string
    meeting_date: string
    file_path?: string
    file_size?: number
    created_at?: string
    updated_at?: string
    created_by?: string
    is_active?: boolean
}
