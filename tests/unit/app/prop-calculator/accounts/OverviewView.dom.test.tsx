import { act, type ReactNode, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ComputationCache } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/computationCache';
import { ComputationId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ComputationId';
import { ComputationCacheContext } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useDebouncedSimulation';
import {
    type AccountFromStateFigures,
    type DocumentedRunFigures,
    type OverviewOutcome,
    OverviewOutcomeKind,
    type OverviewRequest,
    overviewRequestKey,
    OverviewRequestKind,
    overviewRequestsKey,
    ValueChainStepOutcomeKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import { type AccountListAccount } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import {
    overviewSectionHref,
    OverviewSectionId,
    OverviewTab,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewSections';
import {
    OverviewView,
    PendingOverview,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/OverviewView';
import PropAccountsPage from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/page';
import { formatDisplayDate } from '~/lib/format';
import {
    AccountEventKind,
    AccountStage,
    AccountStatus,
    AccountTracking,
    BankrollTransferKind,
    DashboardBalanceConvention,
    FeeKind,
    type LedgerAccountRow,
    type LedgerEventRow,
    type LedgerFeeRow,
    type LedgerPayoutRow,
    PayoutStatus,
    usdCents,
} from '~/lib/prop-accounts';
import { ALL_FIRMS, serializePlanId } from '~/lib/prop-calculator';
import {
    DEFAULT_RULEBOOK,
    SizingStage,
    StartBasis,
} from '~/lib/prop-calculator/advisor';
import {
    MilestoneKind,
    ValueResultKind,
} from '~/lib/prop-calculator/advisor/value';
import {
    PropLimitRejection,
    PropRecord,
    type PropRejection,
    PropStoredRecordRejection,
} from '~/lib/schemas/propAccountOutputs';
import { routes } from '~/lib/site/routes';

import { resolveServerTree } from '../../resolveServerTree';
import { infoText } from '../infoPopover';
import { statStripLabels, statStripValue } from '../statStripValue';
import { openOverviewTab, overviewNavigation } from './overviewTabs';

interface FakeQuery {
    data: unknown;
    error: Error | null;
    isError: boolean;
    isPending: boolean;
}

type OverviewAccount = AccountListAccount & LedgerAccountRow;

const TODAY = '2026-09-26';
const USER_ID = 'user-a';

const harness = vi.hoisted(() => {
    const queries = new Map<string, FakeQuery>();
    const queryCalls: string[] = [];
    const mutate = vi.fn();
    const invalidate = vi.fn(() => Promise.resolve());
    const pending: FakeQuery = {
        data: undefined,
        error: null,
        isError: false,
        isPending: true,
    };
    return {
        invalidate,
        mutate,
        mutation: () => ({
            mutation: () => ({ isPending: false, mutate }),
        }),
        queries,
        query: (name: string) => ({
            query: () => {
                queryCalls.push(name);
                return queries.get(name) ?? pending;
            },
        }),
        queryCalls,
    };
});

vi.mock(
    '~/components/PendingPage',
    () => import('../../../../stubs/pendingPage'),
);

vi.mock('next/cache', async (importOriginal) => {
    const stubs = await import('../../nextRequestStubs');
    return stubs.nextCacheWithoutCacheComponents(importOriginal);
});
vi.mock('next/server', async (importOriginal) => {
    const stubs = await import('../../nextRequestStubs');
    return stubs.nextServerWithoutConnection(importOriginal);
});
vi.mock('next/navigation', async () => {
    const { overviewNavigation: navigation, useFakeSearchParams } =
        await import('./overviewTabs');
    return {
        redirect: (href: string) => {
            throw new Error(`unexpected redirect to ${href}`);
        },
        usePathname: () => '/profile/prop-calculator/accounts',
        useRouter: () => ({
            replace: (href: string) => {
                navigation.replace(href);
            },
        }),
        useSearchParams: () => useFakeSearchParams(navigation),
    };
});

vi.mock('~/lib/auth/server', () => ({
    getServerSession: () => Promise.resolve({ user: { id: 'user-a' } }),
}));

vi.mock('~/trpc/server', () => {
    const recorder = (): unknown =>
        new Proxy(vi.fn(), { get: () => recorder() });
    return {
        HydrateClient: ({ children }: { children: ReactNode }) => children,
        prefetch: () => Promise.resolve(),
        trpc: recorder(),
    };
});

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                account: {
                    archive: harness.mutation(),
                    get: harness.query('account.get'),
                    list: harness.query('account.list'),
                    remove: harness.mutation(),
                    unarchive: harness.mutation(),
                },
                bankroll: { list: harness.query('bankroll.list') },
                copyGroup: { list: harness.query('copyGroup.list') },
                decision: { list: harness.query('decision.list') },
                edge: { summary: harness.query('edge.summary') },
                event: { list: harness.query('event.list') },
                externalFirm: { list: harness.query('externalFirm.list') },
                fee: { list: harness.query('fee.list') },
                firmEngagement: {
                    list: harness.query('firmEngagement.list'),
                },
                firmStatement: {
                    list: harness.query('firmStatement.list'),
                },
                payout: { list: harness.query('payout.list') },
                round: { list: harness.query('round.list') },
                rulebook: { get: harness.query('rulebook.get') },
                snapshot: {
                    latestForAll: harness.query('snapshot.latestForAll'),
                    latestTwoForAll: harness.query('snapshot.latestTwoForAll'),
                },
                violation: { list: harness.query('violation.list') },
            },
            queryClient: () => ({
                propAccounts: {
                    account: {
                        get: { cancel: harness.invalidate },
                        invalidate: harness.invalidate,
                    },
                    invalidate: harness.invalidate,
                },
            }),
        },
    });
});

const { firm, plan } = firstEvalPlan();

const TAB_ORDER = [
    OverviewTab.Today,
    OverviewTab.Money,
    OverviewTab.Payouts,
    OverviewTab.Costs,
    OverviewTab.Timeline,
] as const;

const TAB_HEADINGS: Readonly<Record<OverviewTab, readonly string[]>> = {
    [OverviewTab.Costs]: [
        'Costs',
        'Your attempt economics',
        'Replacement',
        'Monthly statement',
        'Stage funnel',
        'Attempt throughput',
        'Repeatability',
    ],
    [OverviewTab.Money]: [
        'Bankroll',
        'Exposure',
        'Expected net',
        'Where EV comes from',
        'Fresh-start projection',
        'Firms',
        'Firm returns',
        'Profit concentration',
        'Diversification',
        'Tilt vs variance',
        'Live proximity',
    ],
    [OverviewTab.Payouts]: [
        "Next payout and value from today's state",
        'Plan cap usage',
        'Pooled caps',
        'Payout sizes',
        'Payouts per funded account',
        'Payout timing',
    ],
    [OverviewTab.Timeline]: ['Realized outcomes', 'Timeline', 'Data notes'],
    [OverviewTab.Today]: [
        'Setup checklist',
        'Key figures',
        'Alerts',
        'Accounts',
        'Cushion board',
        'Payout readiness',
        'Rule violations',
    ],
};

const LEDGER_FREE_HEADINGS = ['Alerts', 'Accounts', 'Rule violations'];

const OTHER_TABS = TAB_ORDER.filter((tab) => tab !== OverviewTab.Today);

function answer(data: unknown): FakeQuery {
    return { data, error: null, isError: false, isPending: false };
}

function answerEverything(accounts: readonly OverviewAccount[]) {
    const events: LedgerEventRow[] = accounts.map((row) => ({
        accountId: row.id,
        createdAt: new Date(`${row.purchasedOn}T12:00:00Z`),
        id: `event-${row.id}`,
        kind: AccountEventKind.Purchased,
        occurredOn: row.purchasedOn,
        userId: USER_ID,
    }));
    const fees: LedgerFeeRow[] = accounts.map((row) => ({
        accountId: row.id,
        amountCents: usdCents(15_000),
        id: `fee-${row.id}`,
        kind: FeeKind.EvalPurchase,
        paidOn: row.purchasedOn,
        userId: USER_ID,
    }));
    harness.queries.set('account.list', answer(accounts));
    harness.queries.set('bankroll.list', answer([]));
    harness.queries.set('copyGroup.list', answer([]));
    harness.queries.set('decision.list', answer([]));
    harness.queries.set('edge.summary', answer({ summary: { sampleSize: 0 } }));
    harness.queries.set('event.list', answer(events));
    harness.queries.set('fee.list', answer(fees));
    harness.queries.set('firmEngagement.list', answer([]));
    harness.queries.set('firmStatement.list', answer([]));
    harness.queries.set('payout.list', answer([]));
    harness.queries.set('round.list', answer([]));
    harness.queries.set('rulebook.get', answer(DEFAULT_RULEBOOK));
    harness.queries.set('snapshot.latestForAll', answer([]));
    harness.queries.set('snapshot.latestTwoForAll', answer([]));
    harness.queries.set('violation.list', answer([]));
}

