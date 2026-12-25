import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type * as UseAccountAdviceModule from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/useAccountAdvice';

import { advisorWorkerCacheKey } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/advisorWorkerMessages';
import { writeLastFigures } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/lastFigures';
import {
    AccountEventKind,
    AccountStage,
    AccountStatus,
    AccountTracking,
    DashboardBalanceConvention,
    PayoutStatus,
    usdCents,
} from '~/lib/prop-accounts';
import {
    findFirm,
    FirmId,
    type FirmId as FirmIdType,
    type PlanOptIns,
    serializePlanId,
    TopStepVariant,
} from '~/lib/prop-calculator';
import {
    DEFAULT_RULEBOOK,
    RungPlacement,
    type SizingAdvisor,
} from '~/lib/prop-calculator/advisor';

import { findPanel, panelOf } from './advicePanels';

const USER_ID = 'user-a';
const ACCOUNT_ID = 'account-a';
const TODAY = '2026-09-28';
const SETTLE_MS = 5000;

function topStepPlan() {
    const plan = findFirm(FirmId.TopStep)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.TopStep,
        variant: TopStepVariant.StandardStandard,
    });
    if (plan === undefined) throw new Error('no TopStep 50K plan');
    return plan;
}

const PLAN = topStepPlan();

interface AdviceInput {
    readonly advisor: SizingAdvisor;
    readonly firmId: FirmIdType;
    readonly optIns: PlanOptIns;
    readonly planSerial: string;
    readonly values: null | {
        readonly spec: {
            readonly enginePolicy: {
                readonly instrument?: string;
                readonly stopPoints?: number;
            };
        };
    };
}

interface FakeQuery {
    data: unknown;
    error: Error | null;
    isError: boolean;
    isPending: boolean;
}

const harness = vi.hoisted(() => {
    const queries = new Map<string, FakeQuery>();
    const pending: FakeQuery = {
        data: undefined,
        error: null,
        isError: false,
        isPending: true,
    };
    return {
        mutation: () => ({
            mutation: () => ({ isPending: false, mutate: vi.fn() }),
        }),
        queries,
        query: (name: string) => ({
            query: () => queries.get(name) ?? pending,
        }),
        scopedQuery: (name: string) => ({
            query: (input?: { accountId?: string }) =>
                queries.get(
                    input?.accountId === undefined ? `${name}.ledger` : name,
                ) ?? pending,
        }),
    };
});

const adviceBox = vi.hoisted(() => ({
    inputs: [] as unknown[],
    loading: false,
    values: 'idle',
}));

vi.mock(
    '~/components/PendingPage',
    () => import('../../../../stubs/pendingPage'),
);

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate',
    () => ({
        useTodayIsoDate: () => '2026-09-28',
    }),
);

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/accounts',
    useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                account: {
                    get: harness.query('account.get'),
                    list: harness.query('account.list'),
                },
                decision: {
                    create: harness.mutation(),
                    listForAccount: harness.query('decision.listForAccount'),
                    recordActual: harness.mutation(),
                },
                dpAdvice: {
                    listForAccount: harness.query('dpAdvice.listForAccount'),
                },
                event: {
                    list: harness.query('event.list'),
                    listForAccount: harness.query('event.listForAccount'),
                },
                payout: { list: harness.scopedQuery('payout.list') },
                rulebook: { get: harness.query('rulebook.get') },
                snapshot: {
                    listForAccount: harness.query('snapshot.listForAccount'),
                },
                violation: {
                    create: harness.mutation(),
                    list: harness.query('violation.list'),
                },
            },
            queryClient: () => ({
                propAccounts: {
                    decision: { invalidate: vi.fn() },
                    invalidate: vi.fn(),
                },
            }),
        },
    });
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/useAccountAdvice',
    async (importOriginal) => {
        const actual = await importOriginal<typeof UseAccountAdviceModule>();
        return {
            ...actual,
            useAccountAdvice: (
                input: null | {
                    advisor: { assemble: (results: []) => unknown };
                },
            ) => {
                if (input === null) return { phase: 'loading' };
                adviceBox.inputs.push(input);
                return {
                    advice: input.advisor.assemble([]),
                    failedOptima: [],
                    optima: { phase: adviceBox.loading ? 'loading' : 'ready' },
                    phase: 'ready',
                    values: { phase: adviceBox.values },
                };
            },
        };
    },
);

