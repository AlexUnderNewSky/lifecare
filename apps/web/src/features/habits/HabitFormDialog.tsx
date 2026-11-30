import { zodResolver } from '@hookform/resolvers/zod';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormHelperText,
  FormLabel,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { getErrorMessage } from '@/api/client';
import type { Habit } from '@/api/types';
import { RHFTextField } from '@/components/form/RHFTextField';
import { useNotify } from '@/components/notifications';
import { WEEK_ORDER, WEEKDAY_SHORT } from '@/lib/date';
import { useSaveHabit } from './hooks';
import { HABIT_COLORS, habitSchema, type HabitFormValues } from './schemas';

const PRESETS = [
  { label: 'Every day', days: [0, 1, 2, 3, 4, 5, 6] },
  { label: 'Weekdays', days: [1, 2, 3, 4, 5] },
  { label: 'Weekends', days: [0, 6] },
];

interface Props {
  open: boolean;
  habit?: Habit | null;
  onClose: () => void;
}

export function HabitFormDialog({ open, habit, onClose }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      {/* Remount the form for each habit so default values are always fresh. */}
      {open && <HabitForm key={habit?.id ?? 'new'} habit={habit} onClose={onClose} />}
    </Dialog>
  );
}

function HabitForm({ habit, onClose }: { habit?: Habit | null; onClose: () => void }) {
  const notify = useNotify();
  const saveHabit = useSaveHabit();
  const { control, handleSubmit, setValue } = useForm<HabitFormValues>({
    resolver: zodResolver(habitSchema),
    defaultValues: {
      name: habit?.name ?? '',
      description: habit?.description ?? '',
      color: habit?.color ?? HABIT_COLORS[0],
      targetDays: habit?.targetDays ?? [0, 1, 2, 3, 4, 5, 6],
    },
  });

  const onSubmit = handleSubmit(({ description, ...values }) => {
    saveHabit.mutate(
      { id: habit?.id, input: { ...values, description: description || undefined } },
      {
        onSuccess: () => {
          notify(habit ? 'Habit updated' : 'Habit created');
          onClose();
        },
      },
    );
  });

  return (
    <Box component="form" onSubmit={onSubmit} noValidate>
      <DialogTitle>{habit ? 'Edit habit' : 'New habit'}</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ pt: 1 }}>
          {saveHabit.isError && <Alert severity="error">{getErrorMessage(saveHabit.error)}</Alert>}
          <RHFTextField
            control={control}
            name="name"
            label="Name"
            placeholder="e.g. Drink 2L of water"
            autoFocus
          />
          <RHFTextField
            control={control}
            name="description"
            label="Description (optional)"
            multiline
            minRows={2}
          />

          <Controller
            control={control}
            name="color"
            render={({ field }) => (
              <Box>
                <FormLabel component="legend" sx={{ mb: 1 }}>
                  Color
                </FormLabel>
                <Stack direction="row" spacing={1} role="radiogroup" aria-label="Habit color">
                  {HABIT_COLORS.map((color) => (
                    <Box
                      key={color}
                      component="button"
                      type="button"
                      role="radio"
                      aria-checked={field.value === color}
                      aria-label={color}
                      onClick={() => field.onChange(color)}
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        border: 2,
                        borderColor: field.value === color ? 'text.primary' : 'transparent',
                        bgcolor: color,
                        color: '#fff',
                        cursor: 'pointer',
                        display: 'grid',
                        placeItems: 'center',
                        p: 0,
                      }}
                    >
                      {field.value === color && <CheckRoundedIcon fontSize="small" />}
                    </Box>
                  ))}
                </Stack>
              </Box>
            )}
          />

          <Controller
            control={control}
            name="targetDays"
            render={({ field, fieldState }) => (
              <Box>
                <FormLabel component="legend" sx={{ mb: 1 }}>
                  Schedule
                </FormLabel>
                <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
                  {PRESETS.map((preset) => (
                    <Chip
                      key={preset.label}
                      label={preset.label}
                      size="small"
                      variant="outlined"
                      onClick={() => setValue('targetDays', preset.days, { shouldValidate: true })}
                    />
                  ))}
                </Stack>
                <ToggleButtonGroup
                  value={field.value}
                  onChange={(_e, days: number[]) => field.onChange(days)}
                  aria-label="Scheduled weekdays"
                  size="small"
                  color="primary"
                  sx={{ flexWrap: 'wrap' }}
                >
                  {WEEK_ORDER.map((day) => (
                    <ToggleButton key={day} value={day} sx={{ px: 1.5 }}>
                      {WEEKDAY_SHORT[day]}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
                {fieldState.error && (
                  <FormHelperText error>{fieldState.error.message}</FormHelperText>
                )}
              </Box>
            )}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="contained" disabled={saveHabit.isPending}>
          {habit ? 'Save changes' : 'Create habit'}
        </Button>
      </DialogActions>
    </Box>
  );
}
