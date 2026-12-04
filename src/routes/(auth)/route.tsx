import { AuthLayout } from '@/components';
import { Outlet, createFileRoute } from '@tanstack/react-router';

import { privateRouteHead } from '@/utils/routeHead';

// Staff sign-in: a student who signs in here is signed out again on the landing (routes/index).
export const Route = createFileRoute('/(auth)')({
  head: ({ matches }) => privateRouteHead(matches[matches.length - 1]!.pathname),
  component: AuthRoute,
});

function AuthRoute() {
  return (
    <AuthLayout>
      <Outlet />
    </AuthLayout>
  );
}
