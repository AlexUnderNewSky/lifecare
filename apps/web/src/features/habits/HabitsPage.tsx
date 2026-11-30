import AddRoundedIcon from '@mui/icons-material/AddRounded';
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded';
import { Box, Button, Stack } from '@mui/material';
import { useState } from 'react';
import { getErrorMessage } from '@/api/client';
import type { Habit } from '@/api/types';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DateNavigator } from '@/components/DateNavigator';
import { CardSkeleton, EmptyState, QueryError } from '@/components/feedback';
import { useNotify } from '@/components/notifications';
import { PageHeader } from '@/components/PageHeader';
import { todayIso, weekDates } from '@/lib/date';
import { HabitCard } from './HabitCard';
import { HabitFormDialog } from './HabitFormDialog';
import { useDeleteHabit, useHabits, useToggleCheckIn } from './hooks';

export function HabitsPage() {
  const notify = useNotify();
  const [anchorDate, setAnchorDate] = useState(todayIso);
  const week = weekDates(anchorDate);
  const habitsQuery = useHabits(week[0], week[6]);
  const toggle = useToggleCheckIn();
  const deleteHabit = useDeleteHabit();

  const [formState, setFormState] = useState<{ open: boolean; habit: Habit | null }>({
    open: false,
    habit: null,
  });
  const [toDelete, setToDelete] = useState<Habit | null>(null);

  const openCreate = () => setFormState({ open: true, habit: null });

  const confirmDelete = () => {
    if (!toDelete) return;
    deleteHabit.mutate(toDelete.id, {
      onSuccess: () => notify('Habit deleted'),
      onError: (error) => notify(getErrorMessage(error), 'error'),
      onSettled: () => setToDelete(null),
    });
  };

  return (
    <>
      <PageHeader
        title="Habits"
        subtitle="Small steps, every day. Tap a day to mark it done."
        action={
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openCreate}>
            New habit
          </Button>
        }
      />

      <Box sx={{ mb: 2 }}>
        <DateNavigator unit="week" date={anchorDate} onChange={setAnchorDate} />
      </Box>

      {habitsQuery.isPending ? (
        <Stack spacing={2}>
          <CardSkeleton height={80} />
          <CardSkeleton height={80} />
        </Stack>
      ) : habitsQuery.isError ? (
        <QueryError error={habitsQuery.error} onRetry={() => void habitsQuery.refetch()} />
      ) : habitsQuery.data.length === 0 ? (
        <EmptyState
          icon={<TaskAltRoundedIcon />}
          title="No habits yet"
          description="Create your first habit — for example “Drink 2L of water” or “10 minutes of meditation”."
          action={
            <Button variant="contained" onClick={openCreate}>
              Create a habit
            </Button>
          }
        />
      ) : (
        <Stack spacing={2}>
          {habitsQuery.data.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              week={week}
              onToggle={(date, done) =>
                toggle.mutate(
                  { habitId: habit.id, date, done },
                  { onError: (error) => notify(getErrorMessage(error), 'error') },
                )
              }
              onEdit={() => setFormState({ open: true, habit })}
              onDelete={() => setToDelete(habit)}
            />
          ))}
        </Stack>
      )}

      <HabitFormDialog
        open={formState.open}
        habit={formState.habit}
        onClose={() => setFormState((s) => ({ ...s, open: false }))}
      />
      <ConfirmDialog
        open={!!toDelete}
        title="Delete habit?"
        description={`“${toDelete?.name}” and its whole check-in history will be removed.`}
        loading={deleteHabit.isPending}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
