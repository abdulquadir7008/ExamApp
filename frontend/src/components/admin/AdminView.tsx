import React, { useState } from 'react';
import {
  Add as AddIcon,
  DashboardRounded as DashboardIcon,
  Edit as EditIcon,
  ExpandMore as ExpandMoreIcon,
  FactCheckRounded as FactCheckIcon,
  DeleteRounded as DeleteIcon,
  RocketLaunchRounded as RocketIcon,
} from '@mui/icons-material';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { fetchAdminAttempts } from '../../api/exams';
import { useExams } from '../../hooks/useExams';
import { AdminAttempt, Exam, ExamFormValues } from '../../types';
import { formatCooldownDuration } from '../../utils/dateUtils';
import AdminAttemptTable from './AdminAttemptTable';
import ExamForm from './ExamForm';

/** Admin dashboard: exam list with inline attempt history and create/edit controls. */
const AdminView: React.FC = () => {
  const { exams, loading, error, handleCreate, handleUpdate, handleDelete } = useExams();

  const [formOpen, setFormOpen] = useState(false);
  const [editExam, setEditExam] = useState<Exam | null>(null);

  // Track loaded attempts per exam (loaded on accordion expand)
  const [attemptsMap, setAttemptsMap] = useState<Record<string, AdminAttempt[]>>({});
  const [attemptsLoading, setAttemptsLoading] = useState<Record<string, boolean>>({});

  const openCreate = () => { setEditExam(null); setFormOpen(true); };
  const openEdit = (exam: Exam) => { setEditExam(exam); setFormOpen(true); };
  const onDeleteExam = async (exam: Exam) => {
    const confirmed = window.confirm(`Delete "${exam.title}"? This will also remove all attempt history.`);
    if (!confirmed) return;

    const err = await handleDelete(exam.id);
    if (err) {
      window.alert(err);
      return;
    }

    setAttemptsMap(p => {
      const next = { ...p };
      delete next[exam.id];
      return next;
    });
  };

  const handleAccordionChange = async (examId: string, expanded: boolean) => {
    if (!expanded || attemptsMap[examId] !== undefined) return;
    setAttemptsLoading(p => ({ ...p, [examId]: true }));
    try {
      const data = await fetchAdminAttempts(examId);
      setAttemptsMap(p => ({ ...p, [examId]: data }));
    } finally {
      setAttemptsLoading(p => ({ ...p, [examId]: false }));
    }
  };

  const onFormSubmit = async (values: ExamFormValues): Promise<string | null> => {
    if (editExam) {
      const err = await handleUpdate(editExam.id, values);
      // Reset cached attempts after update (they were cleared server-side)
      if (!err) setAttemptsMap(p => {
        const n = { ...p };
        delete n[editExam.id];
        return n;
      });
      return err;
    }
    return handleCreate(values);
  };

  if (loading) return <Box display="flex" justifyContent="center" mt={6}><CircularProgress /></Box>;
  if (error) return <Alert severity="error" sx={{ m: 2 }}>{error}</Alert>;

  const averageCooldown = exams.length
    ? Math.round(exams.reduce((sum, exam) => sum + exam.cooldownMinutes, 0) / exams.length)
    : 0;

  return (
    <Box>
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, sm: 2.5, md: 3.5 } }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            justifyContent="space-between"
            alignItems="center"
          >
            <Box sx={{ flex: 1, textAlign: 'center' }}>
              <Chip icon={<DashboardIcon />} label="Admin command center" color="primary" sx={{ mb: 1.5 }} />
              <Typography variant="h4" sx={{ mb: 1 }}>
                Exam Management
              </Typography>
              <Typography color="text.secondary" sx={{ maxWidth: 760, mx: 'auto' }}>
                A cleaner control surface for creating exams, reviewing attempts, and editing live exam settings.
              </Typography>
            </Box>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={openCreate}
              data-testid="new-exam-button"
              sx={{
                alignSelf: { xs: 'stretch', md: 'center' },
                width: { xs: '100%', sm: 'auto' },
                mb: { xs: 1.25, sm: 0 },
              }}
            >
              New Exam
            </Button>
          </Stack>

          <Grid container spacing={{ xs: 1, sm: 2 }} sx={{ mt: { xs: 1.5, sm: 2 } }}>
            <Grid item xs={4} sm={4}>
              <Paper
                variant="outlined"
                sx={{
                  p: { xs: 1.25, sm: 2 },
                  borderRadius: { xs: 3, sm: 4 },
                  height: '100%',
                  background: 'linear-gradient(135deg, rgba(124,92,255,0.12), rgba(124,92,255,0.02))',
                  textAlign: 'center',
                }}
              >
                <Typography
                  variant="overline"
                  color="text.secondary"
                  display="block"
                  sx={{ fontSize: { xs: '0.58rem', sm: '0.72rem' }, lineHeight: 1.1 }}
                >
                  Total Exams
                </Typography>
                <Typography variant="h4" sx={{ mt: 0.5, fontSize: { xs: '1.2rem', sm: '2.125rem' } }}>
                  {exams.length}
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={4} sm={4}>
              <Paper
                variant="outlined"
                sx={{
                  p: { xs: 1.25, sm: 2 },
                  borderRadius: { xs: 3, sm: 4 },
                  height: '100%',
                  background: 'linear-gradient(135deg, rgba(24,215,184,0.12), rgba(24,215,184,0.02))',
                  textAlign: 'center',
                }}
              >
                <Typography
                  variant="overline"
                  color="text.secondary"
                  display="block"
                  sx={{ fontSize: { xs: '0.58rem', sm: '0.72rem' }, lineHeight: 1.1 }}
                >
                  Average Cooldown
                </Typography>
                <Typography variant="h4" sx={{ mt: 0.5, fontSize: { xs: '1.2rem', sm: '2.125rem' } }}>
                  {averageCooldown} min
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={4} sm={4}>
              <Paper
                variant="outlined"
                sx={{
                  p: { xs: 1.25, sm: 2 },
                  borderRadius: { xs: 3, sm: 4 },
                  height: '100%',
                  background: 'linear-gradient(135deg, rgba(92,200,255,0.12), rgba(92,200,255,0.02))',
                  textAlign: 'center',
                }}
              >
                <Typography
                  variant="overline"
                  color="text.secondary"
                  display="block"
                  sx={{ fontSize: { xs: '0.58rem', sm: '0.72rem' }, lineHeight: 1.1 }}
                >
                  Live Workflow
                </Typography>
                <Typography variant="h4" sx={{ mt: 0.5, fontSize: { xs: '1.2rem', sm: '2.125rem' } }}>
                  {exams.length === 0 ? 'Idle' : 'Active'}
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {exams.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 4 }} variant="outlined">
          <Typography color="text.secondary">No exams yet. Create your first exam above.</Typography>
        </Paper>
      )}

      {exams.map(exam => (
        <Accordion
          key={exam.id}
          onChange={(_, expanded) => handleAccordionChange(exam.id, expanded)}
          data-testid={`admin-exam-accordion-${exam.id}`}
          sx={{
            mb: 1.5,
            '& .MuiAccordionSummary-root': {
              minHeight: 88,
            },
          }}
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon />} data-testid={`admin-exam-summary-${exam.id}`}>
            <Grid container alignItems="center" spacing={2}>
              <Grid item xs>
                <Typography fontWeight={800} variant="h6">{exam.title}</Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                  {exam.id}
                </Typography>
              </Grid>
              <Grid item>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Chip
                    icon={<FactCheckIcon />}
                    label={`Max: ${exam.maxAttempts} attempts`}
                    size="small"
                    variant="outlined"
                  />
                  <Chip
                    icon={<RocketIcon />}
                    label={`Cooldown: ${formatCooldownDuration(exam.cooldownMinutes)}`}
                    size="small"
                    color="info"
                    variant="outlined"
                  />
                </Stack>
              </Grid>
              <Grid item>
                <Stack direction="row" spacing={0.5}>
                  <Tooltip title="Delete exam">
                    <IconButton
                      size="small"
                      onClick={e => { e.stopPropagation(); onDeleteExam(exam); }}
                      sx={{ color: 'error.main' }}
                      data-testid={`admin-exam-delete-${exam.id}`}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Edit exam">
                    <IconButton size="small" onClick={e => { e.stopPropagation(); openEdit(exam); }}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Grid>
            </Grid>
          </AccordionSummary>

          <AccordionDetails>
            <Divider sx={{ mb: 2 }} />
            <Typography variant="subtitle2" mb={1} color="text.secondary">
              Student Attempt History
            </Typography>

            {attemptsLoading[exam.id] ? (
              <CircularProgress size={20} />
            ) : (
              <AdminAttemptTable attempts={attemptsMap[exam.id] ?? []} />
            )}
          </AccordionDetails>
        </Accordion>
      ))}

      <ExamForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        exam={editExam}
        onSubmit={onFormSubmit}
      />
    </Box>
  );
};

export default AdminView;
