import { useCallback, useEffect, useState } from 'react';
import { fetchMyAttempts, fetchStudentExamDetail, startAttempt, submitAttempt } from '../api/exams';
import { StudentAttempt, StudentExamDetail } from '../types';

export const useStudentExam = (examId: string, studentId: string) => {
  const [detail, setDetail]           = useState<StudentExamDetail | null>(null);
  const [attempts, setAttempts]       = useState<StudentAttempt[]>([]);
  const [loading, setLoading]         = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [loadError, setLoadError]     = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!examId || !studentId) return;
    setLoading(true); setLoadError(null);
    try {
      const [d, a] = await Promise.all([
        fetchStudentExamDetail(examId, studentId),
        fetchMyAttempts(examId, studentId),
      ]);
      setDetail(d); setAttempts(a);
    } catch (e: any) {
      setLoadError(e?.response?.data?.error ?? 'Failed to load exam.');
    } finally {
      setLoading(false);
    }
  }, [examId, studentId]);

  useEffect(() => { load(); }, [load]);

  const handleStart = async (): Promise<string | null> => {
    setActionError(null);
    try {
      await startAttempt(examId, studentId);
      await load();
      return null;
    } catch (e: any) {
      const msg = e?.response?.data?.error ?? 'Failed to start attempt.';
      setActionError(msg); return msg;
    }
  };

  const handleSubmit = async (attemptId: string): Promise<string | null> => {
    setActionError(null);
    try {
      await submitAttempt(attemptId, studentId);
      await load();
      return null;
    } catch (e: any) {
      const msg = e?.response?.data?.error ?? 'Failed to submit attempt.';
      setActionError(msg); return msg;
    }
  };

  const inProgressAttempt = attempts.find(a => a.status === 'In Progress') ?? null;

  return { detail, attempts, loading, loadError, actionError, inProgressAttempt, handleStart, handleSubmit, reload: load };
};
