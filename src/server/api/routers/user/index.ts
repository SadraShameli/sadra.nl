import { createTRPCRouter } from '~/server/api/trpc';

import { notificationRouter } from './notification';
import { sessionsRouter } from './sessions';

export const userRouter = createTRPCRouter({
    notification: notificationRouter,
    sessions: sessionsRouter,
});
