import { useCallback, useEffect, useState } from 'react';
import { createExam, deleteExam, fetchExams, updateExam } from '../api/exams';
import { Exam, ExamFormValues } from '../types';

export const useExams = () => {
  const [exams, setExams]     = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setExams(await fetchExams()); }
    catch (e: any) { setError(e?.response?.data?.error ?? 'Failed to load exams.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (values: ExamFormValues): Promise<string | null> => {
    try { const c = await createExam(values); setExams(p => [c, ...p]); return null; }
    catch (e: any) { return e?.response?.data?.error ?? 'Failed to create exam.'; }
  };

  const handleUpdate = async (id: string, values: Omit<ExamFormValues, 'id'>): Promise<string | null> => {
    try { const u = await updateExam(id, values); setExams(p => p.map(e => e.id === id ? u : e)); return null; }
    catch (e: any) { return e?.response?.data?.error ?? 'Failed to update exam.'; }
  };

  const handleDelete = async (id: string): Promise<string | null> => {
    try {
      await deleteExam(id);
      setExams(p => p.filter(e => e.id !== id));
      return null;
    } catch (e: any) {
      return e?.response?.data?.error ?? 'Failed to delete exam.';
    }
  };

  return { exams, loading, error, reload: load, handleCreate, handleUpdate, handleDelete };
};
