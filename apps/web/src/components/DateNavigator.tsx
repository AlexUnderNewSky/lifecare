import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { Button, IconButton, Stack, Typography } from '@mui/material';
import type { IsoDate } from '@/api/types';
import { addDays, formatDate, startOfWeek, todayIso } from '@/lib/date';

interface Props {
  date: IsoDate;
  onChange: (date: IsoDate) => void;
  /** 'week' moves by 7 days and labels the Monday–Sunday range. */
  unit?: 'day' | 'week';
}

export function DateNavigator({ date, onChange, unit = 'day' }: Props) {
  const today = todayIso();
  const step = unit === 'week' ? 7 : 1;
  const isCurrent = unit === 'week' ? startOfWeek(date) === startOfWeek(today) : date === today;

  const label =
    unit === 'week'
      ? `${formatDate(startOfWeek(date), 'D MMM')} – ${formatDate(addDays(startOfWeek(date), 6), 'D MMM YYYY')}`
      : date === today
        ? `Today, ${formatDate(date, 'D MMM')}`
        : formatDate(date, 'dddd, D MMM YYYY');

  return (
    <Stack direction="row" alignItems="center" spacing={1}>
      <IconButton aria-label={`Previous ${unit}`} onClick={() => onChange(addDays(date, -step))}>
        <ChevronLeftRoundedIcon />
      </IconButton>
      <Typography sx={{ minWidth: 190, textAlign: 'center', fontWeight: 500 }}>{label}</Typography>
      <IconButton
        aria-label={`Next ${unit}`}
        disabled={isCurrent}
        onClick={() => {
          const next = addDays(date, step);
          onChange(next > today ? today : next);
        }}
      >
        <ChevronRightRoundedIcon />
      </IconButton>
      {!isCurrent && (
        <Button size="small" onClick={() => onChange(today)}>
          Today
        </Button>
      )}
    </Stack>
  );
}
