import React from 'react';
import {
  Chip, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography,
} from '@mui/material';
import { StudentAttempt } from '../../types';
import { formatLocal } from '../../utils/dateUtils';

interface Props { attempts: StudentAttempt[] }

/** Student view: personal attempt history. Times shown in browser local timezone. */
const StudentAttemptTable: React.FC<Props> = ({ attempts }) => {
  if (attempts.length === 0) {
    return <Typography color="text.secondary" sx={{ mt: 1 }}>You have not attempted this exam yet.</Typography>;
  }

  return (
    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: 'rgba(24,215,184,0.12)' }}>
            <TableCell align="center"><strong>#</strong></TableCell>
            <TableCell align="center"><strong>Status</strong></TableCell>
            <TableCell><strong>Start Time (Local)</strong></TableCell>
            <TableCell><strong>End Time (Local)</strong></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {attempts.map(a => (
            <TableRow key={a.id} hover sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.03)' } }}>
              <TableCell align="center">{a.attemptNumber}</TableCell>
              <TableCell align="center">
                <Chip
                  label={a.status}
                  size="small"
                  color={a.status === 'Completed' ? 'success' : 'warning'}
                  variant="outlined"
                />
              </TableCell>
              <TableCell sx={{ fontSize: '0.85rem' }}>{formatLocal(a.startTime)}</TableCell>
              <TableCell sx={{ fontSize: '0.85rem' }}>{formatLocal(a.endTime)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default StudentAttemptTable;
