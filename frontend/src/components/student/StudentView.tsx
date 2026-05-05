import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CircularProgress,
  Divider,
  Chip,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { ArrowBack, SchoolRounded } from '@mui/icons-material';
import { useExams } from '../../hooks/useExams';
import { Exam } from '../../types';
import { formatCooldownDuration } from '../../utils/dateUtils';
import ExamDashboard from './ExamDashboard';

const DEFAULT_STUDENT = 'student_1';
const STUDENT_PRESETS = ['student_1', 'student_2', 'student_3'];

/**
 * Student view: exam picker + student ID selection, then exam dashboard.
 */
const StudentView: React.FC = () => {
  const { exams, loading, error } = useExams();
  const [studentId, setStudentId] = useState(DEFAULT_STUDENT);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);

  if (loading) return <Box display="flex" justifyContent="center" mt={6}><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;

  if (selectedExam) {
    return (
      <Box>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => setSelectedExam(null)}
          sx={{ mb: 2, width: { xs: '100%', sm: 'auto' }, justifyContent: 'center' }}
        >
          Back to Exam List
        </Button>
        <ExamDashboard examId={selectedExam.id} studentId={studentId} />
      </Box>
    );
  }

  return (
    <Box>
      <Paper sx={{ p: { xs: 2.25, sm: 2.75, md: 3.25 }, mb: 3 }}>
        <Grid container spacing={{ xs: 2.25, md: 3 }} alignItems="center">
          <Grid item xs={12} md={8}>
            <Box sx={{ textAlign: { xs: 'center', md: 'center' } }}>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 1.5,
                  py: 0.6,
                  borderRadius: 999,
                  mb: 1.5,
                  mx: 'auto',
                  background: 'rgba(24, 215, 184, 0.12)',
                }}
              >
                <SchoolRounded fontSize="small" />
                <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: 0.6 }}>
                  Student dashboard
                </Typography>
              </Box>
              <Typography
                variant="h4"
                sx={{
                  mb: 1,
                  fontSize: { xs: '1.75rem', sm: '2rem', md: '2.125rem' },
                  lineHeight: 1.1,
                }}
              >
                Available Exams
              </Typography>
              <Typography
                color="text.secondary"
                sx={{
                  maxWidth: 680,
                  mx: 'auto',
                  lineHeight: 1.55,
                }}
              >
                Pick a card to enter the exam experience. The new layout keeps the focus on the important actions while looking much more client-ready.
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} md={4}>
            <Stack spacing={1.5} sx={{ alignItems: { xs: 'center', md: 'flex-end' } }}>
              <TextField
                label="Student ID"
                size="small"
                value={studentId}
                onChange={e => setStudentId(e.target.value)}
                inputProps={{ 'data-testid': 'student-id-input' }}
                helperText={`Active student: ${studentId}`}
                sx={{
                  width: '100%',
                  maxWidth: 280,
                }}
              />

              <Stack
                direction="row"
                spacing={1}
                useFlexGap
                flexWrap="wrap"
                justifyContent={{ xs: 'center', md: 'flex-end' }}
                sx={{ width: '100%', maxWidth: 280 }}
              >
                {STUDENT_PRESETS.map(preset => (
                  <Chip
                    key={preset}
                    label={preset}
                    variant={studentId === preset ? 'filled' : 'outlined'}
                    color={studentId === preset ? 'secondary' : 'default'}
                    onClick={() => setStudentId(preset)}
                    data-testid={`student-preset-${preset}`}
                    sx={{ fontWeight: 700 }}
                  />
                ))}
              </Stack>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {exams.length === 0 && (
        <Alert severity="info">No exams available yet. Ask an admin to create one.</Alert>
      )}

      <Grid container spacing={2}>
        {exams.map(exam => (
          <Grid item xs={12} sm={6} md={4} key={exam.id}>
            <Card
              variant="outlined"
              data-testid={`student-exam-card-${exam.id}`}
              sx={{
                height: '100%',
                transition: 'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
                textAlign: 'center',
                '&:hover': {
                  transform: 'translateY(-6px)',
                  boxShadow: '0 22px 48px rgba(1, 8, 20, 0.3)',
                  borderColor: 'rgba(124, 92, 255, 0.4)',
                },
              }}
            >
              <CardActionArea
                onClick={() => setSelectedExam(exam)}
                data-testid={`student-exam-card-action-${exam.id}`}
                sx={{ height: '100%', alignItems: 'stretch' }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Box
                    sx={{
                      height: 8,
                      mb: 2,
                      borderRadius: 999,
                      background: 'linear-gradient(90deg, #7C5CFF 0%, #18D7B8 100%)',
                    }}
                  />
                  <Typography variant="h6" fontWeight={800} gutterBottom sx={{ textAlign: 'center' }}>
                    {exam.title}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontFamily: 'monospace', display: 'block', mb: 1.5 }}
                  >
                    {exam.id}
                  </Typography>
                  <Divider sx={{ my: 1.5 }} />
                  <Stack spacing={1} sx={{ alignItems: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      Max Attempts: <strong>{exam.maxAttempts}</strong>
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Cooldown: <strong>{formatCooldownDuration(exam.cooldownMinutes)}</strong>
                    </Typography>
                  </Stack>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default StudentView;
