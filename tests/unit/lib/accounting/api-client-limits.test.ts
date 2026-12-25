import { afterEach, describe, expect, it, vi } from 'vitest';

import { RateLimitError } from '~/lib/accounting/core/provider-error';
import {
    isKnownPaymentReference,
    payloadFromResponse,
    ValidationApiError,
} from '~/lib/accounting/providers/eboekhouden/errors';
import { MoneybirdClient } from '~/lib/accounting/providers/moneybird/client';

function limited(retryAfter: string): Response {
    return Response.json(
        { error: 'Too many requests' },
        { headers: { 'Retry-After': retryAfter }, status: 429 },
    );
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe('the request limit', () => {
    it('waits a short Retry-After and sends the request again', async () => {
        const fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockResolvedValueOnce(limited('0.05'))
            .mockResolvedValueOnce(Response.json([1]));
        const started = performance.now();

        const body = await new MoneybirdClient('t', 'a').request('GET', '/x');

        expect(body).toEqual([1]);
        expect(performance.now() - started).toBeGreaterThanOrEqual(45);
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    it('never repeats or delays a request that writes', async () => {
        const fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockImplementation(() => Promise.resolve(limited('0.2')));
        const client = new MoneybirdClient('t', 'a');

        await expect(client.request('POST', '/x')).rejects.toBeInstanceOf(
            RateLimitError,
        );
        await expect(client.request('POST', '/y')).rejects.toBeInstanceOf(
            RateLimitError,
        );
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    it('names a wait it can count', async () => {
        vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
            Promise.resolve(limited('Infinity')),
        );
        const client = new MoneybirdClient('t', 'a');

        await expect(client.request('POST', '/x')).rejects.toThrow(
            'Try again in 1 minute.',
        );
    });

    it('sends nothing more during a long Retry-After', async () => {
        const fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockResolvedValue(limited('240'));
        const client = new MoneybirdClient('t', 'a');

        await expect(client.request('GET', '/x')).rejects.toThrow('4 minutes');
        await expect(client.request('GET', '/y')).rejects.toBeInstanceOf(
            RateLimitError,
        );
        expect(fetch).toHaveBeenCalledTimes(1);
    });
});

describe('eBoekhouden errors', () => {
    it.each([
        { code: 'MUTA_008', errors: ['Exists.'] },
        { code: 'MUTA_008', errors: { 'object.field': ['Exists.'] } },
        { Code: 'MUTA_008', Errors: { 'object.field': ['Exists.'] } },
    ])('reads the code of %j', (body) => {
        const payload = payloadFromResponse(400, body);
        expect(isKnownPaymentReference(new ValidationApiError(payload))).toBe(
            true,
        );
    });
});
