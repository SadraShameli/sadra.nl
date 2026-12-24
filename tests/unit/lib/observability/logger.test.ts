import type pino from 'pino';

import { Writable } from 'node:stream';
import { expect, it, vi } from 'vitest';

import { captureError, logger } from '~/lib/observability/logger';

import { leakedSecrets, RESET_URL, SECRETS } from './sentryCapture';

const lines = vi.hoisted((): string[] => []);

vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn() }));
vi.mock('pino', async (importOriginal) => {
    const original = await importOriginal<{ default: typeof pino }>();
    const sink = new Writable({
        write: (chunk, _encoding, done) => {
            lines.push(String(chunk));
            done();
        },
    });
    const build = () => original.default({ level: 'debug' }, sink);
    return { default: Object.assign(build, { stdTimeFunctions: {} }) };
});

it('writes no secret to the log', () => {
    logger.child({ link: RESET_URL }).info(`opened ${RESET_URL}`, {
        body: { otp: SECRETS.code, password: SECRETS.password },
        headers: { cookie: SECRETS.session },
        reason: new Error(`Failed to open ${RESET_URL}`),
    });
    captureError(
        new Error('outer', { cause: new Error(`Failed on ${RESET_URL}`) }),
        { fields: { token: SECRETS.urlToken }, tag: 'proof' },
    );
    const log = lines.join('');
    expect(lines).toHaveLength(2);
    expect(log).toContain('Failed to open');
    expect(log).toContain('[proof] Failed on');
    expect(leakedSecrets(log)).toEqual([]);
});
