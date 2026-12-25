import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { AccountEventKind, FeeKind } from '~/lib/prop-accounts/core';
import {
    DEFAULT_RULEBOOK,
    type RulebookParameters,
} from '~/lib/prop-calculator/advisor';
import { type SimOutputs } from '~/lib/prop-calculator/simulator';

import {
    account,
    event,
    fee,
    INSTANT_PLAN,
    OTHER_USER_ID,
    payout,
} from '../../../lib/prop-accounts/metrics/ledgerFixtures';
import { statStripLabels, statStripValue } from '../statStripValue';
import { CardWithFields } from './CardWithFields';

interface Harness {
    list: (key: ListKey) => {
        list: { query: (input: unknown) => QueryResult };
    };
    queries: Record<ListKey, QueryResult>;
    rulebook: RulebookParameters | undefined;
    spies: Record<ListKey, (input: unknown) => void>;
    userId: null | string;
}

type ListKey = 'account' | 'event' | 'fee' | 'payout';

interface QueryResult {
    data: undefined | unknown[];
    error: Error | null;
    isError: boolean;
}

const EMPTY_QUERY = vi.hoisted((): QueryResult => ({
    data: [],
    error: null,
    isError: false,
}));

const harness = vi.hoisted((): Harness => {
    const state: Harness = {
        list: (key) => ({
            list: {
                query: (input) => {
                    state.spies[key](input);
                    return state.queries[key];
                },
            },
        }),
        queries: {
            account: EMPTY_QUERY,
            event: EMPTY_QUERY,
            fee: EMPTY_QUERY,
            payout: EMPTY_QUERY,
        },
        rulebook: undefined,
        spies: {
            account: vi.fn(),
            event: vi.fn(),
            fee: vi.fn(),
            payout: vi.fn(),
        },
        userId: null,
    };
    return state;
});

