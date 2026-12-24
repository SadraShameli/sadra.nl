import { beforeEach, describe, expect, it, vi } from 'vitest';

import { errorText } from '~/lib/i18n/ErrorText';
import { contactRouter } from '~/server/api/routers/contact';
import { createCallerFactory } from '~/server/api/trpc';

interface RateLimitRequest {
    readonly bucket: string;
    readonly key: string;
}

interface SentMessage {
    renderText: () => Promise<string>;
    readonly subject: string;
}

const mocks = vi.hoisted(() => ({
    captureError: vi.fn(),
    isWithinRateLimit: vi.fn<(request: RateLimitRequest) => Promise<boolean>>(),
    send: vi.fn<(message: SentMessage) => Promise<void>>(),
}));

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', () => ({ db: {} }));
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
}));
vi.mock('~/lib/email', async () => ({
    ...(await import('~/lib/email/messages/contact-form')),
    mailer: { send: mocks.send },
}));
vi.mock('~/lib/observability/logger', () => ({
    captureError: mocks.captureError,
}));
vi.mock('~/lib/observability/rate-limit', () => ({
    isWithinRateLimit: mocks.isWithinRateLimit,
}));

const CLIENT_IP = '198.51.100.4';
const HEADERS = { 'x-real-ip': CLIENT_IP };
const KEY_COLUMN_LENGTH = 128;
const MESSAGE = {
    email: 'nina@example.com',
    honeypot: '',
    message: 'I have a question about the drawdown rules.',
    name: 'Nina de Vries',
};

function limitedKeys(): Record<string, string> {
    return Object.fromEntries(
        mocks.isWithinRateLimit.mock.calls.map(([{ bucket, key }]) => [
            bucket,
            key,
        ]),
    );
}

function send(
    input: Partial<typeof MESSAGE> = {},
    headers: HeadersInit = HEADERS,
) {
    return createCallerFactory(contactRouter)({
        db: {} as never,
        headers: new Headers(headers),
        session: null,
    }).send({ ...MESSAGE, ...input });
}

beforeEach(() => {
    vi.resetAllMocks();
    mocks.isWithinRateLimit.mockResolvedValue(true);
    mocks.send.mockResolvedValue();
});

describe('contact.send', () => {
    it('mails the message with the address to answer to', async () => {
        await expect(send()).resolves.toEqual({ ok: true });
        expect(mocks.send).toHaveBeenCalledOnce();
        const message = mocks.send.mock.calls[0]?.[0];
        expect(message?.subject).toBe(`Contact form: ${MESSAGE.name}`);
        const text = await message?.renderText();
        expect(text).toContain(MESSAGE.email);
        expect(text).toContain(MESSAGE.message);
        expect(text).toContain(CLIENT_IP);
    });

    it('thanks a bot that fills the hidden field and drops its message', async () => {
        await expect(send({ honeypot: 'https://spam.test' })).resolves.toEqual({
            ok: true,
        });
        expect(mocks.send).not.toHaveBeenCalled();
        expect(mocks.isWithinRateLimit).not.toHaveBeenCalled();
    });

    it('keys the address limit on the real client address, not on a forged hop', async () => {
        await send(
            {},
            {
                'x-forwarded-for': `203.0.113.9, ${CLIENT_IP}`,
                'x-real-ip': CLIENT_IP,
            },
        );
        expect(limitedKeys()['contact:ip']).toBe(CLIENT_IP);
    });

    it('never stores a forwarded header that is not an address', async () => {
        await send({}, { 'x-forwarded-for': 'x'.repeat(4000) });
        expect(limitedKeys()['contact:ip']?.length).toBeLessThan(
            KEY_COLUMN_LENGTH,
        );
    });

    it('fits the longest valid email address into the key column', async () => {
        const domain = Array.from({ length: 3 }, () => 'd'.repeat(50)).join(
            '.',
        );
        const email = `${'n'.repeat(60)}@${domain}.com`;
        expect(email.length).toBeGreaterThan(KEY_COLUMN_LENGTH);
        await expect(send({ email })).resolves.toEqual({ ok: true });
        const key = limitedKeys()['contact:email'];
        expect(key?.length).toBeLessThanOrEqual(KEY_COLUMN_LENGTH);
        expect(key).not.toContain('@');
    });

    it('counts one address the same in upper and lower case', async () => {
        await send();
        const lower = limitedKeys()['contact:email'];
        await send({ email: MESSAGE.email.toUpperCase() });
        expect(limitedKeys()['contact:email']).toBe(lower);
    });

    it('does not use up the limit of an email address from a blocked client', async () => {
        mocks.isWithinRateLimit.mockImplementation(({ bucket }) =>
            Promise.resolve(bucket !== 'contact:ip'),
        );
        await expect(send()).rejects.toMatchObject({
            code: 'TOO_MANY_REQUESTS',
        });
        expect(Object.keys(limitedKeys())).toEqual(['contact:ip']);
        expect(mocks.send).not.toHaveBeenCalled();
    });

    it.each(['rate limit', 'mail'])(
        'hides the reason when the %s fails',
        async (step) => {
            const reason = new Error('insert into "sadranl_rate_limit_bucket"');
            (step === 'mail'
                ? mocks.send
                : mocks.isWithinRateLimit
            ).mockRejectedValue(reason);
            await expect(send()).rejects.toMatchObject({
                code: 'INTERNAL_SERVER_ERROR',
                message: errorText('contact.sendFailed'),
            });
            expect(mocks.captureError).toHaveBeenCalledWith(reason, {
                tag: 'contact.send',
            });
        },
    );

    it.each(['Nina\r\nBcc: all@example.com', 'Nina\0', 'Nina\u{2028}x'])(
        'refuses a name that breaks out of the subject line: %j',
        async (name) => {
            await expect(send({ name })).rejects.toMatchObject({
                code: 'BAD_REQUEST',
            });
            expect(mocks.send).not.toHaveBeenCalled();
        },
    );
});
