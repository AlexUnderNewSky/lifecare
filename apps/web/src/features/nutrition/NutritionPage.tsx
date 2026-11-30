import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { getErrorMessage } from '@/api/client';
import type { Meal, MealType } from '@/api/types';
import { DateNavigator } from '@/components/DateNavigator';
import { CardSkeleton, QueryError } from '@/components/feedback';
import { useNotify } from '@/components/notifications';
import { PageHeader } from '@/components/PageHeader';
import { useCurrentUser } from '@/features/auth/auth-context';
import { addDays, todayIso } from '@/lib/date';
import { CaloriesRing } from './CaloriesRing';
import { MACROS, MEAL_TYPES } from './constants';
import { useDailyTotals, useDeleteMeal, useMeals } from './hooks';
import { MacroProgress } from './MacroProgress';
import { MealFormDialog } from './MealFormDialog';
import { WeeklyCaloriesChart } from './WeeklyCaloriesChart';

type DialogState = { open: boolean; meal: Meal | null; mealType: MealType };

export function NutritionPage() {
  const user = useCurrentUser();
  const notify = useNotify();
  const [date, setDate] = useState(todayIso);
  const mealsQuery = useMeals(date);
  const weekQuery = useDailyTotals(addDays(date, -6), date);
  const deleteMeal = useDeleteMeal();
  const [dialog, setDialog] = useState<DialogState>({
    open: false,
    meal: null,
    mealType: 'breakfast',
  });

  const meals = mealsQuery.data ?? [];
  const totals = meals.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fat: acc.fat + meal.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
  const goals = { protein: user.proteinGoal, carbs: user.carbsGoal, fat: user.fatGoal };

  const openAdd = (mealType: MealType) => setDialog({ open: true, meal: null, mealType });

  return (
    <>
      <PageHeader
        title="Nutrition"
        subtitle="Log meals and keep an eye on calories and macros."
        action={
          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={() => openAdd('breakfast')}
          >
            Add meal
          </Button>
        }
      />
      <Box sx={{ mb: 2 }}>
        <DateNavigator date={date} onChange={setDate} />
      </Box>

      {mealsQuery.isError ? (
        <QueryError error={mealsQuery.error} onRetry={() => void mealsQuery.refetch()} />
      ) : (
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: '7fr 5fr' } }}>
          <Stack spacing={2}>
            {mealsQuery.isPending ? (
              <CardSkeleton height={240} />
            ) : (
              MEAL_TYPES.map((type) => {
                const items = meals.filter((meal) => meal.mealType === type.value);
                const calories = items.reduce((sum, meal) => sum + meal.calories, 0);
                return (
                  <Card key={type.value}>
                    <CardContent sx={{ pb: 1 }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <Typography variant="h6">
                          {type.emoji} {type.label}
                        </Typography>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Typography color="text.secondary">{calories} kcal</Typography>
                          <IconButton
                            aria-label={`Add ${type.label.toLowerCase()}`}
                            onClick={() => openAdd(type.value)}
                          >
                            <AddRoundedIcon />
                          </IconButton>
                        </Stack>
                      </Stack>
                      {items.length === 0 ? (
                        <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
                          Nothing logged yet
                        </Typography>
                      ) : (
                        <List dense disablePadding>
                          {items.map((meal, index) => (
                            <Box key={meal.id}>
                              {index > 0 && <Divider component="li" />}
                              <ListItem
                                disablePadding
                                secondaryAction={
                                  <IconButton
                                    edge="end"
                                    aria-label={`Delete ${meal.name}`}
                                    onClick={() =>
                                      deleteMeal.mutate(meal.id, {
                                        onSuccess: () => notify('Meal deleted'),
                                        onError: (error) => notify(getErrorMessage(error), 'error'),
                                      })
                                    }
                                  >
                                    <DeleteOutlineRoundedIcon fontSize="small" />
                                  </IconButton>
                                }
                              >
                                <ListItemButton
                                  onClick={() =>
                                    setDialog({ open: true, meal, mealType: meal.mealType })
                                  }
                                >
                                  <ListItemText
                                    primary={meal.name}
                                    secondary={`${meal.calories} kcal · P ${meal.protein} · C ${meal.carbs} · F ${meal.fat}`}
                                  />
                                </ListItemButton>
                              </ListItem>
                            </Box>
                          ))}
                        </List>
                      )}
                    </CardContent>
                  </Card>
                );
              })
            )}
          </Stack>

          <Stack spacing={2}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Daily summary
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems="center">
                  <CaloriesRing value={totals.calories} goal={user.calorieGoal} />
                  <Stack spacing={1.5} sx={{ flex: 1, width: '100%' }}>
                    {MACROS.map((macro) => (
                      <MacroProgress
                        key={macro.key}
                        label={macro.label}
                        value={totals[macro.key]}
                        goal={goals[macro.key]}
                        color={macro.color}
                      />
                    ))}
                  </Stack>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  {totals.calories} of {user.calorieGoal} kcal eaten
                </Typography>
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Typography variant="h6">Last 7 days</Typography>
                {weekQuery.data ? (
                  <WeeklyCaloriesChart data={weekQuery.data} goal={user.calorieGoal} />
                ) : (
                  <Box sx={{ height: 220 }} />
                )}
              </CardContent>
            </Card>
          </Stack>
        </Box>
      )}

      <MealFormDialog
        open={dialog.open}
        date={date}
        meal={dialog.meal}
        defaultMealType={dialog.mealType}
        onClose={() => setDialog((d) => ({ ...d, open: false }))}
      />
    </>
  );
}
