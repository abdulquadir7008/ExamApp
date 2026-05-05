import React from 'react';
import {
  Chip, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography,
} from '@mui/material';
import { AdminAttempt } from '../../types';
import { formatUtc } from '../../utils/dateUtils';

interface Props { attempts: AdminAttempt[] }

/** Admin view: all student attempts for an exam, times shown in UTC. */
const AdminAttemptTable: React.FC<Props> = ({ attempts }) => {
  if (attempts.length === 0) {
    return <Typography color="text.secondary" sx={{ mt: 1 }}>No attempts recorded yet.</Typography>;
  }

  return (
    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: 'rgba(124,92,255,0.12)' }}>
            <TableCell><strong>Attempt ID</strong></TableCell>
            <TableCell><strong>Student ID</strong></TableCell>
            <TableCell align="center"><strong>#</strong></TableCell>
            <TableCell align="center"><strong>Status</strong></TableCell>
            <TableCell><strong>Start Time (UTC)</strong></TableCell>
            <TableCell><strong>End Time (UTC)</strong></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {attempts.map(a => (
            <TableRow key={a.id} hover sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.03)' } }}>
              <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{a.id}</TableCell>
              <TableCell>{a.studentId}</TableCell>
              <TableCell align="center">{a.attemptNumber}</TableCell>
              <TableCell align="center">
                <Chip
                  label={a.status}
                  size="small"
                  color={a.status === 'Completed' ? 'success' : 'warning'}
                  variant="outlined"
                />
              </TableCell>
              <TableCell sx={{ fontSize: '0.8rem' }}>{formatUtc(a.startTime)}</TableCell>
              <TableCell sx={{ fontSize: '0.8rem' }}>{formatUtc(a.endTime)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default AdminAttemptTable;
