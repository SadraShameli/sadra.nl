import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Booking } from '~/lib/accounting/core/types';
import type { ProviderSession } from '~/lib/accounting/providers/provider';

import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { explanationOf } from '~/lib/accounting/core/ExplainedError';
import { LedgerId } from '~/lib/accounting/core/ids';
import { eboekhoudenProvider } from '~/lib/accounting/providers/eboekhouden/provider';
import { listMoneybirdAdministrations } from '~/lib/accounting/providers/moneybird/client';
import { moneybirdProvider } from '~/lib/accounting/providers/moneybird/provider';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
import { serializeError } from '~/lib/observability/Redaction';

import { firstAttempt } from './postingAttempt';

const LEDGER = { id: LedgerId('1'), label: 'Ledger' };

const BOOKING: Booking = {
    amountEur: 10,
    bank: LEDGER,
    counterpartLedger: LEDGER,
    counterpartName: 'Shop',
    date: isoDateSchema.parse('2026-01-02'),
    direction: 'OUT',
    notes: [],
    sourceCurrency: currencyCodeSchema.parse('EUR'),
    taxCode: 'HOOG_INK_21',
    txnId: 'card-1',
};

const inEnglish = errorTextIn(Locale.English);
const inDutch = errorTextIn(Locale.Dutch);

function answerWith(answers: Readonly<Record<string, () => Response>>): void {
    vi.stubGlobal(
        'fetch',
        (input: Request | string | URL, init?: RequestInit) => {
            const { pathname } = new URL(
                input instanceof Request ? input.url : input,
            );
            const answer = Object.entries(answers).find(([request]) => {
                const [method, path] = request.split(' ', 2);
                return (
                    method === (init?.method ?? 'GET') &&
                    pathname.endsWith(`/${path}`)
                );
            });
            return Promise.resolve(answer?.[1]() ?? Response.json([]));
        },
    );
}

function moneybird(): Promise<ProviderSession> {
    return moneybirdProvider.openSession({
        meta: { administrationId: '123' },
        secret: 'secret',
    });
}

function posted(session: ProviderSession): Promise<unknown> {
    return session.postBooking(BOOKING, firstAttempt());
}

async function refusalOf(attempt: Promise<unknown>): Promise<string> {
    const [settled] = await Promise.allSettled([attempt]);
    if (settled.status === 'fulfilled') throw new Error('nothing was refused');
    return explanationOf(settled.reason);
}

