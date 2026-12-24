import * as Sentry from '@sentry/nextjs';
import { once } from 'node:events';
import { createServer, type IncomingMessage } from 'node:http';
import { text } from 'node:stream/consumers';
import { expect, it, vi } from 'vitest';
import { z } from 'zod';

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
    return recordingSdk('server');
});

const bodySchema = z.object({ otp: z.string(), password: z.string() });

async function refuse(request: IncomingMessage): Promise<void> {
    const { otp, password } = bodySchema.parse(JSON.parse(await text(request)));
    await fetch(`http://${request.headers.host ?? ''}/mail${REQUESTED_URL}`, {
        body: JSON.stringify({ otp, password }),
        method: 'POST',
    });
    console.warn('could not open', `https://sadra.nl${RESET_URL}`);
    throw new Error(
        `Failed to open https://sadra.nl${RESET_URL} for ${String(otp.length + password.length)} characters`,
    );
}

it('sends no secret of a request from the server', async () => {
    stubSentryEnvironment('nodejs');
    const { onRequestError, register } = await import('~/instrumentation');
    await register();
    const server = createServer((request, response) => {
        if (request.url?.startsWith('/mail')) {
            response.end();
            return;
        }
        void refuse(request).catch((error: unknown) => {
            Sentry.logger.info(`Opened ${RESET_URL}`, { otp: SECRETS.code });
            Sentry.captureException(error, {
                extra: { body: { otp: SECRETS.code, url: RESET_URL } },
            });
            onRequestError(
                new Error('render failed'),
                {
                    headers: request.headers,
                    method: 'POST',
                    path: REQUESTED_URL,
                },
                {
                    routePath: '/api/auth/[...all]',
                    routerKind: 'App Router',
                    routeType: 'route',
                },
            );
            response.setHeader('set-cookie', REQUEST_HEADERS.cookie);
            response.setHeader('location', RESET_URL);
            response.end();
        });
    });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const address = z.object({ port: z.number() }).parse(server.address());
    await fetch(`http://127.0.0.1:${String(address.port)}${REQUESTED_URL}`, {
        body: JSON.stringify({
            note: SECRETS.plainField,
            otp: SECRETS.code,
            password: SECRETS.password,
        }),
        headers: { ...REQUEST_HEADERS, 'content-type': 'application/json' },
        method: 'POST',
    });
    await Sentry.flush(5000);
    server.close();

    const envelopes = sentEnvelopes();
    expect(envelopes).toContain('Failed to open');
    expect(envelopes).toContain('render failed');
    expect(envelopes).toContain('"type":"span"');
    expect(envelopes).toContain('"type":"log"');
    expect(envelopes).toContain('Opened /api/auth/reset-password/');
    expect(envelopes).toContain('/api/auth/reset-password/');
    expect(envelopes).toContain('"category":"console"');
    expect(envelopes).toContain(REQUEST_HEADERS['user-agent']);
    expect(leakedSecrets(envelopes)).toEqual([]);
});