vi.mock('next/navigation', () => ({
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({
        data: harness.userId === null ? null : { user: { id: harness.userId } },
        error: null,
        isPending: false,
    }),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                account: harness.list('account'),
                bankroll: {
                    summary: { query: () => ({ data: undefined }) },
                },
                event: harness.list('event'),
                fee: harness.list('fee'),
                payout: harness.list('payout'),
                rulebook: {
                    get: { query: () => ({ data: harness.rulebook }) },
                },
            },
        },
    });
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({
        useCalculatorInputs: () => ({ state: defaultCalculatorState() }),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollAttempts',
    () => ({
        useBankrollAttempts: () => ({
            outcomes: {
                attemptPassProbability: 0.6,
                attemptPaysProbability: 0.2,
                costPerAttempt: 100,
                estimates: {
                    attemptPassProbability: { standardError: 0.01 },
                    attemptPaysProbability: { standardError: 0.01 },
                    expectedMonthlyNet: { standardError: 20 },
                    expectedNetPerAttempt: { standardError: 5 },
                },
                expectedNetPerAttempt: 100,
                netValues: [900, -100, -100, -100, -100],
            } as unknown as SimOutputs,
            state: { phase: 'succeeded' },
        }),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate',
    () => ({
        useTodayIsoDate: () => '2026-06-01',
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useToolsRequest',
    () => ({
        useToolsRequest: () => ({
            cancel: vi.fn(),
            run: vi.fn(),
            state: { phase: 'idle' },
        }),
    }),
);

const { SetupCard } =
    await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/SetupCard');

function loadLedger(): void {
    const accounts = Array.from({ length: 6 }, () => account(INSTANT_PLAN));
    const stranger = account(INSTANT_PLAN, { userId: OTHER_USER_ID });
    const purchases = accounts.map((owner, index) =>
        event(owner, AccountEventKind.Purchased, `2026-01-0${index + 1}`),
    );
    const fees = accounts.map((owner, index) =>
        fee(owner, FeeKind.EvalPurchase, 10_000, `2026-01-0${index + 1}`),
    );
    const payouts = accounts.slice(0, 4).map((owner, index) =>
        payout(owner, 30_000, {
            netCents: 30_000,
            paidOn: `2026-01-1${index + 1}`,
        }),
    );
    harness.queries = {
        account: ready([...accounts, stranger]),
        event: ready([
            ...purchases,
            event(stranger, AccountEventKind.Purchased, '2026-01-01'),
        ]),
        fee: ready([
            ...fees,
            fee(stranger, FeeKind.EvalPurchase, 10_000, '2026-01-01'),
        ]),
        payout: ready([
            ...payouts,
            payout(stranger, 90_000, {
                netCents: 90_000,
                paidOn: '2026-01-11',
            }),
        ]),
    };
}

function ready(rows: unknown[]): QueryResult {
    return { data: rows, error: null, isError: false };
}

describe('SetupCard realized rates (PT-81 step 2)', () => {
    let root: Root;
    let container: HTMLElement;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.userId = 'user-a';
        harness.rulebook = undefined;
        vi.mocked(harness.spies.account).mockClear();
        vi.mocked(harness.spies.event).mockClear();
        vi.mocked(harness.spies.fee).mockClear();
        vi.mocked(harness.spies.payout).mockClear();
        loadLedger();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    function render(query = ''): void {
        act(() => {
            root.render(<CardWithFields card={SetupCard} query={query} />);
        });
    }

    function valueOf(label: string): string {
        const value = statStripValue(container, label);
        if (value === undefined) throw new Error(`no stat ${label}`);
        return value.textContent;
    }

    function realizedPart(): HTMLElement {
        const heading = [...container.querySelectorAll('h3, h4, p')].find(
            (candidate) => candidate.textContent === 'From your own accounts',
        );
        const part = heading?.parentElement;
        if (!part) throw new Error('no realized part');
        return part;
    }

    function realizedValueOf(label: string): string {
        const part = realizedPart();
        const full =
            statStripLabels(part).find((shown) => shown.startsWith(label)) ??
            label;
        const value = statStripValue(part, full);
        if (value === undefined) throw new Error(`no realized stat ${label}`);
        return value.textContent;
    }

    it('shows the realized figures beside the modeled ones, with the sample count', () => {
        render('bkb=400&bkt=0.1');
        expect(container.textContent).toContain(
            '6 attempts that ended or had time for a payout',
        );
        expect(realizedValueOf('Attempts that paid out')).toBe('67%');
        expect(realizedValueOf('Chance of no payout in 4 attempts')).toBe('1%');
        expect(realizedValueOf('Chance of a loss')).toMatch(/^1\d%$/);
        expect(realizedValueOf('Bankroll you need')).toMatch(
            /^\$[\d,]+ \(\d+ attempts\)$/,
        );
        expect(valueOf('Chance that an attempt pays out')).toBe('20%');
    });

    it('reads only the signed-in user rows', () => {
        render('bkb=400');
        expect(container.textContent).toContain(
            '6 attempts that ended or had time for a payout',
        );
    });

    it('reads the four lists with the overview inputs', () => {
        render('bkb=400');
        expect(harness.spies.account).toHaveBeenCalledWith({
            includeArchived: true,
        });
        expect(harness.spies.event).toHaveBeenCalledWith({});
        expect(harness.spies.fee).toHaveBeenCalledWith({});
        expect(harness.spies.payout).toHaveBeenCalledWith({});
    });

    it('says the threshold is not set for the realized minimum budget without one', () => {
        render('bkb=400');
        expect(realizedValueOf('Bankroll you need')).toContain(
            'Fill in the loss risk you accept.',
        );
    });

    it('never counts with the threshold of the rulebook while the typed one is refused', () => {
        harness.rulebook = {
            ...DEFAULT_RULEBOOK,
            bankroll: { ...DEFAULT_RULEBOOK.bankroll, lossRiskThreshold: 0.1 },
        };
        render('bkb=400');
        expect(valueOf('Bankroll you need')).toMatch(/^\$[\d,]+ \(/);
        expect(container.textContent).toContain('You need at least');

        act(() => root.unmount());
        root = createRoot(container);
        render('bkb=400&bkt=0.9');
        expect(valueOf('Bankroll you need')).toContain('Not available');
        expect(realizedValueOf('Bankroll you need')).toContain(
            'Fill in the loss risk you accept.',
        );
        expect(container.textContent).not.toContain('You need at least');
    });

    it('shows no figure for a batch of 0 attempts while the budget is empty', () => {
        render();
        expect(container.textContent).toContain('Attempts that paid out');
        expect(container.textContent).not.toContain('in 0 attempts');
        expect(realizedPart().textContent).not.toContain('Chance of no payout');
        expect(realizedPart().textContent).not.toContain('Chance of a loss');
        expect(container.textContent).not.toContain('100.000%');
    });

    it('says there are no ended attempts instead of a figure for an empty ledger', () => {
        harness.queries = {
            account: ready([]),
            event: ready([]),
            fee: ready([]),
            payout: ready([]),
        };
        render('bkb=400');
        expect(container.textContent).toContain('No ended attempts yet');
        expect(container.querySelector('[data-slot="empty"]')).not.toBeNull();
        expect(container.textContent).not.toContain('Attempts that paid out');
    });

    it.each(
        [1, 2, 4, 5, 20].flatMap((count) => [
            {
                count,
                shown: count < 5 ? 'too few' : 'attempts lost money',
                winners: 0,
            },
            {
                count,
                shown:
                    count < 5 ? 'too few' : 'the chance of a loss is not known',
                winners: count,
            },
            {
                count,
                shown: count < 5 ? 'too few' : null,
                winners: Math.ceil(count / 2),
            },
        ]),
    )(
        'follows the one sample rule for $winners winners of $count attempts',
        ({ count, shown, winners }) => {
            const accounts = Array.from({ length: count }, () =>
                account(INSTANT_PLAN, { purchasedOn: '2026-01-01' }),
            );
            harness.queries = {
                account: ready(accounts),
                event: ready(
                    accounts.map((owner) =>
                        event(owner, AccountEventKind.Purchased, '2026-01-01'),
                    ),
                ),
                fee: ready(
                    accounts.map((owner) =>
                        fee(owner, FeeKind.EvalPurchase, 10_000, '2026-01-01'),
                    ),
                ),
                payout: ready(
                    accounts.slice(0, winners).map((owner) =>
                        payout(owner, 40_000, {
                            netCents: 40_000,
                            paidOn: '2026-01-11',
                        }),
                    ),
                ),
            };
            render('bkb=400');
            const text = container.textContent;
            expect(
                /Attempts that paid out[\s\S]*Chance of a loss/.test(text),
            ).toBe(shown === null);
            expect(
                /Attempts that paid out[\s\S]*Bankroll you need/.test(text),
            ).toBe(shown === null);
            expect(text).not.toContain('no bankroll makes this safe');
            if (shown !== null) expect(text).toContain(shown);
        },
    );

    it('shows nothing realized when signed out and reads no list', () => {
        harness.userId = null;
        render('bkb=400');
        expect(container.textContent).not.toContain('Your own');
        expect(container.textContent).not.toContain('ended attempts');
        expect(harness.spies.account).not.toHaveBeenCalled();
        expect(harness.spies.payout).not.toHaveBeenCalled();
    });

    it('keeps the realized figures and says so when a list could not be refreshed', () => {
        harness.queries = {
            ...harness.queries,
            payout: {
                ...harness.queries.payout,
                error: new Error('boom'),
                isError: true,
            },
        };
        render('bkb=400');
        expect(container.textContent).toContain(
            '6 attempts that ended or had time for a payout',
        );
        expect(container.textContent).toContain(
            'The realized figures could not be refreshed',
        );
        expect(container.textContent).toContain('boom');
    });

    it('says so when a list fails to load', () => {
        harness.queries = {
            ...harness.queries,
            payout: {
                data: undefined,
                error: new Error('boom'),
                isError: true,
            },
        };
        render('bkb=400');
        const alert = container.querySelector('[role="alert"]');
        expect(alert?.textContent).toBe(
            'Your own figures could not be loaded.Try again',
        );
        expect(container.textContent).not.toContain('Attempts that paid out');
    });

    it('shows no loading line while a list is pending, only the skeletons', () => {
        harness.queries = {
            ...harness.queries,
            fee: { data: undefined, error: null, isError: false },
        };
        render('bkb=400');
        expect(container.textContent).not.toContain(
            'Loading your realized figures',
        );
    });

    it('keeps the room of the realized part with a skeleton while a list is pending, never a figure', () => {
        harness.queries = {
            ...harness.queries,
            fee: { data: undefined, error: null, isError: false },
        };
        render('bkb=400');
        expect(
            realizedPart().querySelector('[data-slot="skeleton"]'),
        ).not.toBeNull();
        expect(realizedPart().querySelector('dt')).toBeNull();
        expect(container.textContent).not.toContain('in 0 attempts');
    });
});