function answerWithSnapshot(alpha: OverviewAccount) {
    answerEverything([alpha]);
    const balanceCents = usdCents(
        Math.round((plan.id.accountSize + 1000) * 100),
    );
    const snapshots = answer([
        {
            accountId: alpha.id,
            asOf: TODAY,
            balanceAtLastPayoutCents: null,
            balanceCents,
            createdAt: new Date(`${TODAY}T00:00:00Z`),
            cumulativePayoutCents: null,
            cycleBestDayProfitCents: null,
            dashboardFloorCents: null,
            evalBestDayProfitCents: null,
            floorAtLastPayoutCents: null,
            highestEodBalanceCents: balanceCents,
            highestIntradayBalanceCents: balanceCents,
            id: `snapshot-${alpha.id}`,
            lastPayoutOn: null,
            lastTradedOn: null,
            payoutsTaken: null,
            qualifyingDaysSinceLastPayout: null,
            tradingDays: 5,
            userId: USER_ID,
        },
    ]);
    harness.queries.set('snapshot.latestForAll', snapshots);
    harness.queries.set('snapshot.latestTwoForAll', snapshots);
}

function documentedFigures(): DocumentedRunFigures {
    return {
        anyPayoutGivenFundedProbability: {
            standardError: 0.01,
            value: 0.4,
        },
        attemptPassProbability: { standardError: 0.02, value: 0.3 },
        costPerAttempt: { standardError: 1, value: 120 },
        costPerFundedAccount: 777,
        daysToPass: null,
        expectedMonthlyNet: { standardError: 11, value: 1234 },
        expectedMonthlyRealizedNet: { standardError: 9, value: 1111 },
        expectedNetPerAttempt: { standardError: 5, value: 55 },
        expectedPayoutPerFundedAccount: {
            standardError: 20,
            value: 900,
        },
        fundedBustProbability: { standardError: 0.02, value: 0.2 },
        fundedHorizonDays: 252,
        fundedPayoutCountDistribution: [
            0.6, 0.2, 0.1, 0.05, 0.03, 0.02, 0, 0, 0, 0, 0,
        ],
        fundedSurvivalProbability: { standardError: 0.03, value: 0.55 },
        minRetainedCushion: 2750,
        payoutRequestSize: 1250,
        payoutsPerFundedAccount: { standardError: 0.1, value: 1.5 },
        trials: 1234,
    };
}

function eligibleNowFigures(): AccountFromStateFigures {
    const value = {
        creditFree: { standardError: 70, value: 1800 },
        creditInclusive: { standardError: 70, value: 1950 },
        kind: ValueResultKind.Value as const,
        seed: 42,
        trials: 2000,
    };
    return {
        milestone: {
            debited: 1000,
            kind: MilestoneKind.Funded,
            received: 400,
            unmetGates: [],
            value: { kind: ValueChainStepOutcomeKind.Value, value },
        },
        nextPayout: {
            accountLostBeforeFirstPayoutProbability: 0,
            accountLostBeforeFirstPayoutStandardError: 0,
            alreadyEligible: true,
            expectedCalendarDaysToFirstPayout: { standardError: 0, value: 0 },
            expectedResetFeeBeforeFirstPayout: { standardError: 0, value: 0 },
            expectedSessionDaysToFirstPayout: { standardError: 0, value: 0 },
            firstPayoutCausedBreachProbability: 0,
            firstPayoutCausedBreachStandardError: 0,
            payingTrials: 2000,
            trials: 2000,
        },
        stage: SizingStage.Funded,
        startBasis: StartBasis.FromState,
        trials: 2000,
        valueNow: value,
    };
}

function enterBalancesHref(section: HTMLElement | undefined): null | string {
    return (
        [...(section?.querySelectorAll('a') ?? [])]
            .find((anchor) => anchor.textContent === 'Enter balances')
            ?.getAttribute('href') ?? null
    );
}

function evalSnapshotRow(
    accountId: string,
    asOf: string,
    balanceCents: ReturnType<typeof usdCents>,
    tradingDays: number,
) {
    return {
        accountId,
        asOf,
        balanceAtLastPayoutCents: null,
        balanceCents,
        createdAt: new Date(`${asOf}T00:00:00Z`),
        cumulativePayoutCents: null,
        cycleBestDayProfitCents: null,
        dashboardFloorCents: null,
        evalBestDayProfitCents: null,
        floorAtLastPayoutCents: null,
        highestEodBalanceCents: usdCents(
            Math.round((plan.id.accountSize + 600) * 100),
        ),
        highestIntradayBalanceCents: usdCents(
            Math.round((plan.id.accountSize + 600) * 100),
        ),
        id: `snapshot-${asOf}-${accountId}`,
        lastPayoutOn: null,
        lastTradedOn: null,
        payoutsTaken: null,
        qualifyingDaysSinceLastPayout: null,
        tradingDays,
        userId: USER_ID,
    };
}

function expectedHeadingsByTab(): [OverviewTab, readonly string[]][] {
    return TAB_ORDER.map((tab) => [tab, TAB_HEADINGS[tab]]);
}

function failure(message: string, propRejection?: PropRejection): FakeQuery {
    return {
        data: undefined,
        error:
            propRejection === undefined
                ? new Error(message)
                : Object.assign(new Error(message), {
                      data: { propRejection },
                  }),
        isError: true,
        isPending: false,
    };
}

function firstEvalPlan() {
    for (const candidate of ALL_FIRMS) {
        const found = candidate.plans.find((entry) => !entry.isInstantFunded);
        if (found !== undefined) return { firm: candidate, plan: found };
    }
    throw new Error('no eval plan');
}

function heldFundedAccount(): OverviewAccount {
    return overviewAccount('alpha', {
        fundedOn: '2026-09-05',
        purchasedOn: '2026-06-01',
        stage: AccountStage.Funded,
    });
}

function overviewAccount(
    id: string,
    overrides: Partial<OverviewAccount> = {},
): OverviewAccount {
    return {
        accountSize: plan.id.accountSize,
        archivedAt: null,
        copyGroupId: null,
        dashboardConvention: DashboardBalanceConvention.Nominal,
        externalFirmId: null,
        firmId: firm.id,
        firstFundedTradeOn: null,
        fundedOn: null,
        id,
        label: id,
        liveStartBalanceCents: null,
        notes: null,
        optIns: {},
        planLabel: null,
        planSerial: serializePlanId(plan.id),
        purchasedOn: '2026-09-01',
        readIssues: [],
        replacesAccountId: null,
        stage: AccountStage.Eval,
        status: AccountStatus.Active,
        tags: [],
        tracking: AccountTracking.Modeled,
        userId: USER_ID,
        ...overrides,
    };
}

function purchasedEventOf(row: OverviewAccount): LedgerEventRow {
    return {
        accountId: row.id,
        createdAt: new Date(`${row.purchasedOn}T12:00:00Z`),
        id: `event-${row.id}`,
        kind: AccountEventKind.Purchased,
        occurredOn: row.purchasedOn,
        userId: USER_ID,
    };
}

function rejection(overrides: Partial<PropRejection>): PropRejection {
    return {
        lifecycleRejection: null,
        limit: null,
        quota: null,
        reason: PropStoredRecordRejection.InvalidStoredRecord,
        record: PropRecord.Account,
        recordId: null,
        ...overrides,
    };
}

function renderWithCache(root: Root, cache: ComputationCache) {
    act(() => {
        root.render(
            <ComputationCacheContext.Provider value={cache}>
                <OverviewView userId={USER_ID} />
            </ComputationCacheContext.Provider>,
        );
    });
}

async function settle() {
    await act(async () => {
        await new Promise((resolve) => {
            setTimeout(resolve, 20);
        });
    });
}

function sortedText(values: readonly string[]): string {
    return values
        .toSorted((left, right) => left.localeCompare(right))
        .join('+');
}

