import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { CloseRounded, EditRounded, SchoolRounded } from '@mui/icons-material';
import { Exam, ExamFormValues } from '../../types';

interface Props {
  open: boolean;
  onClose: () => void;
  exam?: Exam | null;
  onSubmit: (values: ExamFormValues) => Promise<string | null>;
}

const DEFAULTS: ExamFormValues = { id: '', title: '', maxAttempts: '', cooldownMinutes: '' };

const ExamForm: React.FC<Props> = ({ open, onClose, exam, onSubmit }) => {
  const isEdit = Boolean(exam);
  const [values, setValues] = useState<ExamFormValues>(DEFAULTS);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setValues(exam ? {
      id: exam.id,
      title: exam.title,
      maxAttempts: exam.maxAttempts,
      cooldownMinutes: exam.cooldownMinutes,
    } : DEFAULTS);
    setError(null);
  }, [exam, open]);

  const set = (k: keyof ExamFormValues) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues(p => ({ ...p, [k]: e.target.value }));

  const submit = async () => {
    setError(null);
    if (!isEdit && !String(values.id).trim()) return setError('Exam ID is required.');
    if (!String(values.title).trim()) return setError('Title is required.');
    const maxA = Number(values.maxAttempts);
    if (!Number.isInteger(maxA) || maxA < 1 || maxA > 1000) return setError('Max Attempts must be 1â€“1000.');
    const cool = Number(values.cooldownMinutes);
    if (!Number.isInteger(cool) || cool < 0 || cool > 525600) return setError('Cooldown must be 0â€“525600.');
    setBusy(true);
    const err = await onSubmit({ ...values, maxAttempts: maxA, cooldownMinutes: cool });
    setBusy(false);
    err ? setError(err) : onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          overflow: 'hidden',
          borderRadius: '24px',
        },
      }}
    >
      <DialogTitle
        sx={{
          p: 0,
          background: 'linear-gradient(135deg, rgba(124,92,255,0.18), rgba(24,215,184,0.12))',
        }}
      >
        <Box sx={{ p: { xs: 2.25, md: 2.75 } }}>
          <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
            <Stack direction="row" alignItems="flex-start" spacing={1.5} sx={{ flex: 1, minWidth: 0 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  flex: '0 0 auto',
                  borderRadius: 2,
                  display: 'grid',
                  placeItems: 'center',
                  background: 'rgba(255,255,255,0.08)',
                  mt: 0.25,
                }}
              >
                {isEdit ? <EditRounded fontSize="small" /> : <SchoolRounded fontSize="small" />}
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="h5">
                  {isEdit ? 'Edit Exam' : 'Create New Exam'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {isEdit
                    ? 'Update the exam details with care because attempt history will reset.'
                    : 'Add a new exam with polished rules and structured limits.'}
                </Typography>
              </Box>
            </Stack>
            <Button onClick={onClose} size="small" startIcon={<CloseRounded />} sx={{ mt: 0.25 }}>
              Close
            </Button>
          </Stack>
        </Box>
      </DialogTitle>
      <DialogContent sx={{ pt: 2.5 }}>
        {isEdit && <Alert severity="warning" sx={{ mb: 2 }}><strong>Warning:</strong> Updating resets all student attempt history.</Alert>}
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Stack spacing={2} sx={{ mt: 0.5 }}>
          <TextField label="Exam ID (GUID)" value={values.id} onChange={set('id')} disabled={isEdit} required helperText={isEdit ? 'ID cannot be changed.' : 'Must be a valid UUID v4.'} fullWidth />
          <TextField label="Title" value={values.title} onChange={set('title')} required helperText="Supports any language and special characters." fullWidth />
          <TextField label="Max Attempts" type="number" value={values.maxAttempts} onChange={set('maxAttempts')} required inputProps={{ min: 1, max: 1000 }} helperText="Integer between 1 and 1000." fullWidth />
          <TextField label="Cooldown (minutes)" type="number" value={values.cooldownMinutes} onChange={set('cooldownMinutes')} required inputProps={{ min: 0, max: 525600 }} helperText="0 = no cooldown. Max 525600 (1 year)." fullWidth />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={busy}>Cancel</Button>
        <Button variant="contained" onClick={submit} disabled={busy}>{busy ? 'Savingâ€¦' : isEdit ? 'Update Exam' : 'Create Exam'}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ExamForm;
