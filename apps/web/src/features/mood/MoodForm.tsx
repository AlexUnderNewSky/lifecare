import { zodResolver } from '@hookform/resolvers/zod';
import {
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormHelperText,
  FormLabel,
  Slider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { getErrorMessage } from '@/api/client';
import type { IsoDate, MoodEntry } from '@/api/types';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { RHFTextField } from '@/components/form/RHFTextField';
import { useNotify } from '@/components/notifications';
import { MOOD_LEVELS, TAG_SUGGESTIONS } from './constants';
import { useDeleteMood, useSaveMood } from './hooks';
import { moodSchema, toFormValues, toMoodInput, type MoodFormValues } from './schemas';

const SCALE_MARKS = [1, 2, 3, 4, 5].map((value) => ({ value, label: String(value) }));

export function MoodForm({ date, entry }: { date: IsoDate; entry?: MoodEntry }) {
  const notify = useNotify();
  const saveMood = useSaveMood();
  const deleteMood = useDeleteMood();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { control, handleSubmit, formState } = useForm<MoodFormValues>({
    resolver: zodResolver(moodSchema),
    defaultValues: toFormValues(entry),
  });

  const onSubmit = handleSubmit((values) => {
    saveMood.mutate(
      { date, input: toMoodInput(values) },
      {
        onSuccess: () => notify(entry ? 'Entry updated' : 'Entry saved'),
        onError: (error) => notify(getErrorMessage(error), 'error'),
      },
    );
  });

  return (
    <Card>
      <CardContent component="form" onSubmit={onSubmit} noValidate>
        <Typography variant="h6" sx={{ mb: 2 }}>
          {entry ? 'Your check-in' : 'How are you feeling?'}
        </Typography>

        <Stack spacing={3}>
          <Controller
            control={control}
            name="mood"
            render={({ field, fieldState }) => (
              <Box>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  role="radiogroup"
                  aria-label="Mood"
                >
                  {MOOD_LEVELS.map((level) => {
                    const selected = field.value === level.value;
                    return (
                      <Stack
                        key={level.value}
                        component="button"
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={level.label}
                        onClick={() => field.onChange(level.value)}
                        alignItems="center"
                        sx={{
                          border: 2,
                          borderColor: selected ? 'primary.main' : 'transparent',
                          bgcolor: selected ? 'action.selected' : 'transparent',
                          borderRadius: 3,
                          px: { xs: 0.5, sm: 1.5 },
                          py: 1,
                          cursor: 'pointer',
                          color: 'text.primary',
                          font: 'inherit',
                          transition: 'transform 120ms ease',
                          '&:hover': { transform: 'scale(1.08)' },
                        }}
                      >
                        <Box
                          component="span"
                          sx={{ fontSize: { xs: 28, sm: 34 }, lineHeight: 1.2 }}
                        >
                          {level.emoji}
                        </Box>
                        <Typography variant="caption">{level.label}</Typography>
                      </Stack>
                    );
                  })}
                </Stack>
                {fieldState.error && (
                  <FormHelperText error>{fieldState.error.message}</FormHelperText>
                )}
              </Box>
            )}
          />

          {(['energy', 'stress'] as const).map((name) => (
            <Controller
              key={name}
              control={control}
              name={name}
              render={({ field }) => (
                <Box>
                  <FormLabel id={`${name}-label`}>
                    {name === 'energy' ? 'Energy' : 'Stress'}
                  </FormLabel>
                  <Slider
                    aria-labelledby={`${name}-label`}
                    value={field.value}
                    onChange={(_e, value) => field.onChange(value as number)}
                    min={1}
                    max={5}
                    step={1}
                    marks={SCALE_MARKS}
                    color={name === 'stress' ? 'secondary' : 'primary'}
                  />
                </Box>
              )}
            />
          ))}

          <RHFTextField
            control={control}
            name="sleepHours"
            label="Sleep, hours"
            inputMode="decimal"
            placeholder="7.5"
            sx={{ maxWidth: 200 }}
          />

          <Controller
            control={control}
            name="tags"
            render={({ field, fieldState }) => (
              <Autocomplete
                multiple
                freeSolo
                options={TAG_SUGGESTIONS}
                value={field.value}
                onChange={(_e, value) =>
                  field.onChange(value.map((v) => v.trim().toLowerCase()).filter(Boolean))
                }
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => {
                    const { key, ...tagProps } = getTagProps({ index });
                    return <Chip key={key} label={option} size="small" {...tagProps} />;
                  })
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Tags"
                    placeholder="What influenced your day?"
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message ?? 'Press Enter to add a custom tag'}
                  />
                )}
              />
            )}
          />

          <RHFTextField
            control={control}
            name="note"
            label="Note"
            multiline
            minRows={3}
            placeholder="Anything worth remembering?"
          />

          <Stack direction="row" spacing={1} justifyContent="flex-end">
            {entry && (
              <Button color="error" onClick={() => setConfirmOpen(true)}>
                Delete
              </Button>
            )}
            <Button
              type="submit"
              variant="contained"
              disabled={saveMood.isPending || (!!entry && !formState.isDirty)}
            >
              {entry ? 'Update entry' : 'Save entry'}
            </Button>
          </Stack>
        </Stack>
      </CardContent>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this entry?"
        description="The mood check-in for this day will be removed."
        loading={deleteMood.isPending}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() =>
          deleteMood.mutate(date, {
            onSuccess: () => notify('Entry deleted'),
            onSettled: () => setConfirmOpen(false),
          })
        }
      />
    </Card>
  );
}
