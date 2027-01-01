import {createFileRoute} from '@tanstack/react-router';

// GET: the Alif Plus content list; ?id=<item> returns one item. Premium only, checked on the server.
export const Route = createFileRoute('/api/plus')({
  server: {handlers: {
    GET: async ({request}) => {
      const b = await import('@/lib/billing.server');
      const check = await b.premiumUser(request);
      if ('error' in check) return check.error;
      return b.plusContent(new URL(request.url).searchParams.get('id'));
    },
  }},
});
