import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { LinearProgress } from '@mui/material';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { GuestRoute, ProtectedRoute } from '@/features/auth/route-guards';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { NotFoundPage } from '@/features/NotFoundPage';

// Secondary pages are code-split; the dashboard is the landing page, so it ships in the main chunk.
const HabitsPage = lazy(() =>
  import('@/features/habits/HabitsPage').then((m) => ({ default: m.HabitsPage })),
);
const MoodPage = lazy(() =>
  import('@/features/mood/MoodPage').then((m) => ({ default: m.MoodPage })),
);
const NutritionPage = lazy(() =>
  import('@/features/nutrition/NutritionPage').then((m) => ({ default: m.NutritionPage })),
);
const SettingsPage = lazy(() =>
  import('@/features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

const withSuspense = (element: ReactNode) => (
  <Suspense fallback={<LinearProgress sx={{ borderRadius: 0 }} />}>{element}</Suspense>
);

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'habits', element: withSuspense(<HabitsPage />) },
          { path: 'mood', element: withSuspense(<MoodPage />) },
          { path: 'nutrition', element: withSuspense(<NutritionPage />) },
          { path: 'settings', element: withSuspense(<SettingsPage />) },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
