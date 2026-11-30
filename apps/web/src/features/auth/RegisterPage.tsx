import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Button, Link, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link as RouterLink } from 'react-router-dom';
import { getErrorMessage } from '@/api/client';
import { RHFTextField } from '@/components/form/RHFTextField';
import { useAuth } from './auth-context';
import { AuthLayout } from './AuthLayout';
import { registerSchema, type RegisterValues } from './schemas';

export function RegisterPage() {
  const { register } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await register(values);
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  });

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Habits, mood and nutrition — all in one place"
    >
      <Stack component="form" spacing={2} onSubmit={onSubmit} noValidate>
        {serverError && <Alert severity="error">{serverError}</Alert>}
        <RHFTextField control={control} name="name" label="Name" autoComplete="name" autoFocus />
        <RHFTextField
          control={control}
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
        />
        <RHFTextField
          control={control}
          name="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          helperText="At least 8 characters, with a letter and a digit"
        />
        <RHFTextField
          control={control}
          name="confirmPassword"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
        />
        <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Sign up'}
        </Button>
        <Typography variant="body2" color="text.secondary" textAlign="center">
          Already have an account?{' '}
          <Link component={RouterLink} to="/login">
            Log in
          </Link>
        </Typography>
      </Stack>
    </AuthLayout>
  );
}
