/**
 * StudentAttemptsTable – displays a student's own attempt history.
 * Times are shown in the browser's local timezone as per spec.
 */
import React from 'react';
import {
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { StudentAttempt } from '../../types';
import { formatLocal } from '../../utils/dateUtils';

interface Props {
  attempts: StudentAttempt[];
}

export const StudentAttemptsTable: React.FC<Props> = ({ attempts }) => {
  if (attempts.length === 0) {
    return (
      <Typography color="text.secondary" variant="body2">
        You haven't made any attempts yet.
      </Typography>
    );
  }

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow sx={{ backgroundColor: 'grey.50' }}>
            <TableCell align="center"><strong>#</strong></TableCell>
            <TableCell><strong>Status</strong></TableCell>
            <TableCell><strong>Start Time (Local)</strong></TableCell>
            <TableCell><strong>End Time (Local)</strong></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {attempts.map((a) => (
            <TableRow key={a.id} hover>
              <TableCell align="center">{a.attemptNumber}</TableCell>
              <TableCell>
                <Chip
                  label={a.status}
                  color={a.status === 'Completed' ? 'success' : 'warning'}
                  size="small"
                />
              </TableCell>
              <TableCell>
                <Typography variant="caption">{formatLocal(a.startTime)}</Typography>
              </TableCell>
              <TableCell>
                <Typography variant="caption">{formatLocal(a.endTime)}</Typography>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
