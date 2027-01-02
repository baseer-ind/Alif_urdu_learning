import {createFileRoute} from '@tanstack/react-router';

// Lets tester-only pages confirm the access code without spending speech quota.
export const Route = createFileRoute('/api/public/preview-check')({
  server:{handlers:{POST:async ({request}) => {
    const {previewDenied} = await import('@/lib/preview-access.server');
    // Tester pages stay closed when no code is configured (local development excepted).
    if (!process.env['PREVIEW_ACCESS_CODE'] && !import.meta.env.DEV) return new Response(null, {status:403});
    return previewDenied(request) ?? new Response(null, {status:204});
  }}},
});
