import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  InputAdornment,
  Stack,
  Typography,
} from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { api, getErrorMessage } from '@/api/client';
import type { User } from '@/api/types';
import { RHFTextField } from '@/components/form/RHFTextField';
import { useNotify } from '@/components/notifications';
import { PageHeader } from '@/components/PageHeader';
import { useAuth, useCurrentUser } from '@/features/auth/auth-context';

const int = (min: number, max: number) =>
  z.coerce
    .number({ invalid_type_error: 'Enter a number' })
    .int('Whole number')
    .min(min, `Min ${min}`)
    .max(max, `Max ${max}`);

const profileSchema = z.object({
  name: z.string().trim().min(2, 'At least 2 characters').max(80),
  calorieGoal: int(800, 10000),
  proteinGoal: int(0, 1000),
  carbsGoal: int(0, 1500),
  fatGoal: int(0, 500),
});

type ProfileInput = z.input<typeof profileSchema>;
type ProfileOutput = z.output<typeof profileSchema>;

export function SettingsPage() {
  const user = useCurrentUser();
  const { setUser } = useAuth();
  const notify = useNotify();

  const { control, handleSubmit, reset, formState } = useForm<ProfileInput, unknown, ProfileOutput>(
    {
      resolver: zodResolver(profileSchema),
      defaultValues: {
        name: user.name,
        calorieGoal: user.calorieGoal,
        proteinGoal: user.proteinGoal,
        carbsGoal: user.carbsGoal,
        fatGoal: user.fatGoal,
      },
    },
  );

  const mutation = useMutation({
    mutationFn: async (values: ProfileOutput) => (await api.patch<User>('/users/me', values)).data,
    onSuccess: (updated) => {
      setUser(updated);
      reset({ ...updated });
      notify('Settings saved');
    },
  });

  const grams = { endAdornment: <InputAdornment position="end">g</InputAdornment> };

  return (
    <>
      <PageHeader title="Settings" subtitle={user.email} />
      <Card sx={{ maxWidth: 640 }}>
        <CardContent
          component="form"
          noValidate
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
        >
          <Stack spacing={3}>
            {mutation.isError && <Alert severity="error">{getErrorMessage(mutation.error)}</Alert>}
            <Box>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Profile
              </Typography>
              <RHFTextField control={control} name="name" label="Name" />
            </Box>
            <Box>
              <Typography variant="h6">Daily nutrition goals</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Used for progress bars on the dashboard and nutrition pages.
              </Typography>
              <Stack spacing={2}>
                <RHFTextField
                  control={control}
                  name="calorieGoal"
                  label="Calories"
                  inputMode="numeric"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">kcal</InputAdornment>,
                  }}
                />
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <RHFTextField
                    control={control}
                    name="proteinGoal"
                    label="Protein"
                    inputMode="numeric"
                    InputProps={grams}
                  />
                  <RHFTextField
                    control={control}
                    name="carbsGoal"
                    label="Carbs"
                    inputMode="numeric"
                    InputProps={grams}
                  />
                  <RHFTextField
                    control={control}
                    name="fatGoal"
                    label="Fat"
                    inputMode="numeric"
                    InputProps={grams}
                  />
                </Stack>
              </Stack>
            </Box>
            <Stack direction="row" justifyContent="flex-end">
              <Button
                type="submit"
                variant="contained"
                disabled={!formState.isDirty || mutation.isPending}
              >
                Save changes
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </>
  );
}
