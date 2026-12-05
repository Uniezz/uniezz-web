import { createFileRoute, redirect } from '@tanstack/react-router';

// The ads' and QR's link: a phone already left for its store in main.tsx, a computer gets the QR.
export const Route = createFileRoute('/get')({
  beforeLoad: () => {
    throw redirect({ to: '/', hash: 'join-qr', replace: true });
  },
});
