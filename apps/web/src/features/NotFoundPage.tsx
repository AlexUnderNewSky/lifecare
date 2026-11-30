import { Button, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <Stack
      alignItems="center"
      justifyContent="center"
      spacing={2}
      sx={{ minHeight: '60vh', textAlign: 'center' }}
    >
      <Typography variant="h3" component="h1">
        404
      </Typography>
      <Typography color="text.secondary">This page doesn't exist.</Typography>
      <Button variant="contained" component={RouterLink} to="/">
        Back to dashboard
      </Button>
    </Stack>
  );
}