const { AdvicePanel } = await import('./AdvicePanel');
const { AdviceProvider, useAdvice } =
    await import('~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/AdviceProvider');
const { adviceRunOf } =
    await import('~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/AdviceOutlook');

function account(overrides: Record<string, unknown> = {}) {
    return {
        accountSize: 50_000,
        archivedAt: null,
        copyGroupId: null,
        createdAt: new Date('2025-11-01T12:00:00Z'),
        dashboardConvention: DashboardBalanceConvention.Nominal,
        externalAlias: null,
        externalFirmId: null,
        firmId: FirmId.TopStep,
        firstFundedTradeOn: '2025-12-01',
        fundedOn: '2025-12-01',
        id: ACCOUNT_ID,
        label: ACCOUNT_ID,
        liveStartBalanceCents: null,
        notes: null,
        optIns: {},
        personalRules: {},
        planLabel: null,
        planRulesFingerprint: null,
        planSerial: serializePlanId(PLAN.id),
        purchasedOn: '2025-11-01',
        readIssues: [],
        replacesAccountId: null,
        stage: AccountStage.Funded,
        status: AccountStatus.Active,
        tags: [],
        tracking: AccountTracking.Modeled,
        updatedAt: new Date('2025-11-01T12:00:00Z'),
        userId: USER_ID,
        ...overrides,
    };
}

function advisorsBuilt(): ReadonlySet<SizingAdvisor> {
    return new Set(
        (adviceBox.inputs as readonly AdviceInput[]).map(
            (input) => input.advisor,
        ),
    );
}

function answer(data: unknown): FakeQuery {
    return { data, error: null, isError: false, isPending: false };
}

function answerEverything(overrides: Record<string, unknown> = {}) {
    harness.queries.set('account.get', answer(account(overrides)));
    harness.queries.set('account.list', answer([account(overrides)]));
    harness.queries.set('snapshot.listForAccount', answer([snapshot()]));
    harness.queries.set(
        'event.list',
        answer([
            {
                accountId: ACCOUNT_ID,
                createdAt: new Date('2025-11-01T12:00:00Z'),
                id: 'event-1',
                kind: AccountEventKind.Purchased,
                occurredOn: '2025-11-01',
                userId: USER_ID,
            },
        ]),
    );
    harness.queries.set('event.listForAccount', answer([]));
    harness.queries.set('payout.list', answer([]));
    harness.queries.set('payout.list.ledger', answer([]));
    harness.queries.set('rulebook.get', answer(DEFAULT_RULEBOOK));
    harness.queries.set('decision.listForAccount', answer([]));
    harness.queries.set('violation.list', answer([]));
}

function cacheKeyOf(input: AdviceInput): string {
    return advisorWorkerCacheKey({
        firmId: input.firmId,
        optIns: input.optIns,
        planSerial: input.planSerial,
        requests: input.advisor.optimumRequests(),
    });
}

function keepFigures(slot: 'optima' | 'values', savedAt: string) {
    writeLastFigures(
        [USER_ID, ACCOUNT_ID, AccountStage.Funded, 'en', slot].join(':'),
        {
            figures:
                slot === 'optima'
                    ? []
                    : {
                          boundaryNote: null,
                          candidates: null,
                          swings: [],
                          tree: null,
                      },
            savedAt,
            seconds: 60,
        },
    );
}

function lastInput(): AdviceInput {
    const input = adviceBox.inputs.at(-1) as AdviceInput | undefined;
    if (input === undefined) throw new Error('the panel built no advisor');
    return input;
}

function leftText(amount: number): string {
    return `${new Intl.NumberFormat('en', { currency: 'USD', maximumFractionDigits: 0, style: 'currency' }).format(amount)} of your cushion is left`;
}

function placementsOf(input: AdviceInput): readonly RungPlacement[] {
    return input.advisor.dailyPlanCard()?.rungPlacements ?? [];
}

function RunProbe() {
    return <output>{JSON.stringify(adviceRunOf(useAdvice()))}</output>;
}

function settle() {
    act(() => {
        vi.advanceTimersByTime(SETTLE_MS);
    });
}

