import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Button, Link, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link as RouterLink } from 'react-router-dom';
import { getErrorMessage } from '@/api/client';
import { RHFTextField } from '@/components/form/RHFTextField';
import { useAuth } from './auth-context';
import { AuthLayout } from './AuthLayout';
import { loginSchema, type LoginValues } from './schemas';

export function LoginPage() {
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    setValue,
    formState: { isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await login(values);
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  });

  const fillDemo = () => {
    setValue('email', 'demo@lifecare.dev');
    setValue('password', 'Demo12345');
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to continue tracking your wellbeing">
      <Stack component="form" spacing={2} onSubmit={onSubmit} noValidate>
        {serverError && <Alert severity="error">{serverError}</Alert>}
        <RHFTextField
          control={control}
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          autoFocus
        />
        <RHFTextField
          control={control}
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
        />
        <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </Button>
        <Button variant="text" size="small" onClick={fillDemo}>
          Use demo account
        </Button>
        <Typography variant="body2" color="text.secondary" textAlign="center">
          No account yet?{' '}
          <Link component={RouterLink} to="/register">
            Create one
          </Link>
        </Typography>
      </Stack>
    </AuthLayout>
  );
}
