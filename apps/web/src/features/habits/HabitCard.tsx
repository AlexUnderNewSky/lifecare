import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import LocalFireDepartmentRoundedIcon from '@mui/icons-material/LocalFireDepartmentRounded';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import {
  Box,
  ButtonBase,
  Card,
  CardContent,
  Chip,
  IconButton,
  LinearProgress,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { Habit, IsoDate } from '@/api/types';
import { formatDate, isFuture, todayIso, WEEKDAY_SHORT, weekdayOf } from '@/lib/date';

interface Props {
  habit: Habit;
  week: IsoDate[];
  onToggle: (date: IsoDate, done: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function HabitCard({ habit, week, onToggle, onEdit, onDelete }: Props) {
  const today = todayIso();
  const scheduledSoFar = week.filter((d) => d <= today && habit.targetDays.includes(weekdayOf(d)));
  const doneSoFar = scheduledSoFar.filter((d) => habit.checkIns.includes(d));
  const progress = scheduledSoFar.length ? (doneSoFar.length / scheduledSoFar.length) * 100 : 0;

  return (
    <Card sx={{ borderLeft: 4, borderLeftColor: habit.color }}>
      <CardContent>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="h6" noWrap>
                {habit.name}
              </Typography>
              <Box sx={{ flexGrow: 1 }} />
              <IconButton size="small" aria-label={`Edit ${habit.name}`} onClick={onEdit}>
                <EditRoundedIcon fontSize="small" />
              </IconButton>
              <IconButton size="small" aria-label={`Delete ${habit.name}`} onClick={onDelete}>
                <DeleteOutlineRoundedIcon fontSize="small" />
              </IconButton>
            </Stack>
            {habit.description && (
              <Typography variant="body2" color="text.secondary" noWrap>
                {habit.description}
              </Typography>
            )}
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <Chip
                size="small"
                icon={<LocalFireDepartmentRoundedIcon />}
                label={`${habit.currentStreak} day streak`}
                color={habit.currentStreak > 0 ? 'secondary' : 'default'}
                variant={habit.currentStreak > 0 ? 'filled' : 'outlined'}
              />
              <Chip
                size="small"
                icon={<EmojiEventsRoundedIcon />}
                label={`Best: ${habit.longestStreak}`}
                variant="outlined"
              />
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1.5 }}>
              <LinearProgress
                variant="determinate"
                value={progress}
                aria-label="Weekly progress"
                sx={{ flex: 1, '& .MuiLinearProgress-bar': { bgcolor: habit.color } }}
              />
              <Typography variant="caption" color="text.secondary">
                {doneSoFar.length}/{scheduledSoFar.length} this week
              </Typography>
            </Stack>
          </Box>

          <Stack direction="row" spacing={{ xs: 0.5, sm: 1 }} justifyContent="space-between">
            {week.map((date) => {
              const done = habit.checkIns.includes(date);
              const scheduled = habit.targetDays.includes(weekdayOf(date));
              const future = isFuture(date);
              const label = `${habit.name} on ${formatDate(date, 'dddd, D MMM')}`;
              return (
                <Stack key={date} alignItems="center" spacing={0.5}>
                  <Typography
                    variant="caption"
                    color={date === today ? 'primary' : 'text.secondary'}
                    fontWeight={date === today ? 700 : 400}
                  >
                    {WEEKDAY_SHORT[weekdayOf(date)]}
                  </Typography>
                  <Tooltip title={scheduled ? label : `${label} (not scheduled)`}>
                    <span>
                      <ButtonBase
                        aria-label={label}
                        aria-pressed={done}
                        disabled={future}
                        onClick={() => onToggle(date, !done)}
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: '50%',
                          border: 2,
                          borderStyle: scheduled ? 'solid' : 'dashed',
                          borderColor: done
                            ? habit.color
                            : alpha(habit.color, scheduled ? 0.5 : 0.25),
                          bgcolor: done ? habit.color : 'transparent',
                          color: done ? '#fff' : 'text.secondary',
                          opacity: future ? 0.35 : 1,
                          transition: 'all 120ms ease',
                          '&:hover': { bgcolor: done ? habit.color : alpha(habit.color, 0.12) },
                        }}
                      >
                        {done ? (
                          <CheckRoundedIcon fontSize="small" />
                        ) : (
                          <Typography variant="caption">{formatDate(date, 'D')}</Typography>
                        )}
                      </ButtonBase>
                    </span>
                  </Tooltip>
                </Stack>
              );
            })}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
