import { skipToken } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { toast } from 'sonner';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { WeeklyReviewView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/review/WeeklyReviewView';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { formatDisplayDate } from '~/lib/format';
import { Locale } from '~/lib/i18n/Locale';
import {
    AccountStage,
    AccountStatus,
    AccountTracking,
    DashboardBalanceConvention,
    MONEY_ENTRY_MESSAGE,
} from '~/lib/prop-accounts';
import {
    ALL_FIRMS,
    DrawdownKind,
    fraction,
    NO_PLAN_OPT_INS,
    type Plan,
    serializePlanId,
    TradingPhase,
} from '~/lib/prop-calculator';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';

import { englishErrorText } from '../../../../stubs/engineText';
import { withMessages } from '../../../../stubs/withMessages';
import { typeInto } from '../../../components/formDialog';
import { infoText } from '../infoPopover';

const FIRST_ID = 'a1111111-1111-4111-8111-111111111111';
const SECOND_ID = 'a2222222-2222-4222-8222-222222222222';
const THIRD_ID = 'a3333333-3333-4333-8333-333333333333';
const REVIEW_ON = '2026-09-21';
const PREVIOUS_ON = '2026-09-14';
const SUBMIT_LABEL = 'Save this week';

interface FakeQuery {
    data: unknown;
    error: Error | null;
    isError: boolean;
    isPending: boolean;
}

const harness = vi.hoisted(() => {
    const queries = new Map<string, FakeQuery>();
    const inputs = new Map<string, unknown[]>();
    const mutateAsync = new Map<
        string,
        ReturnType<typeof vi.fn<(input: unknown) => Promise<unknown>>>
    >();
    const invalidate = vi.fn(() => Promise.resolve());
    const pending: FakeQuery = {
        data: undefined,
        error: null,
        isError: false,
        isPending: true,
    };
    function mutateAsyncOf(name: string) {
        const existing = mutateAsync.get(name);
        if (existing !== undefined) return existing;
        const created = vi.fn<(input: unknown) => Promise<unknown>>(() =>
            Promise.resolve({}),
        );
        mutateAsync.set(name, created);
        return created;
    }
    return {
        inputs,
        invalidate,
        mutateAsyncOf,
        mutation: (name: string) => ({
            mutation: () => ({
                isPending: false,
                mutate: vi.fn(),
                mutateAsync: mutateAsyncOf(name),
            }),
        }),
        queries,
        query: (name: string) => ({
            query: (input?: unknown) => {
                inputs.set(name, [...(inputs.get(name) ?? []), input]);
                return queries.get(name) ?? pending;
            },
        }),
        reset() {
            queries.clear();
            inputs.clear();
            mutateAsync.clear();
            invalidate.mockClear();
        },
    };
});

vi.mock(
    '~/components/PendingPage',
    () => import('../../../../stubs/pendingPage'),
);

vi.mock('sonner', () => ({
    toast: { error: vi.fn(), success: vi.fn() },
}));

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/accounts/review',
    useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                account: { list: harness.query('account.list') },
                decision: {
                    latestForAll: harness.query('decision.latestForAll'),
                },
                event: { list: harness.query('event.list') },
                payout: { list: harness.query('payout.list') },
                review: {
                    stagesOn: harness.query('review.stagesOn'),
                    submit: harness.mutation('review.submit'),
                },
                rulebook: { get: harness.query('rulebook.get') },
                snapshot: {
                    create: harness.mutation('snapshot.create'),
                    latestForAll: harness.query('snapshot.latestForAll'),
                    update: harness.mutation('snapshot.update'),
                },
                violation: {
                    create: harness.mutation('violation.create'),
                    list: harness.query('violation.list'),
                    update: harness.mutation('violation.update'),
                },
            },
            queryClient: () => ({
                propAccounts: { invalidate: harness.invalidate },
            }),
        },
    });
});

function answer(data: unknown): FakeQuery {
    return { data, error: null, isError: false, isPending: false };
}

function findPlan(isMatch: (plan: Plan) => boolean) {
    const firm = ALL_FIRMS.find((candidate) => candidate.plans.some(isMatch));
    const plan = firm?.plans.find(isMatch);
    if (firm === undefined || plan === undefined) {
        throw new Error('no plan matches the predicate');
    }
    return { firm, plan };
}

const { firm: FIRM, plan: PLAN } = findPlan(
    (candidate) =>
        candidate.accountSize === 50_000 &&
        !candidate.isInstantFunded &&
        candidate.drawdownFor(TradingPhase.Eval).kind ===
            DrawdownKind.EodTrailing,
);

function acceptStateOf(card: HTMLElement): string | undefined {
    return card.querySelector<HTMLElement>(`#accept-${FIRST_ID}`)?.dataset
        .state;
}

