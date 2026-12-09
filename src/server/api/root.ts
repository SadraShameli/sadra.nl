import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import { accountingRouter } from './routers/accounting';
import { contactRouter } from './routers/contact';
import { deviceRouter } from './routers/iot/device';
import { locationRouter } from './routers/iot/location';
import { readingRouter } from './routers/iot/reading';
import { recordingsRouter } from './routers/iot/recording';
import { sensorRouter } from './routers/iot/sensor';
import { sensorUnitRouter } from './routers/iot/sensor-unit';
import { liftingRouter } from './routers/lifting';
import { propAccountsRouter } from './routers/propAccounts';
import { resumeRouter } from './routers/resume';
import { siteRouter } from './routers/site';
import { userRouter } from './routers/user';

export const appRouter = createTRPCRouter({
    accounting: accountingRouter,
    contact: contactRouter,
    device: deviceRouter,
    lifting: liftingRouter,
    location: locationRouter,
    propAccounts: propAccountsRouter,
    reading: readingRouter,
    recording: recordingsRouter,
    resume: resumeRouter,
    sensor: sensorRouter,
    sensorUnit: sensorUnitRouter,
    site: siteRouter,
    user: userRouter,
});

export type AppRouter = typeof appRouter;

export const createCaller = createCallerFactory(appRouter);
