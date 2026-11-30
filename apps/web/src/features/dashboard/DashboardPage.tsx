import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import LocalFireDepartmentRoundedIcon from '@mui/icons-material/LocalFireDepartmentRounded';
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  LinearProgress,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { getErrorMessage } from '@/api/client';
import { CardSkeleton, QueryError } from '@/components/feedback';
import { useNotify } from '@/components/notifications';
import { PageHeader } from '@/components/PageHeader';
import { StatTile } from '@/components/StatTile';
import { useCurrentUser } from '@/features/auth/auth-context';
import { useToggleCheckIn } from '@/features/habits/hooks';
import { moodEmoji, moodLabel } from '@/features/mood/constants';
import { CaloriesRing } from '@/features/nutrition/CaloriesRing';
import { MACROS } from '@/features/nutrition/constants';
import { MacroProgress } from '@/features/nutrition/MacroProgress';
import { formatDate, greeting, todayIso } from '@/lib/date';
import { useDashboard } from './api';
import { WeekOverviewChart } from './WeekOverviewChart';

function SectionCard({ title, to, children }: { title: string; to: string; children: ReactNode }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
          <Typography variant="h6">{title}</Typography>
          <Button component={RouterLink} to={to} size="small" endIcon={<ArrowForwardRoundedIcon />}>
            Open
          </Button>
        </Stack>
        {children}
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const user = useCurrentUser();
  const notify = useNotify();
  const today = todayIso();
  const { data, isPending, isError, error, refetch } = useDashboard(today);
  const toggle = useToggleCheckIn();

  const header = (
    <PageHeader
      title={`${greeting()}, ${user.name.split(' ')[0]}!`}
      subtitle={formatDate(today, 'dddd, D MMMM')}
    />
  );

  if (isPending) {
    return (
      <>
        {header}
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
          }}
        >
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </Box>
      </>
    );
  }

  if (isError) {
    return (
      <>
        {header}
        <QueryError error={error} onRetry={() => void refetch()} />
      </>
    );
  }

  const { habits, mood, nutrition, week } = data;
  const scheduled = habits.items.filter((h) => h.scheduled);
  const habitsPercent = habits.scheduled
    ? Math.round((habits.completed / habits.scheduled) * 100)
    : 0;

  return (
    <>
      {header}
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
        }}
      >
        <SectionCard title="Today's habits" to="/habits">
          {scheduled.length === 0 ? (
            <Typography color="text.secondary">
              {habits.items.length
                ? 'Nothing scheduled for today — enjoy the rest!'
                : 'No habits yet.'}
            </Typography>
          ) : (
            <>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                <LinearProgress
                  variant="determinate"
                  value={habitsPercent}
                  sx={{ flex: 1 }}
                  aria-label="Habits done today"
                />
                <Typography variant="body2" color="text.secondary">
                  {habits.completed}/{habits.scheduled}
                </Typography>
              </Stack>
              <List dense disablePadding>
                {scheduled.map((habit) => (
                  <ListItem
                    key={habit.id}
                    disablePadding
                    secondaryAction={
                      habit.currentStreak > 0 && (
                        <Chip
                          size="small"
                          icon={<LocalFireDepartmentRoundedIcon />}
                          label={habit.currentStreak}
                        />
                      )
                    }
                  >
                    <ListItemButton
                      onClick={() =>
                        toggle.mutate(
                          { habitId: habit.id, date: today, done: !habit.done },
                          { onError: (e) => notify(getErrorMessage(e), 'error') },
                        )
                      }
                      sx={{ borderRadius: 2 }}
                    >
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <Checkbox
                          edge="start"
                          checked={habit.done}
                          tabIndex={-1}
                          disableRipple
                          inputProps={{ 'aria-label': habit.name }}
                          sx={{ color: habit.color, '&.Mui-checked': { color: habit.color } }}
                        />
                      </ListItemIcon>
                      <ListItemText
                        primary={habit.name}
                        primaryTypographyProps={{
                          sx: {
                            textDecoration: habit.done ? 'line-through' : 'none',
                            opacity: habit.done ? 0.6 : 1,
                          },
                        }}
                      />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </>
          )}
        </SectionCard>

        <SectionCard title="Mood" to="/mood">
          {mood ? (
            <Stack spacing={2}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box sx={{ fontSize: 48, lineHeight: 1 }}>{moodEmoji(mood.mood)}</Box>
                <Box>
                  <Typography variant="h6">{moodLabel(mood.mood)}</Typography>
                  {mood.tags.length > 0 && (
                    <Typography variant="body2" color="text.secondary">
                      {mood.tags.join(' · ')}
                    </Typography>
                  )}
                </Box>
              </Stack>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1 }}>
                <StatTile label="Energy" value={`${mood.energy}/5`} />
                <StatTile label="Stress" value={`${mood.stress}/5`} />
                <StatTile
                  label="Sleep"
                  value={mood.sleepHours != null ? `${mood.sleepHours}h` : '—'}
                />
              </Box>
            </Stack>
          ) : (
            <Stack spacing={2} alignItems="flex-start">
              <Typography color="text.secondary">You haven't checked in today yet.</Typography>
              <Button variant="contained" component={RouterLink} to="/mood">
                How do you feel?
              </Button>
            </Stack>
          )}
        </SectionCard>

        <SectionCard title="Nutrition" to="/nutrition">
          <Stack spacing={2} alignItems="center">
            <CaloriesRing
              value={nutrition.totals.calories}
              goal={nutrition.goals.calories}
              size={110}
            />
            <Stack spacing={1} sx={{ width: '100%' }}>
              {MACROS.map((macro) => (
                <MacroProgress
                  key={macro.key}
                  label={macro.label}
                  value={nutrition.totals[macro.key]}
                  goal={nutrition.goals[macro.key]}
                  color={macro.color}
                />
              ))}
            </Stack>
          </Stack>
        </SectionCard>
      </Box>

      <Card sx={{ mt: 2 }}>
        <CardContent>
          <Typography variant="h6">This week</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Do you feel better on days you eat well? Calories vs. mood for the last 7 days.
          </Typography>
          <WeekOverviewChart week={week} />
        </CardContent>
      </Card>
    </>
  );
}