function accountRow(id: string, label: string, overrides = {}) {
    return {
        accountSize: PLAN.accountSize,
        dashboardConvention: DashboardBalanceConvention.Nominal,
        firmId: FIRM.id,
        firstFundedTradeOn: null,
        fundedOn: null,
        id,
        label,
        liveStartBalanceCents: null,
        optIns: NO_PLAN_OPT_INS,
        personalRules: null,
        planSerial: serializePlanId(PLAN.id),
        purchasedOn: '2026-08-01',
        readIssues: [],
        stage: AccountStage.Eval,
        status: AccountStatus.Active,
        tracking: AccountTracking.Modeled,
        ...overrides,
    };
}

function buttonLabelled(scope: ParentNode): HTMLButtonElement {
    const button = [...scope.querySelectorAll('button')].find(
        (candidate) => candidate.textContent.trim() === SUBMIT_LABEL,
    );
    if (button === undefined) throw new Error(`no button ${SUBMIT_LABEL}`);
    return button;
}

function fieldIn(card: HTMLElement, id: string): HTMLInputElement {
    const input = card.querySelector<HTMLInputElement>(`#${id}`);
    if (input === null) throw new Error(`no field ${id}`);
    return input;
}

async function flush() {
    await act(async () => {
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });
    });
}

function GuardedReview() {
    return (
        <NavigationBlockerProvider>
            <WeeklyReviewView />
        </NavigationBlockerProvider>
    );
}

function isUnloadHeld(): boolean {
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
}

function leave(field: HTMLElement) {
    act(() => {
        field.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    });
}

function pressFocused(card: HTMLElement, label: string) {
    const button = [...card.querySelectorAll('button')].find(
        (candidate) => candidate.textContent === label,
    );
    if (button === undefined) throw new Error(`no ${label} button`);
    button.focus();
    act(() => {
        button.click();
    });
}

function previousDecision(accountId: string) {
    return {
        acceptedRiskCents: 100,
        accountId,
        actualRiskCents: null,
        decidedOn: PREVIOUS_ON,
        headlineRiskCents: 100,
        id: `d-${accountId}`,
    };
}

function previousSnapshot(accountId: string) {
    return {
        accountId,
        asOf: PREVIOUS_ON,
        balanceAtLastPayoutCents: null,
        balanceCents: 5_040_000,
        createdAt: new Date('2026-09-14T12:00:00Z'),
        cumulativePayoutCents: null,
        cycleBestDayProfitCents: null,
        dashboardFloorCents: null,
        evalBestDayProfitCents: null,
        floorAtLastPayoutCents: null,
        highestEodBalanceCents: 5_060_000,
        highestIntradayBalanceCents: null,
        id: `s-${accountId}`,
        lastPayoutOn: null,
        lastTradedOn: null,
        payoutsTaken: null,
        qualifyingDaysSinceLastPayout: null,
        source: 'manual',
        tradingDays: 3,
        updatedAt: new Date('2026-09-14T12:00:00Z'),
        userId: 'user-a',
    };
}

function seed() {
    harness.queries.set(
        'account.list',
        answer([
            accountRow(FIRST_ID, 'Eval one'),
            accountRow(SECOND_ID, 'Eval two'),
        ]),
    );
    harness.queries.set(
        'snapshot.latestForAll',
        answer([previousSnapshot(FIRST_ID), previousSnapshot(SECOND_ID)]),
    );
    harness.queries.set(
        'decision.latestForAll',
        answer([previousDecision(FIRST_ID), previousDecision(SECOND_ID)]),
    );
    harness.queries.set('event.list', answer([]));
    harness.queries.set('payout.list', answer([]));
    harness.queries.set('rulebook.get', answer(DEFAULT_RULEBOOK));
    harness.queries.set('violation.list', answer([]));
    harness.queries.set(
        'review.stagesOn',
        answer([
            { accountId: FIRST_ID, stage: AccountStage.Eval },
            { accountId: SECOND_ID, stage: AccountStage.Eval },
        ]),
    );
}

function snapshotIdOf(accountId: string, field: string): string {
    return `snapshot-${accountId}-${field}`;
}

function submitted(): {
    decisions: readonly Record<string, unknown>[];
    snapshots: readonly Record<string, unknown>[];
} {
    const call = harness.mutateAsyncOf('review.submit').mock.calls[0];
    return call?.[0] as ReturnType<typeof submitted>;
}

function tick(card: HTMLElement, id: string) {
    const box = card.querySelector<HTMLElement>(`#${id}`);
    if (box === null) throw new Error(`no checkbox ${id}`);
    act(() => {
        box.click();
    });
}