describe('what the reader sees of a refusal', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('names the VAT code and the words of eBoekhouden when a booking is refused', async () => {
        answerWith({
            'GET mutation': () => Response.json({ items: [] }),
            'POST mutation': () =>
                Response.json(
                    {
                        code: 'MUTA_020',
                        title: 'The VAT code is not valid for this ledger.',
                        type: 'validation',
                    },
                    { status: 422 },
                ),
            'POST session': () =>
                Response.json({ expiresIn: 3600, token: 'session' }),
        });
        const session = await eboekhoudenProvider.openSession({
            secret: 'secret',
        });
        const refusal = await refusalOf(posted(session));

        expect(inEnglish(refusal)).toBe(
            'eBoekhouden did not accept this. Check the ledger account, the VAT code, the date and the amount. eBoekhouden says: “The VAT code is not valid for this ledger”.',
        );
        expect(inDutch(refusal)).toBe(
            'eBoekhouden accepteert dit niet. Controleer de grootboekrekening, de btw-code, de datum en het bedrag. eBoekhouden meldt: “The VAT code is not valid for this ledger”.',
        );
    });

    it('names the VAT code and the words of Moneybird when an invoice is refused', async () => {
        answerWith({
            'GET contacts.json': () =>
                Response.json([{ company_name: 'Shop', id: 'contact' }]),
            'POST documents/purchase_invoices.json': () =>
                Response.json(
                    { errors: { tax_rate_id: ['is not active'] } },
                    { status: 422 },
                ),
        });
        const session = await moneybird();

        const refusal = await refusalOf(posted(session));

        expect(inEnglish(refusal)).toBe(
            'Moneybird did not accept this. Check the ledger account, the VAT code, the date and the amount. Moneybird says: “tax_rate_id: is not active”.',
        );
    });

    it('gives no advice about a ledger when a contact is refused', async () => {
        answerWith({
            'POST contacts.json': () =>
                Response.json(
                    { errors: { company_name: ['is too long'] } },
                    { status: 422 },
                ),
        });
        const session = await moneybird();

        const refusal = await refusalOf(posted(session));

        expect(inEnglish(refusal)).toBe(
            'The contact could not be found or added. Moneybird did not accept this request. Moneybird says: “company_name: is too long”.',
        );
    });

    it('gives no advice about a booking when the administration is wrong', async () => {
        answerWith({
            'GET ledger_accounts.json': () =>
                Response.json({ error: 'record not found' }, { status: 404 }),
        });
        const session = await moneybird();

        const refusal = await refusalOf(session.listLedgers());

        expect(inEnglish(refusal)).toBe(
            'Moneybird did not accept this request. Moneybird says: “record not found”.',
        );
    });

    it.each([
        ['a page', () => new Response('<html><body>Oops</body></html>')],
        ['data', () => Response.json({ request: { accessToken: 'hidden' } })],
        ['nothing', () => new Response(null)],
    ])('leaves out an answer that is %s, not words', async (_name, answer) => {
        answerWith({
            'GET ledger_accounts.json': () =>
                new Response(answer().body, { status: 404 }),
        });
        const session = await moneybird();

        const refusal = await refusalOf(session.listLedgers());

        expect(inEnglish(refusal)).toBe(
            'Moneybird did not accept this request.',
        );
    });

    it('takes a secret out of the words of the provider', async () => {
        answerWith({
            'GET ledger_accounts.json': () =>
                Response.json(
                    { error: 'No access for /x?token=hidden0value' },
                    { status: 404 },
                ),
        });
        const session = await moneybird();
        const refusal = await refusalOf(session.listLedgers());

        expect(refusal).not.toContain('hidden0value');
        expect(inEnglish(refusal)).toContain('Moneybird says: “No access for');
    });

    it.each([
        ['as it is', 'Access token key/of+mine is not valid'],
        ['as a header', 'Bearer key/of+mine is not valid'],
        ['in a link', 'No access for /x?accessToken=key%2Fof%2Bmine'],
    ])(
        'takes its own key out of the words of Moneybird %s',
        async (_name, error) => {
            answerWith({
                'GET ledger_accounts.json': () =>
                    Response.json({ error }, { status: 404 }),
            });
            const session = await moneybirdProvider.openSession({
                meta: { administrationId: '123' },
                secret: 'key/of+mine',
            });
            const refusal = inEnglish(await refusalOf(session.listLedgers()));

            expect(refusal).toContain('[Filtered]');
            expect(refusal).not.toMatch(/key(?:\/|%2F)of/u);
        },
    );

    it('takes its own key and session out of the words of eBoekhouden', async () => {
        answerWith({
            'GET ledger': () =>
                Response.json(
                    { title: 'Key eb-key-1 with session eb-session-2 failed' },
                    { status: 400 },
                ),
            'POST session': () =>
                Response.json({ expiresIn: 3600, token: 'eb-session-2' }),
        });
        const session = await eboekhoudenProvider.openSession({
            secret: 'eb-key-1',
        });
        const [settled] = await Promise.allSettled([session.listLedgers()]);
        const shown = JSON.stringify(
            settled.status === 'rejected' && serializeError(settled.reason),
        );

        expect(shown).toContain('Key [Filtered] with session [Filtered]');
        expect(shown).not.toMatch(/eb-key-1|eb-session-2/u);
    });

    it('takes the key out when the administrations cannot be listed', async () => {
        answerWith({
            'GET administrations.json': () =>
                Response.json({ error: 'Bearer my-key' }, { status: 422 }),
        });

        expect(
            await refusalOf(listMoneybirdAdministrations('my-key')),
        ).not.toContain('my-key');
    });
});
