/**
 * AdminAttemptsTable – displays all student attempts for an exam.
 * Times are shown in UTC as required by the spec.
 */
import React, { useEffect, useState } from 'react';
import {
  Box,
  Chip,
  CircularProgress,
  Collapse,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { fetchAdminAttempts } from '../../api/examApi';
import type { AdminAttempt } from '../../types';
import { formatUtc } from '../../utils/dateUtils';
import { ErrorAlert } from '../shared/ErrorAlert';

interface Props {
  examId: string;
  /** Used to trigger a refresh when the exam is updated */
  refreshKey?: number;
}

export const AdminAttemptsTable: React.FC<Props> = ({ examId, refreshKey }) => {
  const [attempts, setAttempts] = useState<AdminAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchAdminAttempts(examId)
      .then((data) => { if (!cancelled) setAttempts(data); })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [examId, refreshKey]);

  return (
    <Box>
      <Typography variant="subtitle1" fontWeight={600} gutterBottom>
        All Student Attempts
      </Typography>

      <ErrorAlert message={error} />

      {loading ? (
        <Box display="flex" justifyContent="center" py={3}>
          <CircularProgress size={24} />
        </Box>
      ) : attempts.length === 0 ? (
        <Typography color="text.secondary" variant="body2">
          No attempts recorded yet.
        </Typography>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: 'grey.50' }}>
                <TableCell><strong>Attempt ID</strong></TableCell>
                <TableCell><strong>Student ID</strong></TableCell>
                <TableCell align="center"><strong>#</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Start Time (UTC)</strong></TableCell>
                <TableCell><strong>End Time (UTC)</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {attempts.map((a) => (
                <TableRow key={a.id} hover>
                  <TableCell>
                    <Typography variant="caption" fontFamily="monospace">
                      {a.id}
                    </Typography>
                  </TableCell>
                  <TableCell>{a.studentId}</TableCell>
                  <TableCell align="center">{a.attemptNumber}</TableCell>
                  <TableCell>
                    <Chip
                      label={a.status}
                      color={a.status === 'Completed' ? 'success' : 'warning'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption">{formatUtc(a.startTime)}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption">{formatUtc(a.endTime)}</Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};
