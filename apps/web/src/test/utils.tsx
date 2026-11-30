import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import type { User } from '@/api/types';
import { NotificationsProvider } from '@/components/notifications';
import { AuthContext, type AuthContextValue } from '@/features/auth/auth-context';
import { ColorModeProvider } from '@/theme/color-mode';
import { testUser } from './server';

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
  });
}

interface Options extends Omit<RenderOptions, 'wrapper'> {
  route?: string;
  /** Pass `null` to render without the mocked auth context (e.g. to use the real AuthProvider). */
  user?: User | null;
  queryClient?: QueryClient;
}

/** Renders UI with the same providers as the app, plus a mocked authenticated user. */
export function renderWithProviders(
  ui: ReactElement,
  { route = '/', user = testUser, queryClient = createTestQueryClient(), ...options }: Options = {},
) {
  const auth: AuthContextValue | null = user
    ? {
        status: 'authenticated',
        user,
        login: vi.fn(),
        register: vi.fn(),
        logout: vi.fn(),
        setUser: vi.fn(),
      }
    : null;

  function Wrapper({ children }: { children: ReactNode }) {
    const content = (
      <QueryClientProvider client={queryClient}>
        <ColorModeProvider>
          <NotificationsProvider>
            <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
          </NotificationsProvider>
        </ColorModeProvider>
      </QueryClientProvider>
    );
    return auth ? <AuthContext.Provider value={auth}>{content}</AuthContext.Provider> : content;
  }

  return { queryClient, ...render(ui, { wrapper: Wrapper, ...options }) };
}