describe('WeeklyReviewView form', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-09-21T12:00:00Z'));
        harness.reset();
        seed();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(<GuardedReview />);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.useRealTimers();
    });

    function cardOf(label: string): HTMLElement {
        const card = [
            ...container.querySelectorAll<HTMLElement>('[data-slot="card"]'),
        ].find((candidate) => candidate.textContent.includes(label));
        if (card === undefined) throw new Error(`no card for ${label}`);
        return card;
    }

    function recordFirstAccountOnReviewDate() {
        harness.queries.set(
            'snapshot.latestForAll',
            answer([
                { ...previousSnapshot(FIRST_ID), asOf: REVIEW_ON },
                previousSnapshot(SECOND_ID),
            ]),
        );
        act(() => {
            root.render(<GuardedReview />);
        });
    }

    async function submit() {
        act(() => {
            buttonLabelled(container).click();
        });
        await flush();
    }

    function typeAskedAgain() {
        typeInto(
            fieldIn(cardOf('Eval one'), snapshotIdOf(FIRST_ID, 'tradingDays')),
            '5',
        );
        typeInto(
            fieldIn(
                cardOf('Eval one'),
                snapshotIdOf(FIRST_ID, 'highestEodBalanceCents'),
            ),
            '50600',
        );
    }

    it('moves focus to the heading of the account that Next account or Previous account shows, so focus never drops to the page', () => {
        pressFocused(cardOf('Eval one'), 'Next account');
        const afterNext = document.activeElement;
        expect(afterNext?.textContent).toBe('Eval two');
        expect(cardOf('Eval two').contains(afterNext)).toBe(true);
        pressFocused(cardOf('Eval two'), 'Previous account');
        const afterPrevious = document.activeElement;
        expect(afterPrevious?.textContent).toBe('Eval one');
        expect(cardOf('Eval one').contains(afterPrevious)).toBe(true);
    });

    it('shows a row nobody touched as unchanged since the previous snapshot and counts the rows not updated', () => {
        expect(cardOf('Eval one').textContent).toContain(
            `Unchanged since ${formatDisplayDate(PREVIOUS_ON)}`,
        );
        expect(container.textContent).toContain(
            '2 accounts have no new balance yet. They are left out until you update them.',
        );
    });

    it('prefills money fields in dollars and counts as plain numbers from the previous snapshot', () => {
        const first = cardOf('Eval one');
        expect(
            fieldIn(first, snapshotIdOf(FIRST_ID, 'balanceCents')).value,
        ).toBe('50,400');
        expect(
            fieldIn(first, snapshotIdOf(FIRST_ID, 'highestEodBalanceCents'))
                .value,
        ).toBe('50,600');
        expect(
            fieldIn(first, snapshotIdOf(FIRST_ID, 'tradingDays')).value,
        ).toBe('3');
    });

    it('shows why a balance older than a payout cannot be recorded as unchanged, and leaves the balance empty', () => {
        harness.queries.set(
            'payout.list',
            answer([
                {
                    accountId: FIRST_ID,
                    approvedOn: '2026-09-16',
                    grossCents: 60_000,
                    netCents: null,
                    paidOn: '2026-09-16',
                    requestedOn: '2026-09-16',
                    status: 'paid',
                },
            ]),
        );
        act(() => {
            root.render(<GuardedReview />);
        });
        const first = cardOf('Eval one');
        expect(first.textContent).toContain(
            'You had a payout after the last balance. Enter the balance after that payout.',
        );
        expect(first.querySelector(`#unchanged-${FIRST_ID}`)).toBeNull();
        expect(
            fieldIn(first, snapshotIdOf(FIRST_ID, 'balanceCents')).value,
        ).toBe('');
        expect(
            cardOf('Eval two').querySelector(`#unchanged-${SECOND_ID}`),
        ).not.toBeNull();
    });

    it('names the day of the balance in Dutch when a payout came after the review date', () => {
        vi.setSystemTime(new Date('2026-09-24T12:00:00Z'));
        harness.queries.set(
            'payout.list',
            answer([
                {
                    accountId: FIRST_ID,
                    approvedOn: '2026-09-23',
                    grossCents: 60_000,
                    netCents: null,
                    paidOn: '2026-09-23',
                    requestedOn: '2026-09-23',
                    status: 'paid',
                },
            ]),
        );
        act(() => {
            root.unmount();
        });
        root = createRoot(container);
        act(() => {
            root.render(withMessages(Locale.Dutch, <GuardedReview />));
        });
        const first = cardOf('Eval one');
        expect(first.textContent).toContain(
            'Laatste beslissing op 14 sep 2026',
        );
        expect(first.textContent).toContain('opgeslagen voor 24 sep 2026');
        expect(cardOf('Eval two').textContent).not.toContain('Saldo op');
    });

    it('asks for the balance of today, and stores it under today, when a payout came after the review date', async () => {
        vi.setSystemTime(new Date('2026-09-24T12:00:00Z'));
        harness.queries.set(
            'payout.list',
            answer([
                {
                    accountId: FIRST_ID,
                    approvedOn: '2026-09-23',
                    grossCents: 60_000,
                    netCents: null,
                    paidOn: '2026-09-23',
                    requestedOn: '2026-09-23',
                    status: 'paid',
                },
            ]),
        );
        act(() => {
            root.unmount();
        });
        root = createRoot(container);
        act(() => {
            root.render(<GuardedReview />);
        });
        const first = cardOf('Eval one');
        expect(first.textContent).toContain('Balance on 24 Sep 2026');
        expect(first.textContent).toContain('24 Sep 2026');
        expect(cardOf('Eval two').textContent).not.toContain('Balance on');
        typeInto(
            fieldIn(first, snapshotIdOf(FIRST_ID, 'balanceCents')),
            '50400',
        );
        typeAskedAgain();
        await submit();
        expect(submitted().snapshots).toMatchObject([
            { accountId: FIRST_ID, asOf: '2026-09-24' },
        ]);
        expect(harness.inputs.get('review.stagesOn')).toContainEqual({
            asOf: '2026-09-24',
        });
    });

    it('leaves untouched rows out of the submission until one is ticked as unchanged, then posts its previous values', async () => {
        tick(cardOf('Eval two'), `unchanged-${SECOND_ID}`);
        expect(container.textContent).toContain(
            '1 account has no new balance yet. It is left out until you update it.',
        );
        await submit();
        const { decisions, snapshots } = submitted();
        expect(decisions).toEqual([]);
        expect(snapshots).toEqual([
            {
                accountId: SECOND_ID,
                asOf: REVIEW_ON,
                balanceAtLastPayoutCents: null,
                balanceCents: 5_040_000,
                cumulativePayoutCents: null,
                cycleBestDayProfitCents: null,
                dashboardFloorCents: null,
                evalBestDayProfitCents: null,
                floorAtLastPayoutCents: null,
                highestEodBalanceCents: 5_060_000,
                highestIntradayBalanceCents: null,
                lastPayoutOn: null,
                lastTradedOn: null,
                payoutsTaken: null,
                qualifyingDaysSinceLastPayout: null,
                tradingDays: 3,
            },
        ]);
    });

    it('records nothing and says so when every row is untouched', async () => {
        await submit();
        expect(harness.mutateAsyncOf('review.submit')).not.toHaveBeenCalled();
    });

    it('shows the parse issue when Balance is typed as text and leaves that row out of the submission', async () => {
        const first = cardOf('Eval one');
        const balance = fieldIn(first, snapshotIdOf(FIRST_ID, 'balanceCents'));
        typeInto(balance, 'abc');
        expect(cardOf('Eval one').textContent).not.toContain(
            englishErrorText(MONEY_ENTRY_MESSAGE),
        );
        leave(balance);
        expect(cardOf('Eval one').textContent).toContain(
            englishErrorText(MONEY_ENTRY_MESSAGE),
        );
        expect(cardOf('Eval one').textContent).toContain(
            'fill in the fields above',
        );
        tick(cardOf('Eval two'), `unchanged-${SECOND_ID}`);
        await submit();
        const { snapshots } = submitted();
        expect(snapshots.map((snapshot) => snapshot.accountId)).toEqual([
            SECOND_ID,
        ]);
        expect(
            fieldIn(cardOf('Eval one'), snapshotIdOf(FIRST_ID, 'balanceCents'))
                .value,
        ).toBe('abc');
        expect(cardOf('Eval one').textContent).toContain(
            englishErrorText(MONEY_ENTRY_MESSAGE),
        );
    });

    it('marks only the field that was left, not the ones still to come', () => {
        const first = cardOf('Eval one');
        const balance = fieldIn(first, snapshotIdOf(FIRST_ID, 'balanceCents'));
        typeInto(fieldIn(first, snapshotIdOf(FIRST_ID, 'tradingDays')), '');
        typeInto(balance, '');
        leave(balance);
        const wrong = [
            ...cardOf('Eval one').querySelectorAll('[aria-invalid="true"]'),
        ].map((field) => field.id);
        expect(wrong).toEqual([snapshotIdOf(FIRST_ID, 'balanceCents')]);
    });

    it('blocks a row whose required field was emptied and never posts last week values for it', async () => {
        const first = cardOf('Eval one');
        typeInto(fieldIn(first, snapshotIdOf(FIRST_ID, 'tradingDays')), '');
        expect(cardOf('Eval one').textContent).toContain(
            'fill in the fields above',
        );
        tick(cardOf('Eval two'), `unchanged-${SECOND_ID}`);
        await submit();
        expect(
            submitted().snapshots.map((snapshot) => snapshot.accountId),
        ).toEqual([SECOND_ID]);
    });

    it('shows the plausibility message beside a blocked entry and does not post it', async () => {
        typeInto(
            fieldIn(cardOf('Eval one'), snapshotIdOf(FIRST_ID, 'balanceCents')),
            '2400',
        );
        typeAskedAgain();
        expect(cardOf('Eval one').textContent).toContain(
            'Choose “Starts at $0”',
        );
        tick(cardOf('Eval two'), `unchanged-${SECOND_ID}`);
        await submit();
        expect(
            submitted().snapshots.map((snapshot) => snapshot.accountId),
        ).toEqual([SECOND_ID]);
    });

    it('posts an edited row with its size change versus last week and the accepted size', async () => {
        typeAskedAgain();
        expect(cardOf('Eval one').textContent).toContain(
            'compared with last week',
        );
        tick(cardOf('Eval one'), `accept-${FIRST_ID}`);
        await submit();
        const { decisions, snapshots } = submitted();
        expect(snapshots).toHaveLength(1);
        expect(snapshots[0]).toEqual({
            accountId: FIRST_ID,
            asOf: REVIEW_ON,
            balanceAtLastPayoutCents: null,
            balanceCents: 5_040_000,
            cumulativePayoutCents: null,
            cycleBestDayProfitCents: null,
            dashboardFloorCents: null,
            evalBestDayProfitCents: null,
            floorAtLastPayoutCents: null,
            highestEodBalanceCents: 5_060_000,
            highestIntradayBalanceCents: null,
            lastPayoutOn: null,
            lastTradedOn: null,
            payoutsTaken: null,
            qualifyingDaysSinceLastPayout: null,
            tradingDays: 5,
        });
        expect(decisions).toHaveLength(1);
        expect(decisions[0]).toMatchObject({
            accountId: FIRST_ID,
            stage: AccountStage.Eval,
        });
        expect(decisions[0]?.acceptedRiskCents).toBe(
            decisions[0]?.headlineRiskCents,
        );
        expect(
            (decisions[0]?.acceptedRungsCents as readonly number[]).length,
        ).toBeGreaterThan(0);
    });

    it('offers no accept tick on a row that is not going to be recorded, and offers one on an edited row', () => {
        expect(
            cardOf('Eval one').querySelector(`#accept-${FIRST_ID}`),
        ).toBeNull();
        typeAskedAgain();
        expect(
            cardOf('Eval one').querySelector(`#accept-${FIRST_ID}`),
        ).not.toBeNull();
    });

    it('sizes a row ticked as unchanged from the date of its snapshot: an old eval snapshot is stale and offers no size to accept', async () => {
        tick(cardOf('Eval one'), `unchanged-${FIRST_ID}`);
        expect(cardOf('Eval one').textContent).toContain(
            `Not known: the balance of ${formatDisplayDate(PREVIOUS_ON)} is too old.`,
        );
        expect(
            cardOf('Eval one').querySelector(`#accept-${FIRST_ID}`),
        ).toBeNull();
        await submit();
        expect(submitted().decisions).toEqual([]);
        expect(submitted().snapshots).toHaveLength(1);
    });

    it('says which rows are left out and how to include them, including a row that has no snapshot to record as unchanged', () => {
        harness.queries.set(
            'snapshot.latestForAll',
            answer([previousSnapshot(FIRST_ID)]),
        );
        act(() => {
            root.render(<GuardedReview />);
        });
        expect(container.textContent).toContain(
            '2 accounts have no new balance yet. They are left out until you update them.',
        );
        expect(
            cardOf('Eval two').querySelector(`#unchanged-${SECOND_ID}`),
        ).toBeNull();
        expect(
            cardOf('Eval one').querySelector(`#unchanged-${FIRST_ID}`),
        ).not.toBeNull();
    });

    it('names only the enter-a-snapshot remedy when no row has a snapshot to record as unchanged', () => {
        harness.queries.set('snapshot.latestForAll', answer([]));
        act(() => {
            root.render(<GuardedReview />);
        });
        expect(container.textContent).toContain(
            '2 accounts have no new balance yet. They are left out until you update them.',
        );
        expect(container.textContent).not.toContain('Save as unchanged');
    });

    it('keeps the save button off until one account is ready', () => {
        expect(buttonLabelled(container).disabled).toBe(true);
        expect(container.textContent).toContain('0 of 2 saved, none ready');
        tick(cardOf('Eval two'), `unchanged-${SECOND_ID}`);
        expect(buttonLabelled(container).disabled).toBe(false);
        expect(container.textContent).toContain('0 of 2 saved, 1 ready');
    });

    it('marks the fields that still hold the last values once one of them is changed', () => {
        const still = `Still from ${formatDisplayDate(PREVIOUS_ON)}.`;
        expect(cardOf('Eval one').textContent).not.toContain(still);
        typeInto(
            fieldIn(cardOf('Eval one'), snapshotIdOf(FIRST_ID, 'balanceCents')),
            '50450',
        );
        const noteOf = (field: string) =>
            cardOf('Eval one').querySelector(
                `#${snapshotIdOf(FIRST_ID, field)}-note`,
            )?.textContent;
        expect(noteOf('balanceCents')).toBeUndefined();
        expect(noteOf('highestEodBalanceCents')).toBe(
            `On ${formatDisplayDate(PREVIOUS_ON)} this was $50,600.`,
        );
        expect(noteOf('tradingDays')).toBe(
            `On ${formatDisplayDate(PREVIOUS_ON)} this was 3.`,
        );
        typeInto(
            fieldIn(cardOf('Eval one'), snapshotIdOf(FIRST_ID, 'tradingDays')),
            '3',
        );
        expect(noteOf('tradingDays')).toBe(still);
    });

    it('asks for the highest balance and the trading days again once a new balance is typed, and posts nothing without them', async () => {
        typeInto(
            fieldIn(cardOf('Eval one'), snapshotIdOf(FIRST_ID, 'balanceCents')),
            '50450',
        );
        const highest = () =>
            fieldIn(
                cardOf('Eval one'),
                snapshotIdOf(FIRST_ID, 'highestEodBalanceCents'),
            );
        expect(highest().value).toBe('');
        leave(highest());
        expect(highest().getAttribute('aria-invalid')).toBe('true');
        await submit();
        expect(harness.mutateAsyncOf('review.submit')).not.toHaveBeenCalled();
    });

    it('keeps an optional field in place while its amount is typed', () => {
        typeAskedAgain();
        const id = snapshotIdOf(FIRST_ID, 'dashboardFloorCents');
        const input = fieldIn(cardOf('Eval one'), id);
        act(() => {
            input.focus();
        });
        for (const text of ['4', '48', '48123.', '48123.5', '']) {
            typeInto(input, text);
            expect(fieldIn(cardOf('Eval one'), id)).toBe(input);
            expect(input.closest('.hidden')).toBeNull();
            expect(document.activeElement).toBe(input);
        }
    });

    it('drops an accept tick when the row stops being ready and does not bring it back at a different size', async () => {
        const headline = () =>
            /Risk per trade[^$]*\$[\d,]+/.exec(
                cardOf('Eval one').textContent,
            )?.[0];
        typeAskedAgain();
        tick(cardOf('Eval one'), `accept-${FIRST_ID}`);
        const before = headline();
        expect(before).toBeDefined();
        typeInto(
            fieldIn(cardOf('Eval one'), snapshotIdOf(FIRST_ID, 'balanceCents')),
            'abc',
        );
        expect(
            cardOf('Eval one').querySelector(`#accept-${FIRST_ID}`),
        ).toBeNull();
        typeInto(
            fieldIn(cardOf('Eval one'), snapshotIdOf(FIRST_ID, 'balanceCents')),
            '48900',
        );
        expect(headline()).toBeDefined();
        expect(headline()).not.toBe(before);
        expect(acceptStateOf(cardOf('Eval one'))).toBe('unchecked');
        await submit();
        expect(submitted().decisions).toEqual([]);
        expect(submitted().snapshots).toHaveLength(1);
    });

    it('keeps the accept tick when the row goes through an invalid entry and comes back at the same size', async () => {
        typeAskedAgain();
        tick(cardOf('Eval one'), `accept-${FIRST_ID}`);
        typeInto(
            fieldIn(cardOf('Eval one'), snapshotIdOf(FIRST_ID, 'balanceCents')),
            'abc',
        );
        typeInto(
            fieldIn(cardOf('Eval one'), snapshotIdOf(FIRST_ID, 'balanceCents')),
            '50400',
        );
        expect(acceptStateOf(cardOf('Eval one'))).toBe('checked');
        await submit();
        expect(submitted().decisions).toHaveLength(1);
    });

    it('keeps what was typed while the submission is being reloaded and clears it once the reload lands, with the recorded row then reading as already recorded', async () => {
        typeAskedAgain();
        const reload = Promise.withResolvers<boolean>();
        harness.invalidate.mockImplementationOnce(async () => {
            await reload.promise;
        });
        act(() => {
            buttonLabelled(container).click();
        });
        await flush();
        expect(
            fieldIn(cardOf('Eval one'), snapshotIdOf(FIRST_ID, 'tradingDays'))
                .value,
        ).toBe('5');
        expect(cardOf('Eval one').textContent).not.toContain(
            `Unchanged since ${formatDisplayDate(PREVIOUS_ON)}`,
        );
        harness.queries.set(
            'snapshot.latestForAll',
            answer([
                {
                    ...previousSnapshot(FIRST_ID),
                    asOf: REVIEW_ON,
                    tradingDays: 5,
                },
                previousSnapshot(SECOND_ID),
            ]),
        );
        await act(async () => {
            reload.resolve(true);
            await new Promise((resolve) => {
                setTimeout(resolve, 0);
            });
        });
        const first = cardOf('Eval one');
        expect(first.textContent).toContain(
            `Already saved for ${formatDisplayDate(REVIEW_ON)}`,
        );
        expect(first.querySelector(`#unchanged-${FIRST_ID}`)).toBeNull();
        expect(container.textContent).toContain(
            '1 account has no new balance yet. It is left out until you update it.',
        );
    });

    it('keeps the entries of a rejected submission', async () => {
        harness
            .mutateAsyncOf('review.submit')
            .mockRejectedValueOnce(new Error('rejected'));
        typeAskedAgain();
        await submit();
        expect(
            fieldIn(cardOf('Eval one'), snapshotIdOf(FIRST_ID, 'tradingDays'))
                .value,
        ).toBe('5');
    });

    it('labels the headline as documented for the default rulebook and states what the review does not check', () => {
        typeAskedAgain();
        const text = cardOf('Eval one').textContent;
        expect(text).toContain(
            'From your rulebook, which has the standard rules.',
        );
        expect(
            infoText(cardOf('Eval one'), 'How this is calculated'),
        ).toContain('Payouts after this balance are taken off.');
    });

    it('labels the headline as your custom rule once the rulebook differs from the hard rules', () => {
        harness.queries.set(
            'rulebook.get',
            answer({
                ...DEFAULT_RULEBOOK,
                live: {
                    ...DEFAULT_RULEBOOK.live,
                    cushionPercent: {
                        ...DEFAULT_RULEBOOK.live.cushionPercent,
                        postLock: fraction(0.2),
                    },
                },
            }),
        );
        act(() => {
            root.render(<GuardedReview />);
        });
        typeAskedAgain();
        const text = cardOf('Eval one').textContent;
        expect(text).toContain(
            'From your rulebook. Different from the standard rules:',
        );
    });

    it('asks for the fields of the stage the account had on the review date, as the server will check them', () => {
        harness.queries.set(
            'account.list',
            answer([
                accountRow(FIRST_ID, 'Eval one'),
                accountRow(THIRD_ID, 'Moved live', {
                    stage: AccountStage.Live,
                }),
            ]),
        );
        harness.queries.set(
            'snapshot.latestForAll',
            answer([
                previousSnapshot(FIRST_ID),
                {
                    ...previousSnapshot(THIRD_ID),
                    balanceCents: 5_050_000,
                    dashboardFloorCents: 4_900_000,
                    highestEodBalanceCents: null,
                    payoutsTaken: 0,
                    tradingDays: 4,
                },
            ]),
        );
        harness.queries.set(
            'review.stagesOn',
            answer([
                { accountId: FIRST_ID, stage: AccountStage.Eval },
                { accountId: THIRD_ID, stage: AccountStage.Funded },
            ]),
        );
        act(() => {
            root.render(<GuardedReview />);
        });
        expect(cardOf('Moved live').textContent).toContain(
            'Still needed: Highest balance at the end of a day',
        );
    });

    it('asks the server for the stages on the review date only once the rulebook that sets it has loaded', () => {
        harness.reset();
        seed();
        harness.queries.delete('rulebook.get');
        act(() => {
            root.render(<GuardedReview />);
        });
        expect(new Set(harness.inputs.get('review.stagesOn'))).toEqual(
            new Set([skipToken]),
        );
        harness.queries.set('rulebook.get', answer(DEFAULT_RULEBOOK));
        act(() => {
            root.render(<GuardedReview />);
        });
        expect(harness.inputs.get('review.stagesOn')?.slice(-2)).toEqual([
            { asOf: REVIEW_ON },
            skipToken,
        ]);
    });

    it('waits for the stages before showing any row, rather than guessing from the stage today', () => {
        harness.queries.delete('review.stagesOn');
        act(() => {
            root.render(<GuardedReview />);
        });
        expect(container.textContent).not.toContain('Eval one');
        expect(container.querySelector('.animate-pulse')).not.toBeNull();
    });

    it('asks before typed balances are left behind', () => {
        const balance = fieldIn(
            cardOf('Eval one'),
            snapshotIdOf(FIRST_ID, 'balanceCents'),
        );
        expect(isUnloadHeld()).toBe(false);
        typeInto(balance, '51234');
        expect(isUnloadHeld()).toBe(true);
    });

    it('waits for the stages while an account has none yet', () => {
        harness.queries.set(
            'review.stagesOn',
            answer([{ accountId: FIRST_ID, stage: AccountStage.Eval }]),
        );
        act(() => {
            root.render(<GuardedReview />);
        });
        expect(container.textContent).not.toContain('Eval one');
    });

    it('shows a load failure when the stages cannot be loaded', () => {
        harness.queries.set('review.stagesOn', {
            data: undefined,
            error: new Error('boom'),
            isError: true,
            isPending: false,
        });
        act(() => {
            root.render(<GuardedReview />);
        });
        expect(container.textContent).toContain('Could not load');
    });

    it('gives every field of every account card its own id, so a label focuses the input of its own account', () => {
        const ids = [...container.querySelectorAll('[id]')].map(
            (element) => element.id,
        );
        expect(new Set(ids).size).toBe(ids.length);
        for (const [label, accountId] of [
            ['Eval one', FIRST_ID],
            ['Eval two', SECOND_ID],
        ] as const) {
            const card = cardOf(label);
            const balanceLabel = [...card.querySelectorAll('label')].find(
                (candidate) => candidate.textContent.startsWith('Balance'),
            );
            expect(balanceLabel?.control).toBe(
                fieldIn(card, snapshotIdOf(accountId, 'balanceCents')),
            );
        }
    });

    describe('a row already recorded for the review date', () => {
        it('shows its values as text and is never posted again, so the batch cannot be rejected as a duplicate', async () => {
            recordFirstAccountOnReviewDate();
            const first = cardOf('Eval one');
            expect(first.querySelector('input')).toBeNull();
            expect(first.textContent).toContain('$50,400');
            expect(first.textContent).toContain(
                `Already saved for ${formatDisplayDate(REVIEW_ON)}`,
            );
            expect(first.querySelector(`#accept-${FIRST_ID}`)).toBeNull();
            tick(cardOf('Eval two'), `unchanged-${SECOND_ID}`);
            await submit();
            expect(
                submitted().snapshots.map((snapshot) => snapshot.accountId),
            ).toEqual([SECOND_ID]);
        });

        it('opens the saved balance in the balance window to correct it', () => {
            recordFirstAccountOnReviewDate();
            pressFocused(cardOf('Eval one'), 'Edit');
            const dialog = document.body.querySelector('[role="dialog"]');
            const balance = [
                ...(dialog?.querySelectorAll<HTMLInputElement>('input') ?? []),
            ].find((input) => input.id.endsWith('balanceCents'));
            expect(balance?.value).toBe('50,400');
        });

        it('leaves the rows that are not recorded yet editable', () => {
            recordFirstAccountOnReviewDate();
            expect(
                fieldIn(
                    cardOf('Eval two'),
                    snapshotIdOf(SECOND_ID, 'balanceCents'),
                ).readOnly,
            ).toBe(false);
        });
    });

    it('keeps the submit button disabled until the reload after a save ends, so a second click cannot post the same payload', async () => {
        typeAskedAgain();
        const reload = Promise.withResolvers<boolean>();
        harness.invalidate.mockImplementationOnce(async () => {
            await reload.promise;
        });
        act(() => {
            buttonLabelled(container).click();
        });
        await flush();
        expect(buttonLabelled(container).disabled).toBe(true);
        act(() => {
            buttonLabelled(container).click();
        });
        await flush();
        expect(harness.mutateAsyncOf('review.submit')).toHaveBeenCalledTimes(1);
        await act(async () => {
            reload.resolve(true);
            await new Promise((resolve) => {
                setTimeout(resolve, 0);
            });
        });
        tick(cardOf('Eval two'), `unchanged-${SECOND_ID}`);
        expect(buttonLabelled(container).disabled).toBe(false);
        expect(harness.mutateAsyncOf('review.submit')).toHaveBeenCalledTimes(1);
    });

    it('enables the submit button again after a rejected save and its reload', async () => {
        harness
            .mutateAsyncOf('review.submit')
            .mockRejectedValueOnce(new Error('rejected'));
        typeAskedAgain();
        await submit();
        expect(buttonLabelled(container).disabled).toBe(false);
    });

    it('enables the submit button again when the reload itself fails', async () => {
        harness.invalidate.mockImplementationOnce(() =>
            Promise.reject(new Error('reload failed')),
        );
        typeAskedAgain();
        await submit();
        tick(cardOf('Eval two'), `unchanged-${SECOND_ID}`);
        expect(buttonLabelled(container).disabled).toBe(false);
        expect(vi.mocked(toast.error)).toHaveBeenCalledWith('reload failed');
    });
});
