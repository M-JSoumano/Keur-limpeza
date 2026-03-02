export type UserType = 'client' | 'cleaner';
export type JobStatus = 'open' | 'in_progress' | 'completed' | 'cancelled';
export type ApplicationStatus = 'pending' | 'accepted' | 'rejected';
export type BookingStatus = 'confirmed' | 'in_progress' | 'completed' | 'cancelled';

export interface Profile {
  id: string;
  user_type: UserType;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CleanerProfile {
  id: string;
  user_id: string;
  bio: string;
  experience_years: number;
  hourly_rate: number;
  services_offered: string[];
  availability: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  is_verified: boolean;
  rating: number;
  total_jobs: number;
  created_at: string;
  updated_at: string;
  profiles?: Profile;
}

export interface JobPost {
  id: string;
  client_id: string;
  title: string;
  description: string;
  hourly_rate: number;
  estimated_hours: number;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  preferred_date: string | null;
  preferred_time: string | null;
  services_needed: string[];
  status: JobStatus;
  created_at: string;
  updated_at: string;
  profiles?: Profile;
}

export interface JobApplication {
  id: string;
  job_id: string;
  cleaner_id: string;
  message: string;
  proposed_rate: number | null;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
  job_posts?: JobPost;
  profiles?: Profile;
}

export interface Booking {
  id: string;
  job_id: string;
  client_id: string;
  cleaner_id: string;
  scheduled_date: string;
  scheduled_time: string;
  hourly_rate: number;
  estimated_hours: number;
  status: BookingStatus;
  created_at: string;
  updated_at: string;
  job_posts?: JobPost;
  client_profile?: Profile;
  cleaner_profile?: Profile;
}