describe('OverviewView', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render() {
        act(() => {
            root.render(<OverviewView userId={USER_ID} />);
        });
    }

    async function renderPage() {
        const page = await resolveServerTree(PropAccountsPage());
        act(() => {
            root.render(page);
        });
    }

    function labelledSections(): HTMLElement[] {
        return [
            ...container.querySelectorAll<HTMLElement>(
                'section[aria-labelledby]',
            ),
        ];
    }

    function headingOf(section: HTMLElement): HTMLElement | null {
        const id = section.getAttribute('aria-labelledby') ?? '';
        return (
            container
                .querySelector(`#${CSS.escape(id)}`)
                ?.closest<HTMLElement>('h2') ?? null
        );
    }

    function sectionNamed(title: string): HTMLElement | undefined {
        return labelledSections().find(
            (section) => headingOf(section)?.textContent === title,
        );
    }

    function sectionTitles(): (string | undefined)[] {
        return labelledSections().map(
            (section) => headingOf(section)?.textContent,
        );
    }

    function loadedSectionTitles(): (string | undefined)[] {
        return labelledSections()
            .filter(
                (section) =>
                    section.closest('[data-slot="pending-page"]') === null,
            )
            .map((section) => headingOf(section)?.textContent);
    }

    function headingsByTab(): [OverviewTab, (string | undefined)[]][] {
        return TAB_ORDER.map((tab) => {
            openOverviewTab(container, tab);
            return [tab, sectionTitles()];
        });
    }

    function openTabPanel(): HTMLElement | null {
        return container.querySelector<HTMLElement>(
            '[role="tabpanel"][data-state="active"]',
        );
    }

    function tabLabels(): string[] {
        return [...container.querySelectorAll<HTMLElement>('[role="tab"]')].map(
            (tab) => tab.textContent,
        );
    }

    function selectedTabLabel(): string | undefined {
        return (
            container.querySelector<HTMLElement>(
                '[role="tab"][aria-selected="true"]',
            )?.textContent ?? undefined
        );
    }

    beforeEach(() => {
        vi.useFakeTimers({
            now: new Date(`${TODAY}T12:00:00Z`),
            toFake: ['Date'],
        });
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.queries.clear();
        harness.mutate.mockClear();
        overviewNavigation.reset();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('renders one h1 and an h2 per card on every tab, each section labelled by its heading, with the accounts table as the accounts section', async () => {
        answerEverything([
            overviewAccount('alpha'),
            overviewAccount('unknown', { planSerial: 'no-such-plan' }),
        ]);
        await renderPage();
        const texts: string[] = [];
        for (const tab of TAB_ORDER) {
            openOverviewTab(container, tab);
            expect(container.querySelectorAll('h1')).toHaveLength(1);
            expect(container.querySelector('h1')?.textContent).toBe(
                'Prop accounts',
            );
            const sections = labelledSections();
            const headings = sections.map((section) => headingOf(section));
            expect(headings.every((heading) => heading?.tagName === 'H2')).toBe(
                true,
            );
            expect(container.querySelectorAll('h2')).toHaveLength(
                sections.length,
            );
            expect(headings.map((heading) => heading?.textContent)).toEqual(
                TAB_HEADINGS[tab],
            );
            texts.push(container.textContent);
        }
        openOverviewTab(container, OverviewTab.Today);
        expect(sectionNamed('Accounts')?.getAttribute('aria-labelledby')).toBe(
            'prop-accounts-list-heading',
        );
        expect(texts.join('\n')).toContain(
            'Account events are loaded for the last 3 years only',
        );
        expect(texts.join('\n')).toContain('Unresolvable plan');
    });

    it('opens on today, gives every other tab its own address and drops the address again for today', () => {
        answerEverything([overviewAccount('alpha')]);
        render();
        expect(tabLabels()).toEqual([
            'Today',
            'Money',
            'Payouts',
            'Costs',
            'Timeline',
        ]);
        expect(selectedTabLabel()).toBe('Today');
        expect(sectionTitles()).toEqual(TAB_HEADINGS[OverviewTab.Today]);
        openOverviewTab(container, OverviewTab.Payouts);
        expect(new Set(overviewNavigation.replacedHrefs)).toEqual(
            new Set(['?tab=payouts']),
        );
        expect(selectedTabLabel()).toBe('Payouts');
        expect(sectionTitles()).toEqual(TAB_HEADINGS[OverviewTab.Payouts]);
        openOverviewTab(container, OverviewTab.Today);
        expect(overviewNavigation.replacedHrefs.at(-1)).toBe('?');
        expect(new Set(overviewNavigation.replacedHrefs)).toEqual(
            new Set(['?', '?tab=payouts']),
        );
        expect(selectedTabLabel()).toBe('Today');
        expect(sectionTitles()).toEqual(TAB_HEADINGS[OverviewTab.Today]);
    });

    it('opens the tab named in the address', () => {
        answerEverything([overviewAccount('alpha')]);
        overviewNavigation.reset('tab=costs');
        render();
        expect(selectedTabLabel()).toBe('Costs');
        expect(sectionTitles()).toEqual(TAB_HEADINGS[OverviewTab.Costs]);
    });

    it('links the expected net step of the setup checklist to the money tab at the expected net section', () => {
        answerEverything([overviewAccount('alpha')]);
        render();
        const href = [
            ...(sectionNamed('Setup checklist')?.querySelectorAll('a') ?? []),
        ]
            .find((anchor) => anchor.textContent === 'See expected net')
            ?.getAttribute('href');
        expect(href).toBe(
            `${routes.propCalculator.accounts.index}?tab=money#prop-overview-expected-net`,
        );
        expect(href).toBe(overviewSectionHref(OverviewSectionId.ExpectedNet));
        act(() => {
            overviewNavigation.replace(href ?? '');
        });
        expect(selectedTabLabel()).toBe('Money');
        const target = container.querySelector<HTMLElement>(
            '#prop-overview-expected-net',
        );
        expect(
            target === null ? undefined : headingOf(target)?.textContent,
        ).toBe('Expected net');
    });

    it('mounts the payout timing card last on the payouts tab, after the payouts per funded account card, as a named focusable region with its rows', () => {
        const alpha = overviewAccount('alpha', {
            fundedOn: '2026-08-01',
            purchasedOn: '2026-06-01',
            stage: AccountStage.Funded,
        });
        answerEverything([alpha]);
        harness.queries.set(
            'payout.list',
            answer([
                {
                    accountId: alpha.id,
                    approvedOn: null,
                    grossCents: usdCents(30_000),
                    id: 'payout-alpha',
                    netCents: usdCents(30_000),
                    paidOn: '2026-08-21',
                    requestedOn: '2026-08-20',
                    status: PayoutStatus.Paid,
                    userId: USER_ID,
                } satisfies LedgerPayoutRow,
            ]),
        );
        render();
        openOverviewTab(container, OverviewTab.Payouts);
        const titles = sectionTitles();
        expect(titles.at(-1)).toBe('Payout timing');
        expect(titles.indexOf('Payout timing')).toBe(
            titles.indexOf('Payouts per funded account') + 1,
        );
        const region = sectionNamed(
            'Payout timing',
        )?.querySelector<HTMLElement>(
            '[role="region"][aria-label="Payout timing per plan"]',
        );
        expect(region?.getAttribute('tabindex')).toBe('0');
        expect(region?.textContent).toContain('20.0 days');
    });

    it('reads the firm statements and the rounds for the alerts', () => {
        answerEverything([overviewAccount('alpha')]);
        render();
        expect(harness.queryCalls).toContain('firmStatement.list');
        expect(harness.queryCalls).toContain('round.list');
    });

    it('keeps the alerts section loading while the firm statements load, not empty', () => {
        answerEverything([overviewAccount('alpha')]);
        harness.queries.delete('firmStatement.list');
        render();
        const alerts = sectionNamed('Alerts');
        expect(alerts?.closest('[data-slot="pending-page"]')).not.toBeNull();
        expect(alerts?.querySelector('[data-slot="empty"]')).toBeNull();
        expect(alerts?.textContent).not.toContain('No alerts');
    });

    it('says which source failed when the rounds cannot load, in the alerts section', () => {
        answerEverything([overviewAccount('alpha')]);
        harness.queries.set('round.list', failure('Failed to fetch'));
        render();
        expect(container.textContent).toContain(
            'Your rounds could not be loaded',
        );
        expect(sectionNamed('Alerts')?.textContent).toContain(
            'Alerts could not be checked because your rounds could not be loaded.',
        );
    });

    it('shows the payout multiple KPI beside ROI and the firm returns and repeatability cards', () => {
        const alpha = overviewAccount('alpha', {
            fundedOn: '2026-09-05',
            purchasedOn: '2026-06-01',
            stage: AccountStage.Funded,
        });
        answerEverything([alpha]);
        const paidPayout: LedgerPayoutRow = {
            accountId: alpha.id,
            approvedOn: null,
            grossCents: usdCents(30_000),
            id: 'payout-alpha',
            netCents: usdCents(30_000),
            paidOn: '2026-09-10',
            requestedOn: '2026-09-05',
            status: PayoutStatus.Paid,
            userId: USER_ID,
        };
        harness.queries.set('payout.list', answer([paidPayout]));
        render();
        expect(container.textContent).toContain('Payout multiple');
        expect(container.textContent).toContain('2.00x');
        openOverviewTab(container, OverviewTab.Money);
        const firmSection = labelledSections().find(
            (section) => headingOf(section)?.textContent === 'Firm returns',
        );
        expect(firmSection?.textContent).toContain(firm.displayName);
        openOverviewTab(container, OverviewTab.Costs);
        const repeatabilitySection = labelledSections().find(
            (section) => headingOf(section)?.textContent === 'Repeatability',
        );
        expect(repeatabilitySection?.textContent).not.toBe('');
    });

    it.each([
        {
            name: 'one open evaluation',
            payoutDates: [],
            stage: AccountStage.Eval,
        },
        {
            name: 'a funded account without a payout',
            payoutDates: [],
            stage: AccountStage.Funded,
        },
        {
            name: 'a funded account paid once',
            payoutDates: ['2026-07-10'],
            stage: AccountStage.Funded,
        },
    ])(
        'gives every dash its reason on every tab for $name',
        ({ payoutDates, stage }) => {
            const alpha = overviewAccount('alpha', {
                fundedOn: stage === AccountStage.Funded ? '2026-06-20' : null,
                purchasedOn: '2026-06-01',
                stage,
            });
            answerEverything([alpha]);
            harness.queries.set(
                'payout.list',
                answer(
                    payoutDates.map(
                        (paidOn) =>
                            ({
                                accountId: alpha.id,
                                approvedOn: null,
                                grossCents: usdCents(20_000),
                                id: `payout-${paidOn}`,
                                netCents: usdCents(20_000),
                                paidOn,
                                requestedOn: paidOn,
                                status: PayoutStatus.Paid,
                                userId: USER_ID,
                            }) satisfies LedgerPayoutRow,
                    ),
                ),
            );
            render();
            let dashes = 0;
            for (const tab of Object.values(OverviewTab)) {
                openOverviewTab(container, tab);
                const missing = [
                    ...container.querySelectorAll(
                        ':scope [role="tabpanel"] .sr-only',
                    ),
                ].filter((node) => node.textContent === 'Not available');
                dashes += missing.length;
                expect(
                    missing
                        .filter(
                            (node) =>
                                node.parentElement?.querySelector(
                                    ':scope button',
                                ) === null,
                        )
                        .map((node) => node.closest('tr')?.textContent),
                ).toEqual([]);
            }
            expect(dashes).toBeGreaterThan(0);
        },
    );

    it('shows injected capital once, the reinvested payouts and the grown-from sentence on the bankroll card (F-V3)', () => {
        const alpha = overviewAccount('alpha', {
            fundedOn: '2026-09-05',
            purchasedOn: '2026-06-01',
            stage: AccountStage.Funded,
        });
        answerEverything([alpha]);
        harness.queries.set(
            'bankroll.list',
            answer([
                {
                    amountCents: usdCents(10_000),
                    id: 'deposit-1',
                    kind: BankrollTransferKind.Deposit,
                    occurredOn: '2026-05-01',
                    userId: USER_ID,
                },
            ]),
        );
        harness.queries.set(
            'payout.list',
            answer([
                {
                    accountId: alpha.id,
                    approvedOn: null,
                    grossCents: usdCents(20_000),
                    id: 'payout-alpha',
                    netCents: usdCents(20_000),
                    paidOn: '2026-09-10',
                    requestedOn: '2026-09-05',
                    status: PayoutStatus.Paid,
                    userId: USER_ID,
                } satisfies LedgerPayoutRow,
            ]),
        );
        render();
        openOverviewTab(container, OverviewTab.Money);
        const bankroll = sectionNamed('Bankroll');
        const labels = [...(bankroll?.querySelectorAll('dt') ?? [])].map(
            (node) => node.textContent,
        );
        expect(labels).toEqual([
            'Available bankroll',
            'Injected capital',
            'Reinvested payouts',
            'Withdrawals',
        ]);
        expect(bankroll?.textContent).toContain(
            '1 ended attempt (copied accounts count once) is too few to tell',
        );
        expect(
            labels.filter((label) => label === 'Injected capital'),
        ).toHaveLength(1);
        expect(bankroll?.textContent).toContain('Grown from $100 injected.');
        const reinvested = [...(bankroll?.querySelectorAll('dt') ?? [])].find(
            (node) => node.textContent === 'Reinvested payouts',
        );
        expect(reinvested?.nextElementSibling?.textContent).toBe('$50');
    });

    it('labels the per-slot repeatability group as measured accounts only and prints the shares with their interval (F-V4, F-V10)', () => {
        const alpha = overviewAccount('alpha', {
            fundedOn: '2026-08-05',
            purchasedOn: '2026-06-01',
            stage: AccountStage.Funded,
        });
        answerEverything([alpha]);
        harness.queries.set(
            'payout.list',
            answer([
                {
                    accountId: alpha.id,
                    approvedOn: null,
                    grossCents: usdCents(30_000),
                    id: 'payout-alpha',
                    netCents: usdCents(30_000),
                    paidOn: '2026-08-10',
                    requestedOn: '2026-08-05',
                    status: PayoutStatus.Paid,
                    userId: USER_ID,
                } satisfies LedgerPayoutRow,
            ]),
        );
        render();
        openOverviewTab(container, OverviewTab.Costs);
        const repeatability = sectionNamed('Repeatability');
        expect(repeatability?.textContent).toContain(
            'Per funded slot per month (measured accounts only)',
        );
        expect(repeatability?.textContent).toMatch(
            /95% CI .* to .*, n = \d|n = \d, too few for a rate/,
        );
        expect(repeatability?.textContent).not.toContain('NaN');
    });

    it('toggles the statement between cash by month and by purchase cohort (F-V4, F-V12)', () => {
        const alpha = overviewAccount('alpha', {
            fundedOn: '2026-09-05',
            purchasedOn: '2026-06-01',
            stage: AccountStage.Funded,
        });
        answerEverything([alpha]);
        const paidPayout: LedgerPayoutRow = {
            accountId: alpha.id,
            approvedOn: null,
            grossCents: usdCents(30_000),
            id: 'payout-alpha',
            netCents: usdCents(30_000),
            paidOn: '2026-09-10',
            requestedOn: '2026-09-05',
            status: PayoutStatus.Paid,
            userId: USER_ID,
        };
        harness.queries.set('payout.list', answer([paidPayout]));
        render();
        openOverviewTab(container, OverviewTab.Costs);
        const statement = sectionNamed('Monthly statement');
        expect(statement?.textContent).toContain('Jun 2026');
        const cohortTab = [
            ...(statement?.querySelectorAll('[role="tab"]') ?? []),
        ].find((tab) => tab.textContent === 'By purchase cohort');
        if (cohortTab === undefined) {
            throw new Error('no purchase cohort tab');
        }
        act(() => {
            cohortTab.dispatchEvent(
                new MouseEvent('mousedown', { bubbles: true, button: 0 }),
            );
        });
        expect(statement?.textContent).toContain('In progress');
        expect(statement?.textContent).toContain('Jun 2026');
    });

    it('shows an attempts-per-month card (F-V7)', () => {
        const alpha = overviewAccount('alpha', { purchasedOn: '2026-06-01' });
        answerEverything([alpha]);
        render();
        openOverviewTab(container, OverviewTab.Costs);
        const section = sectionNamed('Attempt throughput');
        expect(section?.textContent).toContain('Jun 2026');
        expect(section?.textContent).toContain(firm.displayName);
    });

    it('shows real content on the payout sizes, funded payouts and attempt economics cards once a payout is paid (F-V8, F-V9)', () => {
        const alpha = overviewAccount('alpha', {
            fundedOn: '2026-09-05',
            purchasedOn: '2026-06-01',
            stage: AccountStage.Funded,
        });
        answerEverything([alpha]);
        const paidPayout: LedgerPayoutRow = {
            accountId: alpha.id,
            approvedOn: null,
            grossCents: usdCents(30_000),
            id: 'payout-alpha',
            netCents: usdCents(30_000),
            paidOn: '2026-09-10',
            requestedOn: '2026-09-05',
            status: PayoutStatus.Paid,
            userId: USER_ID,
        };
        harness.queries.set('payout.list', answer([paidPayout]));
        render();
        openOverviewTab(container, OverviewTab.Payouts);
        const payoutSizes = sectionNamed('Payout sizes');
        expect(payoutSizes?.textContent).not.toContain('No paid payout yet.');
        expect(payoutSizes?.textContent).toContain('Mean');
        const fundedPayouts = sectionNamed('Payouts per funded account');
        expect(fundedPayouts?.textContent).not.toContain(
            'No funded account yet.',
        );
        expect(fundedPayouts?.textContent).toContain(firm.displayName);
        openOverviewTab(container, OverviewTab.Costs);
        const attemptEconomics = sectionNamed('Your attempt economics');
        expect(attemptEconomics?.textContent).not.toContain(
            'No account with a modeled plan yet.',
        );
        expect(attemptEconomics?.textContent).toContain(firm.displayName);
        expect(infoText(container, 'Your attempt economics')).toContain(
            'Realized EV per attempt: ignores time.',
        );
    });

    it('fires the bankroll loss risk alert from real ledger data (PT-58a3 leftover)', () => {
        const losers = Array.from({ length: 5 }, (_unused, index) =>
            overviewAccount(`loser-${String(index)}`, {
                fundedOn: '2026-06-01',
                purchasedOn: '2026-05-01',
                stage: AccountStage.Funded,
            }),
        );
        const winner = overviewAccount('winner', {
            fundedOn: '2026-06-01',
            purchasedOn: '2026-05-01',
            stage: AccountStage.Funded,
        });
        const every = [...losers, winner];
        answerEverything(every);
        harness.queries.set(
            'fee.list',
            answer(
                every.map((row): LedgerFeeRow => ({
                    accountId: row.id,
                    amountCents: usdCents(20_000),
                    id: `fee-${row.id}`,
                    kind: FeeKind.EvalPurchase,
                    paidOn: '2026-05-01',
                    userId: USER_ID,
                })),
            ),
        );
        harness.queries.set(
            'event.list',
            answer(
                every.flatMap((row): LedgerEventRow[] => [
                    {
                        accountId: row.id,
                        createdAt: new Date('2026-05-01T12:00:00Z'),
                        id: `purchased-${row.id}`,
                        kind: AccountEventKind.Purchased,
                        occurredOn: '2026-05-01',
                        userId: USER_ID,
                    },
                    {
                        accountId: row.id,
                        createdAt: new Date('2026-06-01T12:00:00Z'),
                        id: `eval-passed-${row.id}`,
                        kind: AccountEventKind.EvalPassed,
                        occurredOn: '2026-06-01',
                        userId: USER_ID,
                    },
                ]),
            ),
        );
        const paidPayout: LedgerPayoutRow = {
            accountId: winner.id,
            approvedOn: null,
            grossCents: usdCents(150_000),
            id: 'payout-winner',
            netCents: usdCents(150_000),
            paidOn: '2026-06-15',
            requestedOn: '2026-06-10',
            status: PayoutStatus.Paid,
            userId: USER_ID,
        };
        harness.queries.set('payout.list', answer([paidPayout]));
        harness.queries.set(
            'rulebook.get',
            answer({
                ...DEFAULT_RULEBOOK,
                bankroll: {
                    ...DEFAULT_RULEBOOK.bankroll,
                    lossRiskThreshold: 0.3,
                },
                samples: { ...DEFAULT_RULEBOOK.samples, minEvalAttempts: 1 },
            }),
        );
        render();
        expect(container.textContent).toContain(
            'Bankroll loss risk above threshold',
        );
        expect(container.textContent).toContain('above your 30.0% threshold');
    });

    it('shows one readable error and no table error or skeleton when the accounts cannot be loaded', async () => {
        answerEverything([]);
        harness.queries.set('account.list', failure('Failed to fetch'));
        await renderPage();
        expect(container.querySelectorAll('h1')).toHaveLength(1);
        expect(container.textContent).toContain(
            'Your accounts could not be loaded',
        );
        expect(container.textContent).toContain('Failed to fetch.');
        expect(container.textContent).not.toContain(
            'The accounts could not be loaded',
        );
        expect(container.querySelectorAll('.animate-pulse')).toHaveLength(0);
        expect(
            labelledSections().map(
                (section) => headingOf(section)?.textContent,
            ),
        ).toEqual([]);
    });

    it('keeps the key figures and ledger cards when the stored rulebook is invalid, fails only the alerts and links to the rulebook page to repair it', () => {
        answerEverything([overviewAccount('alpha')]);
        harness.queries.set(
            'rulebook.get',
            failure(
                'Your stored rulebook is not valid: x. Save a valid rulebook or reset it to the defaults',
                rejection({ record: PropRecord.Rulebook }),
            ),
        );
        render();
        expect(container.textContent).toContain(
            'Your rulebook could not be loaded',
        );
        expect(container.textContent).toContain(
            'Alerts could not be checked because your rulebook could not be loaded.',
        );
        const repairLinks = [
            ...container.querySelectorAll(
                `a[href="${CSS.escape(routes.propCalculator.accounts.rulebook)}"]`,
            ),
        ];
        expect(repairLinks).toHaveLength(1);
        expect(repairLinks[0]?.textContent).toBe('Repair the rulebook');
        expect(headingsByTab()).toEqual(expectedHeadingsByTab());
    });

    it('links no rulebook repair page when the rulebook fails for another reason', () => {
        answerEverything([overviewAccount('alpha')]);
        harness.queries.set('rulebook.get', failure('Failed to fetch'));
        render();
        expect(container.textContent).toContain(
            'Your rulebook could not be loaded',
        );
        expect(
            container.querySelector(
                `a[href="${CSS.escape(routes.propCalculator.accounts.rulebook)}"]`,
            ),
        ).toBeNull();
    });

    it('links no rulebook repair page when another stored record is invalid', () => {
        answerEverything([overviewAccount('alpha')]);
        harness.queries.set(
            'copyGroup.list',
            failure(
                'Your stored copy group is not valid: x.',
                rejection({ record: PropRecord.CopyGroup }),
            ),
        );
        render();
        expect(
            container.querySelector(
                `a[href="${CSS.escape(routes.propCalculator.accounts.rulebook)}"]`,
            ),
        ).toBeNull();
    });

    it('keeps the alerts and names the missing source when the account events cannot be listed', () => {
        answerEverything([
            overviewAccount('unknown', { planSerial: 'no-such-plan' }),
        ]);
        harness.queries.set(
            'event.list',
            failure(
                'More than 5000 account event rows match; narrow the date range or pick one account',
                rejection({
                    limit: 5000,
                    reason: PropLimitRejection.ListTooLarge,
                    record: PropRecord.Event,
                }),
            ),
        );
        render();
        expect(container.textContent).toContain(
            'Your account events could not be loaded',
        );
        expect(container.textContent).toContain(
            'Spend, payouts, net and the ledger cards are not shown because your account events could not be loaded.',
        );
        expect(container.textContent).toContain('Unresolvable plan');
        expect(container.textContent).toContain(
            'Alerts that depend on account history could not be checked because your account events could not be loaded.',
        );
        expect(sectionTitles()).toEqual(LEDGER_FREE_HEADINGS);
        expect(openTabPanel()?.textContent).toContain(
            'The ledger cards are not shown',
        );
        for (const tab of OTHER_TABS) {
            openOverviewTab(container, tab);
            expect(sectionTitles()).toEqual([]);
            expect(openTabPanel()?.textContent).toContain(
                'The ledger cards are not shown',
            );
        }
    });

    it('keeps the alerts, the accounts and the violations on today and holds the ledger cards back in place on every tab while the fees load', () => {
        answerEverything([overviewAccount('alpha')]);
        harness.queries.delete('fee.list');
        render();
        expect(sectionTitles()).toEqual(TAB_HEADINGS[OverviewTab.Today]);
        expect(loadedSectionTitles()).toEqual(LEDGER_FREE_HEADINGS);
        for (const tab of OTHER_TABS) {
            openOverviewTab(container, tab);
            expect(sectionTitles()).toEqual(TAB_HEADINGS[tab]);
            expect(loadedSectionTitles()).toEqual([]);
        }
    });

    it('keeps every card after a failed refetch and says which data is stale', () => {
        answerEverything([overviewAccount('alpha')]);
        harness.queries.set('snapshot.latestTwoForAll', {
            data: [],
            error: new Error('Failed to fetch'),
            isError: true,
            isPending: false,
        });
        render();
        expect(container.textContent).toContain(
            'Your latest balances could not be refreshed',
        );
        expect(container.textContent).toContain(
            'Failed to fetch. The figures below use the last loaded latest balances.',
        );
        expect(headingsByTab()).toEqual(expectedHeadingsByTab());
    });

    it('says the firm list is out of date, not missing, when only its refresh failed', () => {
        answerEverything([overviewAccount('alpha')]);
        harness.queries.set('externalFirm.list', {
            ...answer([]),
            error: new Error('Failed to fetch'),
            isError: true,
        });
        render();
        expect(container.textContent).toContain(
            'The firm list could not be refreshed',
        );
        expect(container.textContent).not.toContain(
            'Your firms could not be loaded',
        );
    });

    it('warns instead of silently naming firms of your own unlisted when the firm list fails to load', () => {
        answerEverything([overviewAccount('alpha')]);
        harness.queries.set('externalFirm.list', failure('Failed to fetch'));
        render();
        const alerts = [...container.querySelectorAll('[role="alert"]')].filter(
            (alert) =>
                alert.textContent.includes('Your firms could not be loaded'),
        );
        expect(alerts).toHaveLength(2);
        expect(
            alerts.map(
                (alert) =>
                    alert.querySelector('[data-slot="alert-description"]')
                        ?.textContent,
            ),
        ).toEqual([
            'Failed to fetch. Accounts at a firm you added show it as an unlisted firm in the cards below until your firms load.',
            'Failed to fetch. Accounts at a firm you added show it as an unlisted firm until your firms load.',
        ]);
    });

    it('shows no card and the accounts table empty state when there are no accounts', async () => {
        answerEverything([]);
        await renderPage();
        expect(container.querySelectorAll('h1')).toHaveLength(1);
        expect(
            labelledSections().map(
                (section) => headingOf(section)?.textContent,
            ),
        ).toEqual([]);
        expect(container.textContent).toContain('No accounts yet');
    });

    it('keeps the alerts and explains the failure when a stored date breaks the ledger cards', () => {
        answerEverything([]);
        const broken = overviewAccount('broken', { purchasedOn: '2026-02-30' });
        harness.queries.set('account.list', answer([broken]));
        render();
        expect(container.textContent).toContain(
            'The ledger cards could not be computed: Not a calendar date: "2026-02-30".',
        );
        expect(container.textContent).toContain('Invalid stored date');
        expect(sectionTitles()).toContain('Alerts');
        openOverviewTab(container, OverviewTab.Costs);
        expect(sectionTitles()).not.toContain('Costs');
        expect(openTabPanel()?.textContent).toContain(
            'The ledger cards could not be computed: Not a calendar date: "2026-02-30".',
        );
    });

    it('shows the title, every tab and every card with its headings while the data is pending, holding back only the values', async () => {
        await renderPage();
        expect(container.querySelectorAll('h1')).toHaveLength(1);
        for (const [tab, headings] of expectedHeadingsByTab()) {
            openOverviewTab(container, tab);
            expect(sectionTitles()).toEqual(headings);
            expect(loadedSectionTitles()).toEqual([]);
            const panel = openTabPanel();
            expect(panel?.querySelector('[data-slot="empty"]')).toBeNull();
            expect(panel?.textContent).not.toMatch(/\bPending\b|2000|\$0/u);
            const tables = panel?.querySelectorAll('table') ?? [];
            expect(tables.length).toBeGreaterThan(0);
            for (const table of tables) {
                expect(
                    table.querySelectorAll('th[scope="col"]').length,
                ).toBeGreaterThan(1);
            }
            expect(
                panel?.querySelectorAll('[data-slot="skeleton"]').length,
            ).toBeGreaterThan(0);
        }
    });

    it('names the figures and the setup steps before the page has its data, without an address or a done step', () => {
        act(() => {
            root.render(<PendingOverview />);
        });
        expect(tabLabels()).toHaveLength(TAB_ORDER.length);
        expect(sectionTitles()).toEqual(TAB_HEADINGS[OverviewTab.Today]);
        expect(sectionNamed('Key figures')?.textContent).toContain(
            'Average payout',
        );
        const setup = sectionNamed('Setup checklist');
        expect(setup?.textContent).toContain('Budget set');
        expect(setup?.textContent).not.toMatch(/\d of \d steps done/u);
        expect(setup?.querySelectorAll('a')).toHaveLength(0);
        expect(sectionNamed('Accounts')?.querySelector('input')).not.toBeNull();
    });

    it('shows one empty state with the way to enter balances on the cushion and payout readiness boards when no account has a state yet (F-80, F-81)', () => {
        answerEverything([
            overviewAccount('alpha', {
                fundedOn: '2026-09-05',
                purchasedOn: '2026-06-01',
                stage: AccountStage.Funded,
            }),
            overviewAccount('beta'),
        ]);
        render();
        const cushion = sectionNamed('Cushion board');
        expect(cushion?.textContent).toContain(
            'Enter balances to see the cushion board',
        );
        expect(cushion?.textContent).not.toContain('it has no snapshot yet');
        expect(enterBalancesHref(cushion)).toBe(
            routes.propCalculator.accounts.review,
        );
        const readiness = sectionNamed('Payout readiness');
        expect(readiness?.textContent).toContain(
            'Enter balances to see payout readiness',
        );
        expect(readiness?.textContent).not.toContain('it has no snapshot yet');
        expect(enterBalancesHref(readiness)).toBe(
            routes.propCalculator.accounts.review,
        );
    });

    it('shows the setup checklist first, says what is missing and links each fix (PT-69, F-V28)', () => {
        answerEverything([overviewAccount('alpha'), overviewAccount('beta')]);
        render();
        const headings = labelledSections().map(
            (section) => headingOf(section)?.textContent,
        );
        expect(headings[0]).toBe('Setup checklist');
        const setup = sectionNamed('Setup checklist');
        expect(setup?.textContent).toContain('2 of 5 steps done');
        const linkTo = (label: string): null | string =>
            [...(setup?.querySelectorAll('a') ?? [])]
                .find((anchor) => anchor.textContent === label)
                ?.getAttribute('href') ?? null;
        expect(linkTo('Add a deposit')).toBe(
            routes.propCalculator.accounts.ledger,
        );
        expect(setup?.textContent).toContain('Done: Firm rules verified');
        expect(linkTo('Enter balances')).toBe(
            routes.propCalculator.accounts.review,
        );
        expect(linkTo('alpha')).toBe(
            routes.propCalculator.accounts.detail('alpha'),
        );
        expect(setup?.textContent).toContain('Missing');
    });

    it('shows the firms tile with the roster counts, the scale gate and a link to the firms page (PT-69, F-V26, F-V27)', () => {
        answerEverything([overviewAccount('alpha')]);
        render();
        openOverviewTab(container, OverviewTab.Money);
        const tile = sectionNamed('Firms');
        const figures = Object.fromEntries(
            [...(tile?.querySelectorAll('dt') ?? [])].map((term) => [
                term.textContent,
                term.nextElementSibling?.textContent,
            ]),
        );
        expect(figures).toMatchObject({
            Active: '1',
            'Firms used': '1',
            'Sent live': '0',
        });
        expect(tile?.textContent).toContain('Sample thresholds not set');
        expect(
            [...(tile?.querySelectorAll('a') ?? [])]
                .find((anchor) => anchor.textContent.includes('firm roster'))
                ?.getAttribute('href'),
        ).toBe(routes.propCalculator.accounts.firms);
    });

    it.each(['firmEngagement.list', 'edge.summary'])(
        'shows a placeholder, never counts or a scale gate badge from empty data, while %s still loads',
        (pendingQuery) => {
            answerEverything([overviewAccount('alpha')]);
            harness.queries.delete(pendingQuery);
            render();
            openOverviewTab(container, OverviewTab.Money);
            const tile = sectionNamed('Firms');
            expect(statStripLabels(tile ?? container)).toContain('Firms used');
            expect(
                statStripValue(tile ?? container, 'Active')?.textContent,
            ).toBe('');
            expect(
                statStripValue(tile ?? container, 'Scale gate')?.textContent,
            ).toBe('');
        },
    );

    it('says why the firms tile counts every firm as active when the statuses cannot load', () => {
        answerEverything([overviewAccount('alpha')]);
        harness.queries.set('firmEngagement.list', failure('statuses down'));
        render();
        openOverviewTab(container, OverviewTab.Money);
        expect(sectionNamed('Firms')?.textContent).toContain(
            'Your firm statuses could not be loaded',
        );
        expect(sectionNamed('Firms')?.textContent).toContain(
            'statuses down. Every firm counts as active until they load.',
        );
    });

    it('shows the profit concentration card with its labels and collapses where EV comes from while the engine has no figure (PT-69, F-V26, F-V28)', () => {
        answerEverything([heldFundedAccount()]);
        render();
        openOverviewTab(container, OverviewTab.Money);
        expect(sectionNamed('Profit concentration')?.textContent).toContain(
            'The concentration alert is off',
        );
        expect(sectionNamed('Profit concentration')?.textContent).toContain(
            'Withdrawable above the retained cushion',
        );
        const ev = sectionNamed('Where EV comes from');
        expect(ev?.textContent).toContain('No EV figure to show yet');
        expect(
            ev?.querySelector(
                '[aria-label="Conversion EV per attempt by plan"]',
            ),
        ).toBeNull();
        expect(infoText(container, 'Where EV comes from')).toContain(
            'not the ranking objective',
        );
    });

    it('hides the worst day and followed recommendations KPIs while neither has a value (PT-69, F-V29, F-V20)', () => {
        answerEverything([heldFundedAccount()]);
        render();
        const kpis = sectionNamed('Key figures')?.textContent ?? '';
        expect(kpis).toContain('Payouts received minus spend');
        expect(kpis).not.toContain('Worst day loss');
        expect(kpis).not.toContain('Followed recommendations');
        expect(kpis).not.toContain('n/a');
    });

    it("reads each account's latest two snapshots, so the worst day KPI measures a live-shaped load (PT-69b, F-V29)", () => {
        const alpha = overviewAccount('alpha');
        answerEverything([alpha]);
        const start = plan.id.accountSize;
        const previous = evalSnapshotRow(
            alpha.id,
            '2026-09-25',
            usdCents(Math.round((start + 600) * 100)),
            3,
        );
        const latest = evalSnapshotRow(
            alpha.id,
            TODAY,
            usdCents(Math.round(start * 100)),
            4,
        );
        harness.queries.set('snapshot.latestForAll', answer([latest]));
        harness.queries.set(
            'snapshot.latestTwoForAll',
            answer([latest, previous]),
        );
        render();
        const kpis = sectionNamed('Key figures')?.textContent ?? '';
        expect(kpis).toContain('Worst day loss');
        expect(kpis).toContain(`On ${formatDisplayDate(TODAY)}`);
    });

    it('does not request the one-snapshot-per-account list for the overview data', () => {
        const alpha = overviewAccount('alpha');
        answerEverything([alpha]);
        const latest = evalSnapshotRow(
            alpha.id,
            TODAY,
            usdCents(Math.round(plan.id.accountSize * 100)),
            4,
        );
        const previous = evalSnapshotRow(
            alpha.id,
            '2026-09-25',
            usdCents(Math.round((plan.id.accountSize + 600) * 100)),
            3,
        );
        harness.queries.set('snapshot.latestForAll', answer([latest]));
        harness.queries.delete('snapshot.latestTwoForAll');
        render();
        expect(loadedSectionTitles()).not.toContain('Key figures');
        harness.queries.set(
            'snapshot.latestTwoForAll',
            answer([latest, previous]),
        );
        act(() => {
            root.render(<OverviewView userId={USER_ID} />);
        });
        expect(loadedSectionTitles()).toContain('Key figures');
    });

    it('requests only the two-snapshot list for the whole page, so the accounts table never asks for the one-per-account list (PT-69d, F-V29)', () => {
        const alpha = overviewAccount('alpha');
        answerEverything([alpha]);
        harness.queryCalls.length = 0;
        render();
        expect(harness.queryCalls).toContain('snapshot.latestTwoForAll');
        expect(harness.queryCalls).not.toContain('snapshot.latestForAll');
    });

    it('shows the latest snapshot balance in the accounts table from the two-snapshot list', () => {
        const alpha = overviewAccount('alpha');
        answerEverything([alpha]);
        const latest = evalSnapshotRow(
            alpha.id,
            TODAY,
            usdCents(Math.round((plan.id.accountSize + 700) * 100)),
            4,
        );
        const previous = evalSnapshotRow(
            alpha.id,
            '2026-09-25',
            usdCents(Math.round((plan.id.accountSize + 100) * 100)),
            3,
        );
        harness.queries.delete('snapshot.latestForAll');
        harness.queries.set(
            'snapshot.latestTwoForAll',
            answer([previous, latest]),
        );
        render();
        const table = sectionNamed('Accounts');
        expect(table?.textContent).toContain(
            `as of ${formatDisplayDate(TODAY)}`,
        );
        expect(table?.textContent).not.toContain('as of 25 Sep 2026');
    });

    it('lists the capacity alert in the alerts center once the accounts exceed the daily capacity (PT-69, F-V27)', () => {
        answerEverything([overviewAccount('alpha'), overviewAccount('beta')]);
        harness.queries.set(
            'rulebook.get',
            answer({
                ...DEFAULT_RULEBOOK,
                bankroll: {
                    ...DEFAULT_RULEBOOK.bankroll,
                    dailyAccountCapacity: 1,
                },
            }),
        );
        render();
        expect(sectionNamed('Alerts')?.textContent).toContain(
            'Daily account capacity exceeded',
        );
    });

    describe('engine cards from the overview worker', () => {
        interface Posted {
            readonly requests: readonly OverviewRequest[];
        }

        const posted: Posted[] = [];

        let isAnsweringAccountFromState = false;

        function outcomeFor(request: OverviewRequest): OverviewOutcome {
            const key = overviewRequestKey(request);
            if (
                isAnsweringAccountFromState &&
                request.kind === OverviewRequestKind.AccountFromState
            ) {
                return {
                    key,
                    kind: OverviewOutcomeKind.Succeeded,
                    result: {
                        figures: eligibleNowFigures(),
                        kind: OverviewRequestKind.AccountFromState,
                    },
                };
            }
            return request.kind === OverviewRequestKind.DocumentedRun
                ? {
                      key,
                      kind: OverviewOutcomeKind.Succeeded,
                      result: {
                          figures: documentedFigures(),
                          kind: OverviewRequestKind.DocumentedRun,
                      },
                  }
                : {
                      key,
                      kind: OverviewOutcomeKind.Failed,
                      reason: 'one ES contract risks more than your risk',
                  };
        }

        const heldDone: (() => void)[] = [];
        let created = 0;
        let isHoldingEveryAnswer = false;
        let isStreamingProgress = false;

        class FakeWorker {
            private listener: ((event: { data: unknown }) => void) | null =
                null;

            constructor() {
                created += 1;
            }

            addEventListener(
                type: string,
                listener: (event: { data: unknown }) => void,
            ) {
                if (type === 'message') this.listener = listener;
            }

            postMessage(message: { request: Posted; runId: number }) {
                posted.push(message.request);
                const outcomes = message.request.requests.map((request) =>
                    outcomeFor(request),
                );
                const done = () => {
                    this.listener?.({
                        data: {
                            kind: 'done',
                            result: { outcomes },
                            runId: message.runId,
                        },
                    });
                };
                if (isHoldingEveryAnswer) {
                    heldDone.push(done);
                    return;
                }
                if (!isStreamingProgress) {
                    queueMicrotask(done);
                    return;
                }
                queueMicrotask(() => {
                    this.listener?.({
                        data: {
                            kind: 'progress',
                            progress: { outcomes: outcomes.slice(0, 1) },
                            runId: message.runId,
                        },
                    });
                });
                heldDone.push(done);
            }

            terminate() {
                this.listener = null;
            }
        }

        beforeEach(() => {
            posted.length = 0;
            heldDone.length = 0;
            created = 0;
            isHoldingEveryAnswer = false;
            isStreamingProgress = false;
            isAnsweringAccountFromState = false;
        });

        it('shows no setup done count while the engine is still computing the expected value, then the final count', async () => {
            isHoldingEveryAnswer = true;
            vi.stubGlobal('Worker', FakeWorker);
            answerEverything([
                overviewAccount('alpha'),
                overviewAccount('beta'),
            ]);
            render();
            await settle();
            const computing = sectionNamed('Setup checklist');
            expect(computing?.textContent).not.toMatch(/\d of 5 steps done/u);
            expect(computing?.textContent).toContain('Counting the steps done');
            for (const done of heldDone) done();
            await settle();
            expect(sectionNamed('Setup checklist')?.textContent).toContain(
                '3 of 5 steps done',
            );
        });

        it('starts one worker per request group even when the worker streams a progress message per outcome', async () => {
            isStreamingProgress = true;
            vi.stubGlobal('Worker', FakeWorker);
            answerEverything([heldFundedAccount()]);
            render();
            await settle();
            openOverviewTab(container, OverviewTab.Money);
            expect(sectionNamed('Expected net')?.textContent).toContain(
                '$1,111 (SE $9)',
            );
            expect(created).toBe(3);
            expect(posted).toHaveLength(3);
            for (const done of heldDone) done();
            await settle();
            expect(created).toBe(3);
            expect(posted).toHaveLength(3);
            expect(sectionNamed('Expected net')?.textContent).toContain(
                'one ES contract risks more than your risk',
            );
        });

        it('still gets its answer under React strict mode, which unmounts and remounts once', async () => {
            vi.stubGlobal('Worker', FakeWorker);
            answerEverything([heldFundedAccount()]);
            act(() => {
                root.render(
                    <StrictMode>
                        <OverviewView userId={USER_ID} />
                    </StrictMode>,
                );
            });
            await settle();
            openOverviewTab(container, OverviewTab.Money);
            expect(sectionNamed('Expected net')?.textContent).toContain(
                '$1,111 (SE $9)',
            );
        });

        it('keeps each request group in the shared computation cache under the overview id, keyed by that group', async () => {
            vi.stubGlobal('Worker', FakeWorker);
            answerEverything([heldFundedAccount()]);
            const cache = new ComputationCache();
            renderWithCache(root, cache);
            await settle();
            expect(posted).toHaveLength(3);
            for (const sent of posted) {
                const stored = cache.get(
                    ComputationId.Overview,
                    overviewRequestsKey(sent.requests),
                );
                expect(stored?.outcomes.map((outcome) => outcome.key)).toEqual(
                    sent.requests.map((request) => overviewRequestKey(request)),
                );
            }
        });

        it('reruns only the projection when an account of a held plan is added, and keeps the policy answers on screen meanwhile', async () => {
            isStreamingProgress = false;
            vi.stubGlobal('Worker', FakeWorker);
            answerEverything([heldFundedAccount()]);
            const cache = new ComputationCache();
            renderWithCache(root, cache);
            await settle();
            expect(posted).toHaveLength(3);
            openOverviewTab(container, OverviewTab.Money);
            answerEverything([
                heldFundedAccount(),
                overviewAccount('beta', {
                    fundedOn: '2026-09-06',
                    purchasedOn: '2026-06-02',
                    stage: AccountStage.Funded,
                }),
            ]);
            renderWithCache(root, cache);
            expect(sectionNamed('Expected net')?.textContent).toContain(
                '$1,111 (SE $9)',
            );
            await settle();
            expect(posted).toHaveLength(4);
            expect(posted[3]?.requests.map((request) => request.kind)).toEqual([
                OverviewRequestKind.PortfolioProjection,
            ]);
            expect(posted[3]?.requests[0]?.accounts).toBe(2);
        });

        it('shows the cached outcomes at once and starts no worker when the overview is visited again under the same cache', async () => {
            vi.stubGlobal('Worker', FakeWorker);
            answerEverything([heldFundedAccount()]);
            const cache = new ComputationCache();
            renderWithCache(root, cache);
            await settle();
            expect(created).toBe(3);
            act(() => {
                root.unmount();
            });
            root = createRoot(container);
            renderWithCache(root, cache);
            openOverviewTab(container, OverviewTab.Money);
            expect(sectionNamed('Expected net')?.textContent).toContain(
                '$1,111 (SE $9)',
            );
            await settle();
            expect(created).toBe(3);
            expect(posted).toHaveLength(3);
        });

        it('resimulates under a different cache: no outcome survives in a module global', async () => {
            vi.stubGlobal('Worker', FakeWorker);
            answerEverything([heldFundedAccount()]);
            renderWithCache(root, new ComputationCache());
            await settle();
            expect(created).toBe(3);
            act(() => {
                root.unmount();
            });
            root = createRoot(container);
            renderWithCache(root, new ComputationCache());
            await settle();
            expect(created).toBe(6);
            expect(posted).toHaveLength(6);
        });

        it('sends the documented-run and payout-size-optimum requests in one message and the portfolio-projection request in another for the held plan and fills the expected net card and KPI from the answers', async () => {
            vi.stubGlobal('Worker', FakeWorker);
            answerEverything([heldFundedAccount()]);
            render();
            await act(async () => {
                await Promise.resolve();
            });
            expect(posted).toHaveLength(3);
            expect(posted[0]?.requests.map((request) => request.kind)).toEqual([
                OverviewRequestKind.DocumentedRun,
                OverviewRequestKind.PayoutSizeOptimum,
            ]);
            expect(posted[1]?.requests.map((request) => request.kind)).toEqual([
                OverviewRequestKind.PortfolioProjection,
            ]);
            expect(posted[2]?.requests.map((request) => request.kind)).toEqual([
                OverviewRequestKind.PlanValues,
            ]);
            expect(posted[1]?.requests[0]?.accounts).toBe(1);
            expect(sectionNamed('Key figures')?.textContent).toContain(
                '$1,111',
            );
            openOverviewTab(container, OverviewTab.Money);
            expect(
                sectionNamed('Fresh-start projection')?.textContent,
            ).toContain('one ES contract risks more than your risk');
            expect(sectionNamed('Exposure')?.textContent).toContain(
                'Enter balances to see your exposure',
            );
            const expectedNet = sectionNamed('Expected net');
            expect(expectedNet?.textContent).toContain('$1,111 (SE $9)');
            expect(infoText(container, 'Expected net')).toContain(
                '1,234 trials',
            );
            expect(expectedNet?.textContent).toContain(
                'one ES contract risks more than your risk',
            );
            openOverviewTab(container, OverviewTab.Costs);
            expect(sectionNamed('Costs')?.textContent).toContain('$777-$627');
        });

        function postedAccountRequests(): OverviewRequest[] {
            return posted
                .flatMap((message) => message.requests)
                .filter(
                    (request) =>
                        request.kind === OverviewRequestKind.AccountFromState,
                );
        }

        it('sends the account-from-state request of an account with a snapshot in its own message, and shows the answer on the next payout card (PT-37)', async () => {
            vi.stubGlobal('Worker', FakeWorker);
            answerWithSnapshot(heldFundedAccount());
            render();
            await settle();
            const kinds = posted.map((message) =>
                message.requests.map((request) => request.kind),
            );
            expect(kinds).toContainEqual([
                OverviewRequestKind.AccountFromState,
            ]);
            const [accountRequest] = postedAccountRequests();
            expect(accountRequest?.account?.asOf).toBe(TODAY);
            expect(accountRequest?.spec.start).toBeUndefined();
            openOverviewTab(container, OverviewTab.Payouts);
            expect(
                sectionNamed("Next payout and value from today's state")
                    ?.textContent,
            ).toContain('alpha: one ES contract risks more than your risk');
        });

        it('runs each account-from-state request once per page: the overview and its account list share one worker for it (PT-68b)', async () => {
            vi.stubGlobal('Worker', FakeWorker);
            answerWithSnapshot(heldFundedAccount());
            render();
            await settle();
            expect(postedAccountRequests()).toHaveLength(1);
            expect(created).toBe(4);
            expect(posted).toHaveLength(4);
        });

        it('fills the next payout cell of the account list from the overview run, with nothing left computing (PT-68b)', async () => {
            vi.stubGlobal('Worker', FakeWorker);
            isAnsweringAccountFromState = true;
            answerWithSnapshot(heldFundedAccount());
            render();
            await settle();
            expect(postedAccountRequests()).toHaveLength(1);
            const list = container.querySelector(
                'section[aria-labelledby="prop-accounts-list-heading"]',
            );
            expect(list?.textContent).toContain('alpha');
            expect(list?.textContent).toContain('Eligible now');
            expect(list?.textContent).not.toContain('Computing');
        });

        it('posts each request of an eval account with a snapshot once, the list and the overview sharing the documented, plan value and account runs (PT-68b)', async () => {
            vi.stubGlobal('Worker', FakeWorker);
            answerWithSnapshot(overviewAccount('alpha'));
            render();
            await settle();
            const kindsByMessage = posted
                .map((message) =>
                    sortedText(message.requests.map((request) => request.kind)),
                )
                .toSorted((left, right) => left.localeCompare(right));
            expect(kindsByMessage).toEqual(
                [
                    sortedText([OverviewRequestKind.AccountFromState]),
                    sortedText([
                        OverviewRequestKind.DocumentedRun,
                        OverviewRequestKind.PayoutSizeOptimum,
                    ]),
                    sortedText([OverviewRequestKind.PlanValues]),
                    sortedText([OverviewRequestKind.PortfolioProjection]),
                ].toSorted((left, right) => left.localeCompare(right)),
            );
            const keys = posted.flatMap((message) =>
                message.requests.map((request) => overviewRequestKey(request)),
            );
            expect(new Set(keys).size).toBe(keys.length);
        });

        it('values the accounts of the viewed user, as the overview requests do, instead of refusing when a stray row of another user is in the list (PT-68b)', async () => {
            vi.stubGlobal('Worker', FakeWorker);
            isAnsweringAccountFromState = true;
            const alpha = heldFundedAccount();
            answerWithSnapshot(alpha);
            harness.queries.set(
                'account.list',
                answer([alpha, overviewAccount('stray', { userId: 'user-b' })]),
            );
            render();
            await settle();
            const list = container.querySelector(
                'section[aria-labelledby="prop-accounts-list-heading"]',
            );
            expect(list?.textContent).not.toContain('more than one user');
            expect(list?.textContent).toContain('Eligible now');
        });

        it('still runs one account-from-state request when the plan has a measured rebuy lag, the overview and the list reading it the same way (PT-68b)', async () => {
            vi.stubGlobal('Worker', FakeWorker);
            const prior = overviewAccount('prior', {
                purchasedOn: '2026-05-01',
                status: AccountStatus.Busted,
            });
            const alpha = {
                ...heldFundedAccount(),
                purchasedOn: '2026-06-20',
                replacesAccountId: prior.id,
            };
            answerWithSnapshot(alpha);
            harness.queries.set('account.list', answer([prior, alpha]));
            harness.queries.set(
                'event.list',
                answer([
                    purchasedEventOf(prior),
                    purchasedEventOf(alpha),
                    {
                        ...purchasedEventOf(prior),
                        id: 'event-busted',
                        kind: AccountEventKind.Busted,
                        occurredOn: '2026-06-10',
                    },
                ]),
            );
            render();
            await settle();
            const requests = postedAccountRequests();
            expect(requests).toHaveLength(1);
            expect(requests[0]?.spec.enginePolicy.rebuyLagDays).toBeGreaterThan(
                0,
            );
        });

        it('carries the personal payout override and retained cushion of the account into its own account-from-state request, as the account list does (PT-68b)', async () => {
            vi.stubGlobal('Worker', FakeWorker);
            const withRules = {
                ...heldFundedAccount(),
                personalRules: {
                    payoutRequestOverrideCents: usdCents(40_000),
                    retainedCushionCents: usdCents(900_000),
                },
            };
            answerWithSnapshot(withRules);
            render();
            await settle();
            const requests = postedAccountRequests();
            expect(requests.length).toBeGreaterThan(0);
            for (const request of requests) {
                expect(request.spec.enginePolicy.payoutRequestOverride).toBe(
                    400,
                );
                expect(
                    request.spec.enginePolicy.retainedCushionRequest,
                ).toBeGreaterThanOrEqual(9000);
            }
        });

        it('does not send the same requests again when the view renders again with the same data', async () => {
            vi.stubGlobal('Worker', FakeWorker);
            answerEverything([heldFundedAccount()]);
            render();
            await act(async () => {
                await Promise.resolve();
            });
            render();
            await act(async () => {
                await Promise.resolve();
            });
            expect(posted).toHaveLength(3);
        });

        it('says so instead of throwing when web workers are not available, and the other cards keep their data', () => {
            vi.stubGlobal('Worker', undefined);
            answerEverything([heldFundedAccount()]);
            render();
            expect(sectionNamed('Key figures')).toBeDefined();
            openOverviewTab(container, OverviewTab.Money);
            const expectedNet = sectionNamed('Expected net');
            expect(expectedNet?.textContent).toContain(
                'Web workers are not available in this browser.',
            );
            expect(expectedNet?.textContent).not.toContain('n/a');
            expect(expectedNet?.textContent).not.toContain(
                'Documented policy, monthly net',
            );
        });

        it('sends nothing while no plan is held', () => {
            vi.stubGlobal('Worker', FakeWorker);
            answerEverything([]);
            render();
            expect(posted).toEqual([]);
        });
    });
});
