import {createFileRoute} from '@tanstack/react-router';

// Razorpay webhooks. No session or Origin: authenticity comes from the HMAC signature alone.
export const Route = createFileRoute('/api/billing/webhook')({
  server: {handlers: {POST: async ({request}) => (await import('@/lib/billing.server')).webhook(request)}},
});
