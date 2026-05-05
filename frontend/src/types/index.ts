/**
 * Core TypeScript types for the Exam Management System API.
 */

export interface Exam {
  id: string;
  title: string;
  maxAttempts: number;
  cooldownMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface StudentAttempt {
  id: string;
  attemptNumber: number;
  status: 'In Progress' | 'Completed';
  startTime: string;
  endTime: string | null;
}

export interface AdminAttempt extends StudentAttempt {
  studentId: string;
}

export interface CooldownInfo {
  active: boolean;
  availableAt: string | null;
}

export interface StudentExamDetail {
  exam: Exam;
  attemptsUsed: number;
  attemptsRemaining: number;
  cooldown: CooldownInfo;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
}

export interface ApiError {
  error: string;
  success: false;
  availableAt?: string;
}

export type ViewMode = 'admin' | 'student';

export interface ExamFormValues {
  id: string;
  title: string;
  maxAttempts: number | '';
  cooldownMinutes: number | '';
}

export type ExamFormData = ExamFormValues;
