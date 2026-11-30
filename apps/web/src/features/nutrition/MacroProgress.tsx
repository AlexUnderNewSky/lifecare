import { Box, LinearProgress, Stack, Typography } from '@mui/material';

interface Props {
  label: string;
  value: number;
  goal: number;
  unit?: string;
  color?: string;
}

/** A labelled progress bar that turns into a warning once the goal is exceeded. */
export function MacroProgress({ label, value, goal, unit = 'g', color }: Props) {
  const percent = goal > 0 ? Math.round((value / goal) * 100) : 0;
  const over = goal > 0 && value > goal;

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
        <Typography variant="body2" fontWeight={500}>
          {label}
        </Typography>
        <Typography variant="body2" color={over ? 'error' : 'text.secondary'}>
          {Math.round(value)} / {goal} {unit}
          {over && ' · over goal'}
        </Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={Math.min(percent, 100)}
        aria-label={`${label}: ${percent}% of goal`}
        color={over ? 'error' : 'primary'}
        sx={color && !over ? { '& .MuiLinearProgress-bar': { bgcolor: color } } : undefined}
      />
    </Box>
  );
}
