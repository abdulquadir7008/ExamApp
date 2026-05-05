import React from 'react';
import { Alert, AlertTitle } from '@mui/material';

interface Props {
  message: string | null;
  title?: string;
}

/**
 * Displays a styled error alert. Renders nothing when message is null.
 */
export const ErrorAlert: React.FC<Props> = ({ message, title = 'Error' }) => {
  if (!message) return null;
  return (
    <Alert severity="error" sx={{ my: 1, borderRadius: 3 }}>
      {title && <AlertTitle>{title}</AlertTitle>}
      {message}
    </Alert>
  );
};
