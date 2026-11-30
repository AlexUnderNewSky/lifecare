import { useTheme } from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DailyTotals } from '@/api/types';
import { formatDate } from '@/lib/date';

export function WeeklyCaloriesChart({ data, goal }: { data: DailyTotals[]; goal: number }) {
  const theme = useTheme();
  const chartData = data.map((day) => ({
    label: formatDate(day.date, 'ddd'),
    calories: day.calories,
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} margin={{ top: 16, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
        <XAxis dataKey="label" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip
          formatter={(value) => [`${value} kcal`, 'Calories']}
          cursor={{ fill: theme.palette.action.hover }}
          contentStyle={{
            background: theme.palette.background.paper,
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: 8,
          }}
        />
        <ReferenceLine
          y={goal}
          // Keep the goal visible even when every day is below it.
          ifOverflow="extendDomain"
          stroke={theme.palette.secondary.main}
          strokeDasharray="4 4"
          label={{
            value: 'Goal',
            position: 'insideTopRight',
            fill: theme.palette.text.secondary,
            fontSize: 12,
          }}
        />
        <Bar
          dataKey="calories"
          fill={theme.palette.primary.main}
          radius={[6, 6, 0, 0]}
          maxBarSize={36}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
