/**
 * Centralised API client for all backend communication.
 * Uses axios with a base URL from the environment variable REACT_APP_API_URL.
 */
import axios, { AxiosError } from 'axios';
import type {
  AdminAttempt,
  ApiError,
  ApiResponse,
  Exam,
  ExamFormData,
  StudentAttempt,
  StudentExamDetail,
} from '../types';

const BASE_URL = process.env.REACT_APP_API_URL ?? 'http://localhost:8080';

const http = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * Extracts a human-readable error message from an axios error.
 */
function extractErrorMessage(err: unknown): string {
  if (err instanceof AxiosError && err.response?.data?.error) {
    return err.response.data.error as string;
  }
  if (err instanceof Error) return err.message;
  return 'An unexpected error occurred.';
}

// ─── Exam endpoints ──────────────────────────────────────────────────────────

/** Fetch all exams (admin view). */
export async function fetchExams(): Promise<Exam[]> {
  const res = await http.get<ApiResponse<Exam[]>>('/api/exams');
  return res.data.data ?? [];
}

/** Fetch a single exam by ID. */
export async function fetchExam(id: string): Promise<Exam> {
  const res = await http.get<ApiResponse<Exam>>(`/api/exams/${id}`);
  return res.data.data!;
}

/** Create a new exam. */
export async function createExam(data: ExamFormData): Promise<Exam> {
  try {
    const res = await http.post<ApiResponse<Exam>>('/api/exams', {
      id: data.id,
      title: data.title,
      maxAttempts: Number(data.maxAttempts),
      cooldownMinutes: Number(data.cooldownMinutes),
    });
    return res.data.data!;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

/** Update an existing exam (resets all student attempt history). */
export async function updateExam(id: string, data: ExamFormData): Promise<Exam> {
  try {
    const res = await http.put<ApiResponse<Exam>>(`/api/exams/${id}`, {
      title: data.title,
      maxAttempts: Number(data.maxAttempts),
      cooldownMinutes: Number(data.cooldownMinutes),
    });
    return res.data.data!;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

// ─── Admin attempt endpoints ──────────────────────────────────────────────────

/** Fetch all student attempts for an exam (admin view). */
export async function fetchAdminAttempts(examId: string): Promise<AdminAttempt[]> {
  const res = await http.get<ApiResponse<AdminAttempt[]>>(`/api/exams/${examId}/attempts`);
  return res.data.data ?? [];
}

// ─── Student endpoints ────────────────────────────────────────────────────────

/** Fetch exam details enriched with student-specific attempt info. */
export async function fetchStudentExamDetail(
  examId: string,
  studentId: string,
): Promise<StudentExamDetail> {
  const res = await http.get<ApiResponse<StudentExamDetail>>(
    `/api/exams/${examId}/student-detail`,
    { params: { studentId } },
  );
  return res.data.data!;
}

/** Fetch a student's own attempt history for an exam. */
export async function fetchMyAttempts(
  examId: string,
  studentId: string,
): Promise<StudentAttempt[]> {
  const res = await http.get<ApiResponse<StudentAttempt[]>>(
    `/api/exams/${examId}/my-attempts`,
    { params: { studentId } },
  );
  return res.data.data ?? [];
}

/** Start a new attempt. */
export async function startAttempt(examId: string, studentId: string): Promise<StudentAttempt> {
  try {
    const res = await http.post<ApiResponse<StudentAttempt>>(
      `/api/exams/${examId}/attempts`,
      { studentId },
    );
    return res.data.data!;
  } catch (err) {
    if (err instanceof AxiosError && err.response?.data) {
      const payload = err.response.data as ApiError;
      // Attach availableAt for cooldown errors so UI can display it
      const enhanced = new Error(payload.error ?? 'Failed to start attempt') as Error & {
        availableAt?: string;
      };
      enhanced.availableAt = payload.availableAt;
      throw enhanced;
    }
    throw new Error(extractErrorMessage(err));
  }
}

/** Submit (complete) an in-progress attempt. */
export async function submitAttempt(
  attemptId: string,
  studentId: string,
): Promise<StudentAttempt> {
  try {
    const res = await http.patch<ApiResponse<StudentAttempt>>(
      `/api/attempts/${attemptId}/submit`,
      { studentId },
    );
    return res.data.data!;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}
