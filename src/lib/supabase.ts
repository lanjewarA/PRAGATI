import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || ''
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface User {
  id: string
  email: string
  role: 'student' | 'faculty' | 'placement_officer' | 'super_admin'
  profile: UserProfile
  created_at: string
  updated_at: string
}

export interface UserProfile {
  id: string
  user_id: string
  first_name: string
  last_name: string
  student_id?: string
  department?: string
  year_of_study?: number
  phone?: string
  profile_picture?: string
  created_at: string
  updated_at: string
}

export interface Activity {
  id: string
  student_id: string
  title: string
  description: string
  category: 'conference' | 'workshop' | 'certification' | 'club_activity' | 'competition' | 'internship' | 'community_service'
  status: 'pending' | 'approved' | 'rejected'
  proof_documents: string[]
  submitted_at: string
  reviewed_at?: string
  reviewed_by?: string
  comments?: string
}

export interface PlacementDrive {
  id: string
  company_name: string
  position: string
  description: string
  requirements: string[]
  eligibility_criteria: string
  application_deadline: string
  drive_date: string
  status: 'active' | 'closed' | 'completed'
  created_by: string
  created_at: string
  updated_at: string
}

export interface DriveApplication {
  id: string
  drive_id: string
  student_id: string
  status: 'applied' | 'shortlisted' | 'rejected' | 'selected'
  applied_at: string
  notes?: string
}

export interface LORRequest {
  id: string
  student_id: string
  faculty_id: string
  purpose: string
  deadline: string
  status: 'pending' | 'accepted' | 'rejected' | 'completed'
  lor_document?: string
  requested_at: string
  completed_at?: string
}

export interface Event {
  id: string
  title: string
  description: string
  category: 'workshop' | 'competition' | 'hackathon' | 'seminar' | 'conference'
  start_date: string
  end_date: string
  location: string
  max_participants?: number
  registration_deadline: string
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
  created_by: string
  created_at: string
}

export interface EventRegistration {
  id: string
  event_id: string
  student_id: string
  registered_at: string
  status: 'registered' | 'attended' | 'absent'
}
