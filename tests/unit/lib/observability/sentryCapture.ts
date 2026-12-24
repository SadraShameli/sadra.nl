import type * as Sentry from '@sentry/nextjs';

import { vi } from 'vitest';
import { z } from 'zod';

type SentrySdk = typeof Sentry;

export const SECRETS = {
    code: '739164',
    password: 'Quartz-Lantern-Harbor-97',
    pathToken: 'pathtoken4f9c2e7b',
    plainField: 'plainfield2c8e5a1d',
    session: 'sessioncookie8d1a6c3e',
    urlToken: 'urltoken5b7e0f2d',
} as const;

const RESET_PATH = `/api/auth/reset-password/${SECRETS.pathToken}`;
export const RESET_URL = `${RESET_PATH}?token=${SECRETS.urlToken}`;

export const REQUESTED_URL = `${RESET_URL}&ref=${SECRETS.plainField}`;

export const REQUEST_HEADERS = {
    authorization: `Bearer ${SECRETS.session}`,
    cookie: `__Secure-better-auth.session_token=${SECRETS.session}`,
    referer: `https://sadra.nl/reset-password?token=${SECRETS.urlToken}`,
    'user-agent': 'proof-agent',
    'x-device-key': SECRETS.plainField,
} as const;

const sent: string[] = [];

const sdkSchema = z.custom<SentrySdk>(
    (value) => typeof value === 'object' && value !== null && 'init' in value,
);

export function leakedSecrets(text: string): string[] {
    return Object.entries(SECRETS)
        .filter(([, value]) => text.includes(value))
        .map(([name]) => name);
}

export async function recordingSdk(
    runtime: 'client' | 'edge' | 'server',
): Promise<SentrySdk> {
    const file = `${process.cwd()}/node_modules/@sentry/nextjs/build/cjs/${runtime}/index.js`;
    const sdk = sdkSchema.parse(await import(file));
    const transport = (options: Parameters<SentrySdk['createTransport']>[0]) =>
        sdk.createTransport(options, ({ body }) => {
            sent.push(
                typeof body === 'string'
                    ? body
                    : new TextDecoder().decode(body),
            );
            return Promise.resolve({ statusCode: 200 });
        });
    const init: SentrySdk['init'] = (options) =>
        sdk.init({ ...options, transport });
    return { ...sdk, init };
}

export function sentEnvelopes(): string {
    return sent.join('\n');
}

export function stubSentryEnvironment(runtime: string): void {
    const dsn = 'https://key@o1.ingest.example.test/1';
    vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', dsn);
    vi.stubEnv('SENTRY_DSN', dsn);
    vi.stubEnv('NEXT_RUNTIME', runtime);
}
