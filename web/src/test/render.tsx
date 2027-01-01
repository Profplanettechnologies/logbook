import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from '../App';
import { AuthContext, type User } from '../auth/authContext';

// the whole app at an address, already logged in as user
export function renderApp(route: string, user: User) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <AuthContext value={{ auth: { status: 'signedIn', user },
        logIn: async () => {}, logOut: () => {} }}>
        <MemoryRouter initialEntries={[route]} useTransitions={false}>
          <App />
        </MemoryRouter>
      </AuthContext>
    </QueryClientProvider>,
  );
}
