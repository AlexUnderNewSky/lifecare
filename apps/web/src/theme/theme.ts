import type { PaletteMode } from '@mui/material';
import { alpha, createTheme } from '@mui/material/styles';

export function buildTheme(mode: PaletteMode) {
  const isLight = mode === 'light';
  return createTheme({
    palette: {
      mode,
      primary: { main: isLight ? '#2e7d6b' : '#5fc4ab' },
      secondary: { main: isLight ? '#ef6c4a' : '#ff9e80' },
      background: isLight
        ? { default: '#f5f7f6', paper: '#ffffff' }
        : { default: '#0f1513', paper: '#18201d' },
    },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h4: { fontWeight: 700 },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      MuiCard: {
        defaultProps: { variant: 'outlined' },
        styleOverrides: {
          root: ({ theme }) => ({ borderColor: alpha(theme.palette.divider, 0.6) }),
        },
      },
      MuiButton: { defaultProps: { disableElevation: true } },
      MuiTextField: { defaultProps: { fullWidth: true } },
      MuiLinearProgress: {
        styleOverrides: { root: { borderRadius: 6, height: 8 }, bar: { borderRadius: 6 } },
      },
    },
  });
}
