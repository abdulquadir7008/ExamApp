import React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import {
  AssignmentTurnedInRounded,
  TimerRounded,
  VerifiedRounded,
} from '@mui/icons-material';
import { useStudentExam } from '../../hooks/useStudentExam';
import { formatCooldownDuration, formatCooldownTime } from '../../utils/dateUtils';
import StudentAttemptTable from './StudentAttemptTable';

interface Props {
  examId: string;
  studentId: string;
}

/**
 * Student exam dashboard.
 *
 * Renders:
 * - Exam meta info (title, max attempts, cooldown)
 * - Attempt eligibility status + action buttons
 * - Personal attempt history table
 */
const ExamDashboard: React.FC<Props> = ({ examId, studentId }) => {
  const {
    detail, attempts, loading, loadError, actionError,
    inProgressAttempt, handleStart, handleSubmit,
  } = useStudentExam(examId, studentId);

  if (loading) return <Box display="flex" justifyContent="center" mt={4}><CircularProgress /></Box>;
  if (loadError) return <Alert severity="error">{loadError}</Alert>;
  if (!detail) return null;

  const { exam, attemptsRemaining, cooldown } = detail;
  const noAttemptsLeft = attemptsRemaining === 0 && !inProgressAttempt;
  const cooldownBlocked = !inProgressAttempt && cooldown.active && attemptsRemaining > 0;
  const canStart = !inProgressAttempt && attemptsRemaining > 0 && !cooldown.active;

  return (
    <Box>
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, sm: 2.5, md: 3.5 } }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            justifyContent="space-between"
            alignItems="center"
            sx={{ textAlign: { xs: 'center', md: 'left' } }}
          >
            <Box sx={{ width: '100%' }}>
              <Chip
                icon={<VerifiedRounded />}
                label="Student session"
                color="secondary"
                sx={{ mb: 1.5, mx: { xs: 'auto', md: 0 } }}
              />
              <Typography variant="h4" sx={{ mb: 1, fontSize: { xs: '1.45rem', sm: '1.8rem', md: '2.125rem' } }}>
                {exam.title}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontFamily: 'monospace', display: 'block' }}
              >
                {exam.id}
              </Typography>
            </Box>
            <Chip
              label={inProgressAttempt ? 'Attempt in progress' : 'Ready for action'}
              color={inProgressAttempt ? 'warning' : 'success'}
              variant="outlined"
              sx={{ alignSelf: { xs: 'center', md: 'auto' } }}
            />
          </Stack>

          <Grid container spacing={{ xs: 1, sm: 2 }} sx={{ mt: { xs: 2, sm: 3 } }}>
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
                <Stack direction="row" alignItems="center" justifyContent="center" spacing={0.5} sx={{ mb: 1 }}>
                  <AssignmentTurnedInRounded sx={{ fontSize: { xs: 14, sm: 18 } }} />
                  <Typography
                    variant="overline"
                    color="text.secondary"
                    sx={{ fontSize: { xs: '0.54rem', sm: '0.72rem' }, lineHeight: 1.1 }}
                  >
                    Max Attempts
                  </Typography>
                </Stack>
                <Typography variant="h4" sx={{ lineHeight: 1.1, fontSize: { xs: '1.2rem', sm: '2.125rem' } }}>
                  {exam.maxAttempts}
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
                <Stack direction="row" alignItems="center" justifyContent="center" spacing={0.5} sx={{ mb: 1 }}>
                  <TimerRounded sx={{ fontSize: { xs: 14, sm: 18 } }} />
                  <Typography
                    variant="overline"
                    color="text.secondary"
                    sx={{ fontSize: { xs: '0.54rem', sm: '0.72rem' }, lineHeight: 1.1 }}
                  >
                    Attempts Remaining
                  </Typography>
                </Stack>
                <Typography
                  variant="h4"
                  color={attemptsRemaining === 0 ? 'error.main' : 'secondary.main'}
                  sx={{ lineHeight: 1.1, fontSize: { xs: '1.2rem', sm: '2.125rem' } }}
                >
                  {attemptsRemaining}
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
                  sx={{ fontSize: { xs: '0.54rem', sm: '0.72rem' }, lineHeight: 1.1 }}
                >
                  Cooldown Period
                </Typography>
                <Typography variant="h6" sx={{ mt: 1, lineHeight: 1.1, fontSize: { xs: '0.95rem', sm: '1.25rem' } }}>
                  {formatCooldownDuration(exam.cooldownMinutes)}
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Box mb={3}>
        {actionError && <Alert severity="error" sx={{ mb: 2 }}>{actionError}</Alert>}

        {noAttemptsLeft && (
          <Alert severity="error">No attempts left.</Alert>
        )}

        {cooldownBlocked && cooldown.availableAt && (
          <Alert severity="warning">
            Your next attempt will be available at{' '}
            <strong>{formatCooldownTime(cooldown.availableAt)}</strong>.
          </Alert>
        )}

        {inProgressAttempt && (
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              mt: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: { xs: 'center', md: 'flex-start' },
              gap: 2,
              borderRadius: 4,
              flexDirection: { xs: 'column', sm: 'row' },
              textAlign: 'center',
            }}
          >
            <Chip label="Attempt in progress" color="warning" />
            <Button
              variant="contained"
              color="success"
              onClick={() => handleSubmit(inProgressAttempt.id)}
              data-testid="submit-attempt-button"
              fullWidth={false}
              sx={{ minWidth: { xs: '100%', sm: 0 } }}
            >
              Submit Attempt
            </Button>
          </Paper>
        )}

        {canStart && (
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              mt: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 4,
              width: { xs: '100%', sm: 'auto' },
            }}
          >
            <Button variant="contained" size="large" onClick={handleStart} data-testid="start-attempt-button" sx={{ minWidth: { xs: '100%', sm: 180 } }}>
              Start Attempt
            </Button>
          </Paper>
        )}
      </Box>

      <Typography variant="h6" mb={1.5}>My Attempt History</Typography>
      <StudentAttemptTable attempts={attempts} />
    </Box>
  );
};

export default ExamDashboard;
