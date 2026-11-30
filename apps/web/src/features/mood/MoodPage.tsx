import { Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { DateNavigator } from '@/components/DateNavigator';
import { CardSkeleton, QueryError } from '@/components/feedback';
import { PageHeader } from '@/components/PageHeader';
import { StatTile } from '@/components/StatTile';
import { addDays, todayIso } from '@/lib/date';
import { moodEmoji, moodLabel } from './constants';
import { useMoodRange, useMoodStats } from './hooks';
import { MoodForm } from './MoodForm';
import { MoodTrendChart } from './MoodTrendChart';

const RANGE_DAYS = 30;

export function MoodPage() {
  const [date, setDate] = useState(todayIso);
  const from = addDays(date, -(RANGE_DAYS - 1));
  const rangeQuery = useMoodRange(from, date);
  const statsQuery = useMoodStats(from, date);

  const entry = rangeQuery.data?.find((e) => e.date === date);
  const stats = statsQuery.data;

  return (
    <>
      <PageHeader title="Mood journal" subtitle="A daily check-in takes less than a minute." />
      <Box sx={{ mb: 2 }}>
        <DateNavigator date={date} onChange={setDate} />
      </Box>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: '5fr 7fr' } }}>
        {rangeQuery.isPending || rangeQuery.isPlaceholderData ? (
          <CardSkeleton height={420} />
        ) : rangeQuery.isError ? (
          <QueryError error={rangeQuery.error} onRetry={() => void rangeQuery.refetch()} />
        ) : (
          // Remount when the day or the saved entry changes so the form resets to fresh values.
          <MoodForm key={`${date}-${entry?.updatedAt ?? 'new'}`} date={date} entry={entry} />
        )}

        <Stack spacing={2}>
          <Card>
            <CardContent>
              <Typography variant="h6">Last {RANGE_DAYS} days</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {stats ? `${stats.entries} check-ins` : '…'}
              </Typography>
              {statsQuery.isError ? (
                <QueryError error={statsQuery.error} />
              ) : (
                <Box
                  sx={{
                    display: 'grid',
                    gap: 1.5,
                    gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' },
                  }}
                >
                  <StatTile
                    label="Avg mood"
                    value={`${moodEmoji(stats?.avgMood)} ${stats?.avgMood ?? '—'}`}
                    hint={moodLabel(stats?.avgMood)}
                  />
                  <StatTile label="Avg energy" value={stats?.avgEnergy ?? '—'} hint="out of 5" />
                  <StatTile label="Avg stress" value={stats?.avgStress ?? '—'} hint="out of 5" />
                  <StatTile
                    label="Avg sleep"
                    value={stats?.avgSleep != null ? `${stats.avgSleep}h` : '—'}
                  />
                </Box>
              )}
              {!!stats?.topTags.length && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    Top tags
                  </Typography>
                  <Stack direction="row" flexWrap="wrap" gap={1}>
                    {stats.topTags.map(({ tag, count }) => (
                      <Chip key={tag} label={`${tag} · ${count}`} size="small" variant="outlined" />
                    ))}
                  </Stack>
                </Box>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1 }}>
                Trend
              </Typography>
              {rangeQuery.data ? (
                <MoodTrendChart entries={rangeQuery.data} from={from} days={RANGE_DAYS} />
              ) : (
                <Box sx={{ height: 260 }} />
              )}
            </CardContent>
          </Card>
        </Stack>
      </Box>
    </>
  );
}
