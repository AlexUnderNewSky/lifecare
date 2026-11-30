import { useTheme } from '@mui/material';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Dashboard } from '@/api/types';
import { formatDate } from '@/lib/date';

/** Calories (bars, left axis) vs mood (line, right axis) for the last 7 days. */
export function WeekOverviewChart({ week }: { week: Dashboard['week'] }) {
  const theme = useTheme();
  const data = week.map((day) => ({ ...day, label: formatDate(day.date, 'ddd') }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data} margin={{ top: 8, right: 0, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
        <XAxis dataKey="label" tick={{ fontSize: 12 }} />
        <YAxis yAxisId="kcal" tick={{ fontSize: 12 }} />
        <YAxis
          yAxisId="mood"
          orientation="right"
          domain={[1, 5]}
          ticks={[1, 2, 3, 4, 5]}
          tick={{ fontSize: 12 }}
        />
        <Tooltip
          contentStyle={{
            background: theme.palette.background.paper,
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: 8,
          }}
        />
        <Legend />
        <Bar
          yAxisId="kcal"
          dataKey="calories"
          name="Calories"
          fill={theme.palette.primary.main}
          fillOpacity={0.35}
          radius={[6, 6, 0, 0]}
          maxBarSize={32}
        />
        <Line
          yAxisId="mood"
          type="monotone"
          dataKey="mood"
          name="Mood"
          stroke={theme.palette.secondary.main}
          strokeWidth={2.5}
          connectNulls
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
