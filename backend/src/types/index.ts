export interface User {
    id: number | null
    username: string
    prefix?: string
    fname?: string
    lname?: string
    role: 'secretary' | 'manager' | 'user'
    department?: string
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
    created_by: string
    updated_by?: number | null
    created_at: string
    updated_at?: string
    is_active: boolean
    deleted_at?: string
}

export interface Agenda {
    id: number
    meeting_number: string
    agenda_number: string
    agenda_topic: string
    agenda_type: string
    submitting_department: string
    description?: string
    file_path?: string
    file_size?: number
    created_by?: string
    updated_by?: string
    created_at: string
    updated_at?: string
    is_active: boolean
    deleted_at?: string
}

export interface Report {
    id: number
    meeting_number: string
    meeting_title: string
    meeting_date: string
    meeting_time: string
    location: string
    department: string
    file_path?: string
    file_size?: number
    created_at: string
    is_active: boolean
}
