import { Alert, Box, Button, Card, CardContent, Skeleton, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { getErrorMessage } from '@/api/client';

export function QueryError({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <Alert
      severity="error"
      action={
        onRetry && (
          <Button color="inherit" size="small" onClick={onRetry}>
            Retry
          </Button>
        )
      }
    >
      {getErrorMessage(error, 'Failed to load data')}
    </Alert>
  );
}

export function CardSkeleton({ height = 160 }: { height?: number }) {
  return (
    <Card>
      <CardContent>
        <Skeleton width="40%" />
        <Skeleton variant="rounded" height={height} sx={{ mt: 1 }} />
      </CardContent>
    </Card>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Card>
      <CardContent>
        <Stack alignItems="center" spacing={1} sx={{ py: 6, textAlign: 'center' }}>
          <Box sx={{ color: 'primary.main', '& svg': { fontSize: 48 } }}>{icon}</Box>
          <Typography variant="h6">{title}</Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 420 }}>
            {description}
          </Typography>
          {action && <Box sx={{ pt: 1 }}>{action}</Box>}
        </Stack>
      </CardContent>
    </Card>
  );
}
