import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  MenuItem,
  Stack,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { getErrorMessage } from '@/api/client';
import type { IsoDate, Meal, MealType } from '@/api/types';
import { RHFTextField } from '@/components/form/RHFTextField';
import { useNotify } from '@/components/notifications';
import { MEAL_TYPES } from './constants';
import { useSaveMeal } from './hooks';
import { mealSchema, type MealFormInput, type MealFormOutput } from './schemas';

interface Props {
  open: boolean;
  date: IsoDate;
  meal?: Meal | null;
  defaultMealType?: MealType;
  onClose: () => void;
}

export function MealFormDialog({ open, onClose, ...rest }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      {open && <MealForm key={rest.meal?.id ?? 'new'} onClose={onClose} {...rest} />}
    </Dialog>
  );
}

function MealForm({ date, meal, defaultMealType = 'breakfast', onClose }: Omit<Props, 'open'>) {
  const notify = useNotify();
  const saveMeal = useSaveMeal();
  const { control, handleSubmit } = useForm<MealFormInput, unknown, MealFormOutput>({
    resolver: zodResolver(mealSchema),
    defaultValues: {
      mealType: meal?.mealType ?? defaultMealType,
      name: meal?.name ?? '',
      calories: meal?.calories ?? '',
      protein: meal?.protein ?? '',
      carbs: meal?.carbs ?? '',
      fat: meal?.fat ?? '',
    },
  });

  const onSubmit = handleSubmit((values) => {
    saveMeal.mutate(
      { id: meal?.id, input: { ...values, date: meal?.date ?? date } },
      {
        onSuccess: () => {
          notify(meal ? 'Meal updated' : 'Meal added');
          onClose();
        },
      },
    );
  });

  const unit = (text: string) => ({
    endAdornment: <InputAdornment position="end">{text}</InputAdornment>,
  });

  return (
    <Box component="form" onSubmit={onSubmit} noValidate>
      <DialogTitle>{meal ? 'Edit meal' : 'Add meal'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {saveMeal.isError && <Alert severity="error">{getErrorMessage(saveMeal.error)}</Alert>}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <RHFTextField
              control={control}
              name="mealType"
              label="Meal"
              select
              sx={{ minWidth: 160 }}
            >
              {MEAL_TYPES.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.emoji} {type.label}
                </MenuItem>
              ))}
            </RHFTextField>
            <RHFTextField
              control={control}
              name="name"
              label="Food"
              placeholder="Oatmeal with berries"
              autoFocus
            />
          </Stack>
          <RHFTextField
            control={control}
            name="calories"
            label="Calories"
            inputMode="numeric"
            InputProps={unit('kcal')}
          />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <RHFTextField
              control={control}
              name="protein"
              label="Protein"
              inputMode="decimal"
              InputProps={unit('g')}
            />
            <RHFTextField
              control={control}
              name="carbs"
              label="Carbs"
              inputMode="decimal"
              InputProps={unit('g')}
            />
            <RHFTextField
              control={control}
              name="fat"
              label="Fat"
              inputMode="decimal"
              InputProps={unit('g')}
            />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="contained" disabled={saveMeal.isPending}>
          {meal ? 'Save changes' : 'Add meal'}
        </Button>
      </DialogActions>
    </Box>
  );
}
