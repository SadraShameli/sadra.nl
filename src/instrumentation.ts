import * as Sentry from '@sentry/nextjs';

import {
    sentryBaseOptions,
    sentryTunnel,
    withAbsoluteFilename,
} from '~/lib/observability/SentryOptions';

export async function register(): Promise<void> {
    if (process.env.NEXT_RUNTIME === 'nodejs') await import('zod/compile');
    if (!process.env.SENTRY_DSN) return;

    const common = {
        dsn: process.env.SENTRY_DSN,
        ...sentryBaseOptions({
            nodeEnvironment: process.env.NODE_ENV,
        }),
    };

    if (process.env.NEXT_RUNTIME === 'nodejs') {
        Sentry.init({
            ...common,
            integrations: [
                Sentry.serveTunnelIntegration(sentryTunnel),
                Sentry.rewriteFramesIntegration({
                    iteratee: withAbsoluteFilename,
                }),
            ],
        });
    } else if (process.env.NEXT_RUNTIME === 'edge') {
        Sentry.init(common);
    }
}

export const onRequestError = Sentry.captureRequestError;
