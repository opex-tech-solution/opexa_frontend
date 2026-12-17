export interface SessionUser {
  user_id: string;
  role: "learner" | "guardian" | "teacher" | "admin";
}

export interface UserProfile {
  full_name: string;
  phone: string;
  class: string;
  school_name: string;
  subjects: { subject_you_enjoy: string[]; subject_you_dont_enjoy: string[] };
  date_of_birth: string;
  created_at: string;
}

export interface LearningStats {
  overall_progress: number;
  completed_assessments: number;
  last_activity_at: string | null;
}

export interface UserPreferences {
  theme: "system" | "light" | "dark";
  notification_enabled: boolean;
  sound_enabled: boolean;
}

export interface WhatOpexaKnows {
  profile: UserProfile;
  learning: LearningStats;
  preferences: UserPreferences;
}

export interface Topic {
  name: string;
  status: "locked" | "available" | "in_progress" | "completed" | "mastered";
  score: number;
  attempts: number;
  completed_at: string | null;
}

export interface Block {
  name: string;
  topics: Topic[];
}

export interface Stream {
  name: string;
  blocks: Block[];
}

export interface LearningMap {
  _id: string;
  learner: string;
  subject: string;
  streams: Stream[];
  overall_progress: number;
  last_activity_at: string | null;
}

export interface Assessment {
  _id: string;
  learner: string;
  assessment_type: "readiness_check" | "quick_check" | "practice" | "topic_check";
  title: string;
  total_questions: number;
  score: number;
  percentage: number;
  status: "in_progress" | "completed" | "abandoned";
  started_at: string;
  completed_at: string | null;
}

export interface TodayData {
  next_topic: Topic | null;
  in_progress: Assessment[];
  overall_progress: number;
  last_activity_at: string | null;
}

export interface Question {
  _id: string;
  content: string;
  type: "multiple_choice" | "short_answer" | "numeric";
  options?: string[];
  hint?: string;
}

export interface NextCheckResponse {
  done: boolean;
  question?: Question;
  progress: { answered: number; total: number };
}
