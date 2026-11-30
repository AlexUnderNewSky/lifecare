import { useTheme } from '@mui/material';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { IsoDate, MoodEntry } from '@/api/types';
import { addDays, formatDate } from '@/lib/date';

interface Props {
  entries: MoodEntry[];
  from: IsoDate;
  days: number;
}

export function MoodTrendChart({ entries, from, days }: Props) {
  const theme = useTheme();
  const byDate = new Map(entries.map((e) => [e.date, e]));
  const data = Array.from({ length: days }, (_, i) => {
    const date = addDays(from, i);
    const entry = byDate.get(date);
    return {
      label: formatDate(date, 'D MMM'),
      mood: entry?.mood ?? null,
      energy: entry?.energy ?? null,
      stress: entry?.stress ?? null,
    };
  });

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 12 }}
          interval="preserveStartEnd"
          minTickGap={24}
        />
        <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 12 }} />
        <Tooltip
          contentStyle={{
            background: theme.palette.background.paper,
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: 8,
          }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="mood"
          name="Mood"
          stroke={theme.palette.primary.main}
          strokeWidth={2.5}
          connectNulls
          dot={false}
        />
        <Line
          type="monotone"
          dataKey="energy"
          name="Energy"
          stroke="#ffb300"
          strokeWidth={1.5}
          connectNulls
          dot={false}
        />
        <Line
          type="monotone"
          dataKey="stress"
          name="Stress"
          stroke={theme.palette.secondary.main}
          strokeWidth={1.5}
          strokeDasharray="4 3"
          connectNulls
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
