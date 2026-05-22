/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  user_id: number;
  name: string;
  email: string;
  password?: string;
  bio?: string;
  experience_level: 'Beginner' | 'Intermediate' | 'Expert';
  location?: string;
  profile_photo?: string;
}

export interface Skill {
  skill_id: number;
  skill_name: string;
}

export interface UserSkill {
  user_id: number;
  skill_id: number;
  type: 'Teach' | 'Learn';
  skill_level: number; // 1-5
  skill_name?: string; // Joined
}

export interface Request {
  request_id: number;
  sender_id: number;
  receiver_id: number;
  skill_id: number;
  status: 'Pending' | 'Accepted' | 'Rejected';
  sender_name?: string;
  receiver_name?: string;
  skill_name?: string;
}

export interface Match {
  match_id: number;
  user1_id: number;
  user2_id: number;
  status: 'Active' | 'Completed';
  user1_name?: string;
  user2_name?: string;
}

export interface Session {
  session_id: number;
  match_id: number;
  start_time: string;
  end_time?: string;
  duration?: number; // In minutes, calculated by trigger
  status: 'Scheduled' | 'Completed' | 'Cancelled';
}

export interface Feedback {
  feedback_id: number;
  session_id: number;
  teaching_rating: number;
  communication_rating: number;
  punctuality_rating: number;
  overall_rating: number;
  comments?: string;
}

export interface Progress {
  progress_id: number;
  user_id: number;
  skill_id: number;
  progress_percent: number;
}

export interface Availability {
  availability_id: number;
  user_id: number;
  day: string;
  time_slot: string;
}

export interface Notification {
  notification_id: number;
  user_id: number;
  message: string;
  status: 'Unread' | 'Read';
  created_at: string;
}
