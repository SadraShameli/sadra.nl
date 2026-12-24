import * as Sentry from '@sentry/nextjs';
import { expect, it, vi } from 'vitest';

import {
    leakedSecrets,
    REQUEST_HEADERS,
    REQUESTED_URL,
    RESET_URL,
    SECRETS,
    sentEnvelopes,
    stubSentryEnvironment,
} from './sentryCapture';

vi.mock('@sentry/nextjs', async () => {
    const { recordingSdk } = await import('./sentryCapture');
    return recordingSdk('edge');
});

it('sends no secret of a request from the edge runtime', async () => {
    stubSentryEnvironment('edge');
    const respond = vi.fn(() => Promise.resolve(new Response()));
    vi.stubGlobal('fetch', respond);
    const { onRequestError, register } = await import('~/instrumentation');
    await register();
    await Sentry.withIsolationScope(async (scope) => {
        scope.setSDKProcessingMetadata({
            normalizedRequest: {
                cookies: { session_token: SECRETS.session },
                data: { otp: SECRETS.code, password: SECRETS.password },
                headers: REQUEST_HEADERS,
                method: 'POST',
                query_string: `ref=${SECRETS.plainField}`,
                url: `https://sadra.nl${REQUESTED_URL}`,
            },
        });
        await Sentry.startSpan(
            {
                attributes: {
                    'sentry.segment.name.source': 'url',
                    'url.full': RESET_URL,
                },
                name: `GET ${RESET_URL}`,
            },
            () => fetch(`https://sadra.nl${REQUESTED_URL}`),
        );
        console.warn('could not open', `https://sadra.nl${RESET_URL}`);
        Sentry.logger.info(`Opened ${RESET_URL}`, { otp: SECRETS.code });
        Sentry.captureException(new Error(`Failed to open ${RESET_URL}`));
        onRequestError(
            new Error('render failed'),
            { headers: REQUEST_HEADERS, method: 'POST', path: REQUESTED_URL },
            {
                routePath: '/proxy',
                routerKind: 'App Router',
                routeType: 'proxy',
            },
        );
    });
    await Sentry.flush(5000);

    const envelopes = sentEnvelopes();
    expect(respond).toHaveBeenCalled();
    expect(envelopes).toContain('Failed to open');
    expect(envelopes).toContain('render failed');
    expect(envelopes).toContain('"type":"span"');
    expect(envelopes).toContain('"type":"log"');
    expect(envelopes).toContain('Opened /api/auth/reset-password/');
    expect(leakedSecrets(envelopes)).toEqual([]);
});
