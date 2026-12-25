import { describe, expect, it, vi } from 'vitest';

import { explanationOf } from '~/lib/accounting/core/ExplainedError';
import { WiseClient } from '~/lib/accounting/wise/client';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';

const FROM = '2026-01-01';
const TO = '2026-01-31';
const PROFILE_ID = 123;

function activity(overrides: {
    primaryAmount?: string;
    secondaryAmount?: string;
    status?: string;
    title?: string;
    type: string;
}) {
    return {
        createdOn: '2026-01-15T10:00:00Z',
        primaryAmount: overrides.primaryAmount ?? '-25.00 EUR',
        resource: { id: 'act-1' },
        secondaryAmount: overrides.secondaryAmount ?? '-25.00 EUR',
        status: overrides.status ?? 'COMPLETED',
        title: overrides.title ?? 'Merchant',
        type: overrides.type,
    };
}

function mockFetch(activities: object[]): typeof fetch {
    return vi.fn().mockResolvedValue({
        json: () => Promise.resolve({ activities, cursor: null }),
        ok: true,
    });
}

describe('WiseClient.listCardTransactions', () => {
    it('includes CARD_PAYMENT activities', async () => {
        const client = new WiseClient('tok', {
            fetch: mockFetch([
                activity({ title: 'Netflix', type: 'CARD_PAYMENT' }),
            ]),
        });
        const txns = await client.listCardTransactions({
            from: FROM,
            profileId: PROFILE_ID,
            to: TO,
        });
        expect(txns).toHaveLength(1);
        expect(txns[0]).toMatchObject({ isRefund: false, merchant: 'Netflix' });
    });

    it('includes DIRECT_DEBIT_TRANSACTION activities', async () => {
        const client = new WiseClient('tok', {
            fetch: mockFetch([
                activity({
                    title: 'STRATO GmbH',
                    type: 'DIRECT_DEBIT_TRANSACTION',
                }),
            ]),
        });
        const txns = await client.listCardTransactions({
            from: FROM,
            profileId: PROFILE_ID,
            to: TO,
        });
        expect(txns).toHaveLength(1);
        expect(txns[0]).toMatchObject({
            isRefund: false,
            merchant: 'STRATO GmbH',
        });
    });

    it('excludes other activity types', async () => {
        const client = new WiseClient('tok', {
            fetch: mockFetch([activity({ type: 'BALANCE_TRANSFER' })]),
        });
        const txns = await client.listCardTransactions({
            from: FROM,
            profileId: PROFILE_ID,
            to: TO,
        });
        expect(txns).toHaveLength(0);
    });

    it('excludes non-COMPLETED activities', async () => {
        const client = new WiseClient('tok', {
            fetch: mockFetch([
                activity({
                    status: 'PENDING',
                    type: 'DIRECT_DEBIT_TRANSACTION',
                }),
            ]),
        });
        const txns = await client.listCardTransactions({
            from: FROM,
            profileId: PROFILE_ID,
            to: TO,
        });
        expect(txns).toHaveLength(0);
    });

    it('treats negative primaryAmount as non-refund', async () => {
        const client = new WiseClient('tok', {
            fetch: mockFetch([
                activity({
                    primaryAmount: '-99.00 USD',
                    type: 'DIRECT_DEBIT_TRANSACTION',
                }),
            ]),
        });
        const txns = await client.listCardTransactions({
            from: FROM,
            profileId: PROFILE_ID,
            to: TO,
        });
        expect(txns[0]?.isRefund).toBe(false);
    });
});

describe('WiseClient.listActivityTransactions', () => {
    it('reads card spending and incoming transfers from one pass over the feed', async () => {
        const fetchMock = mockFetch([
            activity({ title: 'Netflix', type: 'CARD_PAYMENT' }),
            activity({
                primaryAmount: '+ 2,250 USD',
                title: 'Rise Works  Inc.',
                type: 'TRANSFER',
            }),
            activity({
                primaryAmount: '-1,000 USD',
                title: 'Sadra Shameli',
                type: 'TRANSFER',
            }),
        ]);
        const client = new WiseClient('tok', { fetch: fetchMock });

        const { cards, incoming } = await client.listActivityTransactions({
            from: FROM,
            profileId: PROFILE_ID,
            to: TO,
        });

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(cards.map((card) => card.merchant)).toEqual(['Netflix']);
        expect(incoming).toHaveLength(1);
        expect(incoming[0]).toMatchObject({
            amount: 2250,
            currency: 'USD',
            payer: 'Rise Works  Inc.',
        });
    });
});

describe('a request that Wise refuses', () => {
    const inEnglish = errorTextIn(Locale.English);

    async function refusedWith(status: number): Promise<string> {
        const client = new WiseClient('tok', {
            fetch: vi.fn().mockResolvedValue(new Response(null, { status })),
        });
        const [refused] = await Promise.allSettled([client.profiles()]);
        return refused.status === 'rejected'
            ? inEnglish(explanationOf(refused.reason))
            : '';
    }

    it.each([400, 404, 422])(
        'asks for another profile after %i, instead of waiting for Wise',
        async (status) => {
            expect(await refusedWith(status)).toBe(
                'Wise did not accept this request. Edit the connection and choose the profile again.',
            );
        },
    );

    it.each([408, 429, 500, 503, 522])(
        'says that Wise cannot be reached after %i',
        async (status) => {
            expect(await refusedWith(status)).toBe(
                'Wise cannot be reached right now. Try again later.',
            );
        },
    );

    it.each([401, 403])('asks for a new key after %i', async (status) => {
        expect(await refusedWith(status)).toBe(
            'Wise refused the key. Edit the connection and fill in a new key.',
        );
    });
});
