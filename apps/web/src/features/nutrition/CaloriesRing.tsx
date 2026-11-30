import { Box, CircularProgress, Typography } from '@mui/material';

/** Circular calories indicator: shows what's left (or how much over) against the daily goal. */
export function CaloriesRing({
  value,
  goal,
  size = 140,
}: {
  value: number;
  goal: number;
  size?: number;
}) {
  const percent = goal > 0 ? (value / goal) * 100 : 0;
  const remaining = goal - value;

  return (
    <Box sx={{ position: 'relative', width: size, height: size }}>
      <CircularProgress
        variant="determinate"
        value={100}
        size={size}
        thickness={4}
        sx={{ color: 'action.hover', position: 'absolute' }}
      />
      <CircularProgress
        variant="determinate"
        value={Math.min(percent, 100)}
        size={size}
        thickness={4}
        color={remaining < 0 ? 'error' : 'primary'}
        aria-label={`Calories: ${Math.round(percent)}% of goal`}
        sx={{ position: 'absolute', '& circle': { strokeLinecap: 'round' } }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          textAlign: 'center',
        }}
      >
        <Box>
          <Typography variant="h5" component="p" lineHeight={1.1}>
            {Math.abs(remaining)}
          </Typography>
          <Typography variant="caption" color={remaining < 0 ? 'error' : 'text.secondary'}>
            {remaining < 0 ? 'kcal over' : 'kcal left'}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
