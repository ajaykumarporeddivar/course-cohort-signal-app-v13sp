import { LucideIcon } from 'lucide-react';

export type SortDir = 'asc' | 'desc';
export type ApiResponse<T> = { ok: boolean; data?: T; error?: string };

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: string;
  avatar: string;
  joinedAt: string;
}

export interface ICourse {
  id: string;
  name: string;
  description?: string;
  status: 'active' | 'archived' | 'draft';
  createdAt: string;
  updatedAt: string;
}

export interface ICohort {
  id: string;
  courseId: string;
  name: string;
  startDate: string; // ISO date string
  endDate: string; // ISO date string
  status: 'active' | 'upcoming' | 'completed' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface ILesson {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  orderNum: number;
  status: 'published' | 'draft' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export type ProgressStatus = 'not_started' | 'in_progress' | 'completed' | 'stalled';

export interface ILearner {
  id: string;
  cohortId: string;
  name: string;
  email: string;
  progress: number; // 0-100%
  status: ProgressStatus;
  lastActivity: string; // ISO date string
  joinedAt: string; // ISO date string
  lessonsCompleted: number;
  totalLessons: number;
  refundRiskScore: number; // 0-100
  notes?: string;
}

export type SignalCategory = 'stalled_learner' | 'weak_lesson' | 'refund_risk' | 'general';
export type SignalPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface ISignal {
  id: string;
  learnerId?: string; // Optional, if signal is not about a specific learner
  lessonId?: string; // Optional, if signal is about a specific lesson
  cohortId: string;
  title: string;
  description: string;
  category: SignalCategory;
  priority: SignalPriority;
  status: 'open' | 'resolved' | 'ignored';
  createdAt: string;
  updatedAt: string;
}

export type ActivityType = 'lesson_view' | 'quiz_attempt' | 'submission' | 'discussion_post';

export interface IActivity {
  id: string;
  learnerId: string;
  lessonId?: string; // Optional, if activity isn't tied to a specific lesson
  cohortId: string;
  type: ActivityType;
  timestamp: string; // ISO date string
  details?: string;
}

export interface ReportMetric {
  id: string;
  name: string;
  value: string | number;
  unit?: string;
  change?: string; // e.g., "+5%" or "-2"
  description?: string;
}

export interface NavItem {
  icon: LucideIcon;
  label: string;
  href: string;
  locked?: boolean;
}