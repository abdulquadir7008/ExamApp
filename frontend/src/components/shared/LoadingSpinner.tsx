import React from 'react';
import { CircularProgress, Paper, Typography } from '@mui/material';

interface Props {
  message?: string;
}

/**
 * Centered loading spinner with an optional message.
 */
export const LoadingSpinner: React.FC<Props> = ({ message = 'Loading...' }) => (
  <Paper
    variant="outlined"
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 2,
      py: 6,
      px: 4,
      maxWidth: 420,
      mx: 'auto',
      borderRadius: 5,
    }}
  >
    <CircularProgress />
    <Typography color="text.secondary" variant="body2">
      {message}
    </Typography>
  </Paper>
);
