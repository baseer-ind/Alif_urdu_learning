import {createFileRoute} from '@tanstack/react-router';

export const Route = createFileRoute('/api/public/feedback')({
  server:{handlers:{POST:async ({request}) => {
    const {handleFeedback} = await import('@/lib/feedback.server');
    return handleFeedback(request);
  }}},
});
