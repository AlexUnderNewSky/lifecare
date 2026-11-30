import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { tokenStore } from '@/api/client';
import { server, testUser } from '@/test/server';
import { renderWithProviders } from '@/test/utils';
import { AuthProvider } from './AuthProvider';
import { LoginPage } from './LoginPage';
import { GuestRoute, ProtectedRoute } from './route-guards';

/** Real AuthProvider + route guards, with the API mocked by MSW. */
function renderApp(route = '/login') {
  return renderWithProviders(
    <AuthProvider>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<h1>Dashboard</h1>} />
        </Route>
      </Routes>
    </AuthProvider>,
    { route, user: null },
  );
}

describe('LoginPage', () => {
  it('shows validation errors without calling the API', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(await screen.findByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
  });

  it('logs in and redirects to the dashboard', async () => {
    let body: unknown;
    server.use(
      http.post('/api/auth/login', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ accessToken: 'access-token', user: testUser });
      }),
    );
    const user = userEvent.setup();
    renderApp();

    await user.type(await screen.findByLabelText(/email/i), 'alex@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Passw0rd!');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
    expect(body).toEqual({ email: 'alex@example.com', password: 'Passw0rd!' });
    expect(tokenStore.get()).toBe('access-token');
  });

  it('shows the server error message on invalid credentials', async () => {
    server.use(
      http.post('/api/auth/login', () =>
        HttpResponse.json({ message: 'Invalid email or password' }, { status: 401 }),
      ),
    );
    const user = userEvent.setup();
    renderApp();

    await user.type(await screen.findByLabelText(/email/i), 'alex@example.com');
    await user.type(screen.getByLabelText(/password/i), 'wrong-pass1');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });

  it('restores an existing session and skips the login page', async () => {
    server.use(
      http.post('/api/auth/refresh', () =>
        HttpResponse.json({ accessToken: 'restored', user: testUser }),
      ),
    );
    renderApp('/login');

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  });
});
