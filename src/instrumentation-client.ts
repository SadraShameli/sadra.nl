import 'zod/compile';
import * as Sentry from '@sentry/nextjs';

import {
    sentryBaseOptions,
    sentryTunnel,
} from '~/lib/observability/SentryOptions';

if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
    Sentry.init({
        dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
        tunnel: sentryTunnel,
        ...sentryBaseOptions({
            nodeEnvironment: process.env.NODE_ENV,
        }),
    });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
