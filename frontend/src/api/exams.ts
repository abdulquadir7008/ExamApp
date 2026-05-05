import { AdminAttempt, ApiResponse, Exam, ExamFormValues, StudentAttempt, StudentExamDetail } from '../types';
import apiClient from './client';

/**
 * Exam API module — wraps all /api/exams endpoints.
 */

/** Fetch all exams (admin listing) */
export const fetchExams = async (): Promise<Exam[]> => {
  const { data } = await apiClient.get<ApiResponse<Exam[]>>('/api/exams');
  return data.data;
};

/** Fetch a single exam by ID */
export const fetchExam = async (id: string): Promise<Exam> => {
  const { data } = await apiClient.get<ApiResponse<Exam>>(`/api/exams/${id}`);
  return data.data;
};

/** Create a new exam */
export const createExam = async (values: ExamFormValues): Promise<Exam> => {
  const { data } = await apiClient.post<ApiResponse<Exam>>('/api/exams', values);
  return data.data;
};

/** Update an existing exam (resets all student attempts) */
export const updateExam = async (id: string, values: Omit<ExamFormValues, 'id'>): Promise<Exam> => {
  const { data } = await apiClient.put<ApiResponse<Exam>>(`/api/exams/${id}`, values);
  return data.data;
};

/** Delete an existing exam and all related attempts */
export const deleteExam = async (id: string): Promise<void> => {
  await apiClient.delete(`/api/exams/${id}`);
};

/** Fetch all attempts for an exam (admin view) */
export const fetchAdminAttempts = async (examId: string): Promise<AdminAttempt[]> => {
  const { data } = await apiClient.get<ApiResponse<AdminAttempt[]>>(`/api/exams/${examId}/attempts`);
  return data.data;
};

/** Fetch exam detail enriched with student-specific attempt stats */
export const fetchStudentExamDetail = async (
  examId: string,
  studentId: string
): Promise<StudentExamDetail> => {
  const { data } = await apiClient.get<ApiResponse<StudentExamDetail>>(
    `/api/exams/${examId}/student-detail`,
    { params: { studentId } }
  );
  return data.data;
};

/** Fetch attempts for a specific student on an exam */
export const fetchMyAttempts = async (
  examId: string,
  studentId: string
): Promise<StudentAttempt[]> => {
  const { data } = await apiClient.get<ApiResponse<StudentAttempt[]>>(
    `/api/exams/${examId}/my-attempts`,
    { params: { studentId } }
  );
  return data.data;
};

/** Start a new attempt */
export const startAttempt = async (
  examId: string,
  studentId: string
): Promise<StudentAttempt> => {
  const { data } = await apiClient.post<ApiResponse<StudentAttempt>>(
    `/api/exams/${examId}/attempts`,
    { studentId }
  );
  return data.data;
};

/** Submit (complete) an in-progress attempt */
export const submitAttempt = async (
  attemptId: string,
  studentId: string
): Promise<StudentAttempt> => {
  const { data } = await apiClient.patch<ApiResponse<StudentAttempt>>(
    `/api/attempts/${attemptId}/submit`,
    { studentId }
  );
  return data.data;
};
