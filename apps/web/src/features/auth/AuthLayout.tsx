import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import { Box, Card, CardContent, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        px: 2,
        background: (theme) =>
          `radial-gradient(circle at 20% 20%, ${theme.palette.primary.main}22, transparent 45%),` +
          `radial-gradient(circle at 80% 80%, ${theme.palette.secondary.main}22, transparent 45%)`,
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 420 }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 3 }}>
            <FavoriteRoundedIcon color="primary" />
            <Typography variant="h6">LifeCare</Typography>
          </Stack>
          <Typography variant="h5" component="h1">
            {title}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            {subtitle}
          </Typography>
          {children}
        </CardContent>
      </Card>
    </Box>
  );
}