function snapshot(balanceCents = 5_600_000) {
    return {
        accountId: ACCOUNT_ID,
        asOf: TODAY,
        balanceAtLastPayoutCents: null,
        balanceCents: usdCents(balanceCents),
        createdAt: new Date(`${TODAY}T12:00:00Z`),
        cumulativePayoutCents: null,
        cycleBestDayProfitCents: null,
        dashboardFloorCents: null,
        evalBestDayProfitCents: null,
        floorAtLastPayoutCents: null,
        highestEodBalanceCents: usdCents(balanceCents),
        highestIntradayBalanceCents: usdCents(balanceCents),
        id: 'snap-1',
        lastPayoutOn: null,
        lastTradedOn: null,
        payoutsTaken: null,
        qualifyingDaysSinceLastPayout: 30,
        tradingDays: 40,
        updatedAt: new Date(`${TODAY}T12:00:00Z`),
        userId: USER_ID,
    };
}

describe('the advice panel passes the entered instrument and stop to the advisor (PT-36k, F-154)', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render() {
        act(() => {
            root.render(<AdvicePanel id={ACCOUNT_ID} />);
        });
    }

    function acceptButton() {
        return container
            .querySelectorAll('button')
            .values()
            .find((button) => button.textContent.startsWith('Accept'));
    }

    function runOnScreen(): unknown {
        act(() => {
            root.render(
                <AdviceProvider id={ACCOUNT_ID} userId={USER_ID}>
                    <RunProbe />
                </AdviceProvider>,
            );
        });
        return JSON.parse(container.querySelector('output')?.textContent ?? '');
    }

    function setField(selector: string, text: string) {
        const input = container.querySelector<HTMLInputElement>(selector);
        if (input === null) throw new Error(`no field ${selector}`);
        act(() => {
            Object.getOwnPropertyDescriptor(
                window.HTMLInputElement.prototype,
                'value',
            )?.set?.call(input, text);
            input.dispatchEvent(new Event('input', { bubbles: true }));
        });
    }

    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.queries.clear();
        adviceBox.inputs = [];
        adviceBox.loading = false;
        adviceBox.values = 'idle';
        localStorage.clear();
        answerEverything();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it('checks no rung for placement while no stop is entered', () => {
        render();

        const placements = placementsOf(lastInput());
        expect(placements.length).toBeGreaterThan(0);
        expect(new Set(placements)).toEqual(
            new Set([RungPlacement.NotChecked]),
        );
        expect(container.textContent).not.toContain(
            ': too small for one contract at this stop, which risks',
        );
    });

    it('builds the advisor with the entered stop, so the card carries the advisor flag and the one-contract risk', () => {
        render();

        setField('#daily-card-stop', '20');
        settle();

        const placements = placementsOf(lastInput());
        expect(new Set(placements)).toEqual(
            new Set([RungPlacement.BelowOneContract]),
        );
        const text = container.textContent;
        expect(text).toContain(
            'No whole NQ contract fits. One contract risks $400.',
        );
    });

    it('flags nothing when one contract at the entered stop fits inside the rung', () => {
        render();

        setField('#daily-card-stop', '5');
        settle();

        const placements = placementsOf(lastInput());
        expect(new Set(placements)).toEqual(new Set([RungPlacement.Placeable]));
        expect(container.textContent).not.toContain(
            ': too small for one contract at this stop, which risks',
        );
    });

    it('says once that no contract fits, also with a risk to check', () => {
        render();

        setField('#daily-card-stop', '20');
        setField('#risk-check-risk', '250');
        settle();

        const text = container.textContent;
        expect(text.split('One contract risks $400')).toHaveLength(2);
        expect(text).not.toContain('too small for one contract');
    });

    it('rebuilds the advisor only after the stop settles, once for the final stop', () => {
        render();
        const buildsBefore = advisorsBuilt().size;

        setField('#daily-card-stop', '2');
        act(() => {
            vi.advanceTimersByTime(100);
        });
        setField('#daily-card-stop', '20');
        act(() => {
            vi.advanceTimersByTime(100);
        });

        expect(advisorsBuilt().size).toBe(buildsBefore);

        settle();

        const placementsSeen = adviceBox.inputs.flatMap((input) =>
            placementsOf(input as AdviceInput),
        );
        expect(placementsSeen).not.toContain(RungPlacement.Placeable);
        expect(placementsOf(lastInput())).toContain(
            RungPlacement.BelowOneContract,
        );
    });

    it('keys the engine requests by the entered stop, so each stop is its own cached run', () => {
        render();
        const unplaced = cacheKeyOf(lastInput());

        setField('#daily-card-stop', '20');
        settle();
        const atTwenty = cacheKeyOf(lastInput());

        setField('#daily-card-stop', '5');
        settle();
        const atFive = cacheKeyOf(lastInput());

        setField('#daily-card-stop', '20');
        settle();
        const backAtTwenty = cacheKeyOf(lastInput());

        expect(atTwenty).not.toBe(unplaced);
        expect(atFive).not.toBe(atTwenty);
        expect(backAtTwenty).toBe(atTwenty);
    });

    it('places the value runs at the entered stop, so they match the sizing card', () => {
        render();
        expect(
            lastInput().values?.spec.enginePolicy.stopPoints,
        ).toBeUndefined();

        setField('#daily-card-stop', '20');
        settle();

        const policy = lastInput().values?.spec.enginePolicy;
        expect(policy?.stopPoints).toBe(20);
        expect(policy?.instrument).toBeDefined();
    });

    it('keeps the stop field, its value and its focus when the settled stop sends the engine job to loading', () => {
        render();
        setField('#daily-card-stop', '20');
        settle();
        const field =
            container.querySelector<HTMLInputElement>('#daily-card-stop');
        if (field === null) throw new Error('no stop field');
        act(() => {
            field.focus();
        });

        adviceBox.loading = true;
        setField('#daily-card-stop', '20.5');
        settle();

        const after =
            container.querySelector<HTMLInputElement>('#daily-card-stop');
        expect(after).toBe(field);
        expect(after?.value).toBe('20.5');
        expect(document.activeElement).toBe(field);
    });

    it('keeps the trades for today on screen while the simulations run for the new stop', () => {
        render();
        setField('#daily-card-stop', '20');
        settle();
        expect(findPanel(container, 'Your trades for today')).not.toBeNull();

        adviceBox.loading = true;
        setField('#daily-card-stop', '5');
        settle();

        expect(
            panelOf(container, 'Your trades for today').textContent,
        ).toContain('$250');
        expect(
            panelOf(container, 'Best choices in the simulation').getAttribute(
                'aria-busy',
            ),
        ).toBe('true');
        expect(
            container.querySelector('[data-slot="pending-page"]'),
        ).toBeNull();
    });

    it('leaves out what is left when the balance of today may already hold the losses of today', () => {
        render();
        setField('#risk-check-risk', '100');
        expect(container.textContent).toContain('of your cushion is left');

        setField('#risk-check-losses', '1');
        expect(container.textContent).toContain('Within your rules.');
        expect(container.textContent).not.toContain('If you lose this trade');
    });

    it('takes the trades lost today off the cushion before it says what is left', () => {
        harness.queries.set(
            'snapshot.listForAccount',
            answer([{ ...snapshot(), asOf: '2026-09-25' }]),
        );
        render();
        const [first] = lastInput().advisor.dailyPlanCard()?.rungs ?? [];
        const cushion = lastInput().advisor.dailyPlanCard()?.cushion ?? null;
        if (first === undefined || cushion === null) {
            throw new Error('the plan has no first trade or no cushion');
        }
        setField('#risk-check-risk', '100');
        expect(container.textContent).toContain(leftText(cushion - 100));

        setField('#risk-check-losses', '1');
        expect(container.textContent).toContain(
            leftText(cushion - first.risk - 100),
        );

        setField('#risk-check-risk', String(cushion - first.risk));
        expect(container.textContent).toContain('you lose the account');
    });

    it('gives no trades and no risk to accept while a payout after the balance asks for a new one', () => {
        harness.queries.set(
            'snapshot.listForAccount',
            answer([{ ...snapshot(), asOf: '2026-09-25' }]),
        );
        render();
        expect(container.querySelector('#risk-check-risk')).not.toBeNull();
        expect(acceptButton()).toBeDefined();

        act(() => {
            root.unmount();
        });
        root = createRoot(container);
        harness.queries.set(
            'payout.list',
            answer([
                {
                    accountId: ACCOUNT_ID,
                    approvedOn: '2026-09-28',
                    grossCents: usdCents(200_000),
                    id: 'payout-1',
                    netCents: null,
                    paidOn: null,
                    requestedOn: '2026-09-25',
                    status: PayoutStatus.Requested,
                    userId: USER_ID,
                },
            ]),
        );
        render();

        expect(container.querySelector('#risk-check-risk')).toBeNull();
        expect(acceptButton()).toBeUndefined();
        expect(
            panelOf(container, 'Your trades for today').textContent,
        ).toContain('once you enter today’s balance');
    });

    it.each([
        ['the day after', '2026-09-28', '2026-09-28T09:00:00Z'],
        ['later on the same day', '2026-09-25', '2026-09-25T18:00:00Z'],
    ])(
        'gives no trades from the balance of before a reset recorded %s',
        (_name, occurredOn, createdAt) => {
            harness.queries.set(
                'snapshot.listForAccount',
                answer([
                    {
                        ...snapshot(),
                        asOf: '2026-09-25',
                        createdAt: new Date('2026-09-25T12:00:00Z'),
                    },
                ]),
            );
            harness.queries.set(
                'event.listForAccount',
                answer([
                    {
                        accountId: ACCOUNT_ID,
                        createdAt: new Date(createdAt),
                        id: 'event-2',
                        kind: AccountEventKind.FundedReset,
                        occurredOn,
                        userId: USER_ID,
                    },
                ]),
            );
            render();

            expect(container.querySelector('#risk-check-risk')).toBeNull();
            expect(container.textContent).toContain(
                'Add a new balance to get advice',
            );
        },
    );

    it('uses a balance entered on the day of the reset, after the reset was recorded', () => {
        harness.queries.set(
            'event.listForAccount',
            answer([
                {
                    accountId: ACCOUNT_ID,
                    createdAt: new Date(`${TODAY}T09:00:00Z`),
                    id: 'event-2',
                    kind: AccountEventKind.FundedReset,
                    occurredOn: TODAY,
                    userId: USER_ID,
                },
            ]),
        );
        render();

        expect(container.querySelector('#risk-check-risk')).not.toBeNull();
    });

    describe('the notice while new figures are calculated', () => {
        const OLDER = '2026-09-26T10:00:00.000Z';
        const NEWER = '2026-09-27T10:00:00.000Z';

        it('names the oldest run whose figures are still shown', () => {
            keepFigures('optima', NEWER);
            keepFigures('values', OLDER);
            adviceBox.loading = true;
            adviceBox.values = 'loading';
            expect(runOnScreen()).toMatchObject({ last: { savedAt: OLDER } });
        });

        it('names no run for figures that are already new', () => {
            keepFigures('values', OLDER);
            adviceBox.loading = true;
            expect(runOnScreen()).toEqual({ last: null });
        });

        it('does not say that older figures are shown above a payout comparison that is still empty', () => {
            keepFigures('values', OLDER);
            adviceBox.values = 'loading';
            render();
            const payout = panelOf(container, 'Payout').textContent;
            expect(payout).toContain('Calculating');
            expect(payout).not.toContain('26 Sep 2026');
        });
    });

    it('shows the inline contracts status only once the typed stop is the settled stop', () => {
        render();

        setField('#daily-card-stop', '20');
        expect(container.textContent).not.toContain(
            'No whole NQ contract fits',
        );

        settle();
        expect(container.textContent).toContain('No whole NQ contract fits');
    });
});

describe('an evaluation account is told its placement is not checked (PT-36k review)', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.queries.clear();
        adviceBox.inputs = [];
        adviceBox.loading = false;
        adviceBox.values = 'idle';
        localStorage.clear();
        answerEverything({
            firstFundedTradeOn: null,
            fundedOn: null,
            stage: AccountStage.Eval,
        });
        harness.queries.set(
            'snapshot.listForAccount',
            answer([snapshot(5_020_000)]),
        );
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it('says so once a stop is entered, because the eval advisor never flags a rung', () => {
        act(() => {
            root.render(<AdvicePanel id={ACCOUNT_ID} />);
        });
        const field =
            container.querySelector<HTMLInputElement>('#daily-card-stop');
        if (field === null) throw new Error('no stop field');
        act(() => {
            Object.getOwnPropertyDescriptor(
                window.HTMLInputElement.prototype,
                'value',
            )?.set?.call(field, '20');
            field.dispatchEvent(new Event('input', { bubbles: true }));
        });
        settle();

        const placements = new Set(placementsOf(lastInput()));
        expect(placements).toEqual(new Set([RungPlacement.NotChecked]));
        expect(container.textContent).toContain(
            'For evals it is not checked whether a trade is large enough for one contract.',
        );
    });
});
