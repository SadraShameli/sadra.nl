import * as Sentry from '@sentry/nextjs';
import { expect, it, vi } from 'vitest';

import {
    leakedSecrets,
    REQUESTED_URL,
    RESET_URL,
    SECRETS,
    sentEnvelopes,
    stubSentryEnvironment,
} from './sentryCapture';

vi.mock('@sentry/nextjs', async () => {
    const { recordingSdk } = await import('./sentryCapture');
    return recordingSdk('client');
});

it('sends no secret of the page from the browser', async () => {
    stubSentryEnvironment('');
    const respond = vi.fn(() => Promise.resolve(new Response()));
    vi.stubGlobal('fetch', respond);
    const page = `/reset-password?token=${SECRETS.urlToken}&ref=${SECRETS.plainField}`;
    history.replaceState(null, '', page);
    vi.spyOn(document, 'cookie', 'get').mockReturnValue(
        `session_token=${SECRETS.session}`,
    );
    const { onRouterTransitionStart } =
        await import('~/instrumentation-client');
    history.pushState(null, '', `${page}&step=2`);
    onRouterTransitionStart(page, 'push');
    await Sentry.startSpan({ name: `open ${RESET_URL}` }, () =>
        fetch(REQUESTED_URL, {
            body: JSON.stringify({
                otp: SECRETS.code,
                password: SECRETS.password,
            }),
            method: 'POST',
        }),
    );
    console.warn('could not open', RESET_URL);
    Sentry.logger.info(`Opened ${RESET_URL}`, { otp: SECRETS.code });
    Sentry.captureException(new Error(`Failed to open ${RESET_URL}`), {
        extra: { password: SECRETS.password },
    });
    await Sentry.flush(5000);

    const envelopes = sentEnvelopes();
    expect(respond).toHaveBeenCalled();
    expect(envelopes).toContain('Failed to open');
    expect(envelopes).toContain('"type":"span"');
    expect(envelopes).toContain('"type":"log"');
    expect(envelopes).toContain('Opened /api/auth/reset-password/');
    expect(envelopes).toContain('"category":"navigation"');
    expect(envelopes).toContain('"category":"fetch"');
    expect(leakedSecrets(envelopes)).toEqual([]);
    const client = Sentry.getClient();
    expect(client?.getIntegrationByName('Replay')).toBeUndefined();
});
