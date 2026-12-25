import { act, useSyncExternalStore } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HubBody } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/hub/HubBody';
import { type AccountListAccount } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import {
    accountStatesForRows,
    hubPortfolioOf,
    type OverviewSnapshotRow,
    portfolioAlerts,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import {
    AccountEventKind,
    AccountStage,
    AccountStatus,
    AccountTracking,
    AlertKind,
    BankrollTransferKind,
    DashboardBalanceConvention,
    FeeKind,
    formatUsdCents,
    type LedgerAccountRow,
    type LedgerEventRow,
    type LedgerFeeRow,
    type LedgerFirmStatementRow,
    type LedgerPayoutRow,
    NO_ACCOUNT_STATES,
    PayoutStatus,
    ReportedPayoutBasis,
    usdCents,
} from '~/lib/prop-accounts';
import {
    ALL_FIRMS,
    CENTS_PER_DOLLAR,
    findFirm,
    FirmId,
    MffuVariant,
    serializePlanId,
} from '~/lib/prop-calculator';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';

import {
    EVAL_PLAN,
    account as ledgerAccount,
    purchased,
    transfer,
} from '../../lib/prop-accounts/metrics/ledgerFixtures';
import { missingValueText } from './missingValue';
import { statStripValue } from './statStripValue';

interface FakeQuery {
    data: unknown;
    error: null | { message: string };
    isError: boolean;
}

interface FakeSession {
    data: null | { user: { id: string } };
    error: Error | null;
    isPending: boolean;
    refetch: () => Promise<void>;
}

type TeaserAccount = AccountListAccount & LedgerAccountRow;

const TODAY = '2026-09-26';
const USER_ID = 'user-a';

const harness = vi.hoisted(() => {
    const listeners = new Set<() => void>();
    const queries = new Map<string, FakeQuery>();
    const queryCalls: string[] = [];
    const store: { session: FakeSession } = {
        session: {
            data: null,
            error: null,
            isPending: false,
            refetch: () => Promise.resolve(),
        },
    };
    return {
        queries,
        query: (name: string) => ({
            query: () => {
                queryCalls.push(name);
                return (
                    queries.get(name) ?? {
                        data: undefined,
                        error: null,
                        isError: false,
                    }
                );
            },
        }),
        queryCalls,
        setSession(next: Partial<FakeSession>) {
            store.session = { ...store.session, ...next };
            for (const listener of listeners) listener();
        },
        store,
        subscribe: (listener: () => void) => {
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
    };
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel',
    { spy: true },
);

vi.mock('~/lib/auth/client', () => ({
    useSession: () =>
        useSyncExternalStore(harness.subscribe, () => harness.store.session),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                account: { list: harness.query('account.list') },
                bankroll: { list: harness.query('bankroll.list') },
                copyGroup: { list: harness.query('copyGroup.list') },
                decision: { list: harness.query('decision.list') },
                event: { list: harness.query('event.list') },
                fee: { list: harness.query('fee.list') },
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
            },
        },
    });
});

const { firm, plan } = firstModeledPlan();

function fee(id: string, kind: FeeKind, cents: number): LedgerFeeRow {
    return {
        accountId: 'active-a',
        amountCents: usdCents(cents),
        id,
        kind,
        paidOn: '2026-09-02',
        userId: USER_ID,
    };
}

function firstModeledPlan() {
    const [first] = ALL_FIRMS;
    const [firstPlan] = first?.plans ?? [];
    if (first === undefined || firstPlan === undefined) {
        throw new Error('not counted.');
    }
    return { firm: first, plan: firstPlan };
}

function mffProPlan() {
    const firm = findFirm(FirmId.Mffu);
    if (firm === undefined) throw new Error('MFF firm missing');
    const plan = firm.findPlan({
        accountSize: 50_000,
        firm: FirmId.Mffu,
        variant: MffuVariant.Pro,
    });
    if (!plan) throw new Error('MFF Pro plan missing');
    return plan;
}

function paidPayout(
    id: string,
    grossCents: number,
    netCents: null | number,
): LedgerPayoutRow {
    return {
        accountId: 'active-a',
        approvedOn: null,
        grossCents: usdCents(grossCents),
        id,
        netCents: netCents === null ? null : usdCents(netCents),
        paidOn: '2026-09-20',
        requestedOn: '2026-09-18',
        status: PayoutStatus.Paid,
        userId: USER_ID,
    };
}

function teaserAccount(
    id: string,
    overrides: Partial<TeaserAccount> = {},
): TeaserAccount {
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

const ACCOUNTS: readonly TeaserAccount[] = [
    teaserAccount('active-a'),
    teaserAccount('active-b'),
    teaserAccount('archived', { archivedAt: new Date('2026-09-10') }),
    teaserAccount('unknown-plan', { planSerial: 'no-such-plan' }),
];
const FEES = [
    fee('fee-a', FeeKind.EvalPurchase, 15_000),
    fee('fee-b', FeeKind.Activation, 8000),
    fee('fee-c', FeeKind.Refund, 3000),
];
const PAYOUTS = [
    paidPayout('payout-net', 100_000, 90_000),
    paidPayout('payout-gross', 50_000, null),
];

function answer(data: unknown): FakeQuery {
    return { data, error: null, isError: false };
}

function statValue(label: string): null | string {
    return statStripValue(document, label)?.textContent ?? null;
}

describe('HubAccountsTeaser', () => {
    let container: HTMLDivElement;
    let root: Root;

    async function render() {
        await act(async () => {
            root.render(<HubBody />);
        });
        await act(async () => {
            await vi.dynamicImportSettled();
        });
    }

    beforeEach(() => {
        vi.useFakeTimers({
            now: new Date(`${TODAY}T12:00:00Z`),
            toFake: ['Date'],
        });
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.queries.clear();
        harness.queryCalls.length = 0;
        harness.setSession({ data: null, error: null, isPending: false });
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

    it('signed out shows the sign-in call to action and runs no account query', async () => {
        await render();
        const link = container.querySelector('a');
        expect(link?.textContent).toBe('Log in');
        expect(link?.getAttribute('href')).toBe(
            loginRedirectFor(routes.propCalculator.accounts.index),
        );
        expect(harness.queryCalls).toEqual([]);
    });

    it('offers a retry and runs no account query when the session check fails', async () => {
        harness.setSession({ error: new Error('offline') });
        await render();
        expect(container.querySelector('button')?.textContent).toBe(
            'Try again',
        );
        expect(harness.queryCalls).toEqual([]);
    });

    describe('signed in', () => {
        beforeEach(() => {
            harness.setSession({ data: { user: { id: USER_ID } } });
            harness.queries.set('account.list', answer(ACCOUNTS));
            harness.queries.set('fee.list', answer(FEES));
            harness.queries.set('payout.list', answer(PAYOUTS));
            harness.queries.set('bankroll.list', answer([]));
            harness.queries.set('copyGroup.list', answer([]));
            harness.queries.set('decision.list', answer([]));
            harness.queries.set('firmStatement.list', answer([]));
            harness.queries.set('round.list', answer([]));
            harness.queries.set('rulebook.get', answer(DEFAULT_RULEBOOK));
            harness.queries.set('snapshot.latestTwoForAll', answer([]));
        });

        it('reads the latest two snapshots per account and never the latest-only list', async () => {
            harness.queries.set('event.list', answer([]));
            await render();
            expect(harness.queryCalls).toContain('snapshot.latestTwoForAll');
            expect(harness.queryCalls).not.toContain('snapshot.latestForAll');
        });

        it('counts the alert about a payout total that differs from the firm, like the overview', async () => {
            harness.queries.set('event.list', answer([]));
            await render();
            const without = Number(statValue('Alerts'));
            harness.queries.set(
                'firmStatement.list',
                answer([
                    {
                        asOf: '2026-09-25',
                        basis: ReportedPayoutBasis.Net,
                        externalFirmId: null,
                        firmId: firm.id,
                        id: 'statement-a',
                        reportedPayoutCents: usdCents(99_999_900),
                        userId: USER_ID,
                    } satisfies LedgerFirmStatementRow,
                ]),
            );
            await render();
            expect(Number(statValue('Alerts'))).toBe(without + 1);
        });

        it('counts the large day loss alert that needs the previous snapshot (PT-69c)', async () => {
            const owner = ledgerAccount(EVAL_PLAN, {
                label: 'Losing eval',
                purchasedOn: '2026-09-01',
            });
            const row = {
                ...owner,
                dashboardConvention: DashboardBalanceConvention.Nominal,
                firstFundedTradeOn: null,
                liveStartBalanceCents: null,
            };
            const start = EVAL_PLAN.plan.accountSize;
            const peak = usdCents(Math.round((start + 600) * CENTS_PER_DOLLAR));
            const snapshotAt = (
                asOf: string,
                balance: number,
                tradingDays: number,
            ) =>
                ({
                    accountId: owner.id,
                    asOf,
                    balanceAtLastPayoutCents: null,
                    balanceCents: usdCents(
                        Math.round(balance * CENTS_PER_DOLLAR),
                    ),
                    createdAt: new Date(`${asOf}T00:00:00Z`),
                    cumulativePayoutCents: null,
                    cycleBestDayProfitCents: null,
                    dashboardFloorCents: null,
                    evalBestDayProfitCents: null,
                    floorAtLastPayoutCents: null,
                    highestEodBalanceCents: peak,
                    highestIntradayBalanceCents: peak,
                    id: `snapshot-${asOf}`,
                    lastPayoutOn: null,
                    lastTradedOn: null,
                    payoutsTaken: null,
                    qualifyingDaysSinceLastPayout: null,
                    tradingDays,
                    userId: USER_ID,
                }) as unknown as OverviewSnapshotRow;
            const previous = snapshotAt('2026-09-25', start + 600, 3);
            const latest = snapshotAt(TODAY, start - 900, 4);
            const rulebook = {
                ...DEFAULT_RULEBOOK,
                alerts: {
                    ...DEFAULT_RULEBOOK.alerts,
                    dayLossBankrollFraction: 0.0001,
                },
            };
            const transfers = [
                transfer(BankrollTransferKind.Deposit, 1_000_000, '2026-08-01'),
            ];
            harness.queries.set('account.list', answer([row]));
            harness.queries.set('fee.list', answer([]));
            harness.queries.set('payout.list', answer([]));
            harness.queries.set('event.list', answer([purchased(owner)]));
            harness.queries.set('bankroll.list', answer(transfers));
            harness.queries.set('rulebook.get', answer(rulebook));
            harness.queries.set(
                'snapshot.latestTwoForAll',
                answer([previous, latest]),
            );
            await render();
            const accountStates = accountStatesForRows(
                USER_ID,
                TODAY,
                [row],
                [purchased(owner)],
                [],
                [previous, latest],
                DEFAULT_RULEBOOK.live.cushionPercent,
            );
            const listed = portfolioAlerts({
                accounts: [row],
                accountStates,
                availableBankrollCents: usdCents(1_000_000),
                copyGroups: [],
                decisions: [],
                events: [purchased(owner)],
                payouts: [],
                rulebook,
                snapshots: [previous, latest],
                today: TODAY,
            });
            expect(
                listed.some((alert) => alert.kind === AlertKind.LargeDayLoss),
            ).toBe(true);
            expect(statValue('Alerts')).toBe(String(listed.length));
        });

        it.each([
            ['account.list', 'Your account totals could not be loaded'],
            ['event.list', 'The alerts could not be checked:'],
        ])('offers another try when %s fails', async (list, text) => {
            harness.queries.set(list, {
                data: undefined,
                error: { message: 'down' },
                isError: true,
            });
            await render();
            expect(container.textContent).toContain(text);
            const retry = [...container.querySelectorAll('button')].find(
                (button) => button.textContent === 'Try again',
            );
            expect(retry?.disabled).toBe(false);
        });

        it('moves to the next day in a page left open past midnight (PT-34e)', async () => {
            await render();
            expect(vi.mocked(hubPortfolioOf).mock.lastCall?.[2].today).toBe(
                TODAY,
            );
            vi.setSystemTime(new Date('2026-09-27T00:00:01Z'));
            act(() => {
                document.dispatchEvent(new Event('visibilitychange'));
            });
            expect(vi.mocked(hubPortfolioOf).mock.lastCall?.[2].today).toBe(
                '2026-09-27',
            );
        });

        it('shows spend, payouts received, net and active accounts from the ledger rows', async () => {
            await render();
            expect(statValue('Spend')).toBe(formatUsdCents(usdCents(20_000)));
            expect(statValue('Payouts received')).toBe(
                formatUsdCents(usdCents(140_000)),
            );
            expect(statValue('Net')).toBe(formatUsdCents(usdCents(120_000)));
            expect(statValue('Active accounts')).toBe('3');
            expect(
                container.querySelector(
                    `a[href="${CSS.escape(routes.propCalculator.accounts.index)}"]`,
                )?.textContent,
            ).toBe('Open accounts');
        });

        it('discloses paid payouts counted at gross because they have no net amount', async () => {
            await render();
            expect(container.textContent).toContain(
                '1 payout is counted gross.',
            );
        });

        it('shows no gross disclosure when every paid payout has a net amount', async () => {
            harness.queries.set(
                'payout.list',
                answer([paidPayout('payout-net', 100_000, 90_000)]),
            );
            await render();
            expect(container.textContent).not.toContain('no net amount');
        });

        it('counts the same alerts the overview lists, from the full evaluator', async () => {
            await render();
            const listed = portfolioAlerts({
                accounts: ACCOUNTS,
                accountStates: NO_ACCOUNT_STATES,
                copyGroups: [],
                payouts: PAYOUTS,
                rulebook: DEFAULT_RULEBOOK,
                snapshots: [],
                today: TODAY,
            }).length;
            expect(listed).toBeGreaterThan(1);
            expect(statValue('Alerts')).toBe(String(listed));
        });

        it('counts one more alert once a near-floor account state is reconstructed from real events and snapshots', async () => {
            const plan = mffProPlan();
            const documentedRisk =
                DEFAULT_RULEBOOK.funded.riskCents / CENTS_PER_DOLLAR;
            const drawdownAmount = plan.fundedDrawdown.amount;
            const peak = plan.accountSize + 10_000;
            const threshold = peak - drawdownAmount;
            const nearFloorBalance = threshold + documentedRisk * 0.5;
            const nearFloorAccount = {
                ...teaserAccount('near-floor', {
                    accountSize: plan.accountSize,
                    firmId: plan.id.firm,
                    fundedOn: '2026-08-01',
                    planSerial: serializePlanId(plan.id),
                    purchasedOn: '2026-07-01',
                    stage: AccountStage.Funded,
                }),
                dashboardConvention: DashboardBalanceConvention.Nominal,
                firstFundedTradeOn: '2026-08-01',
                liveStartBalanceCents: null,
            } as unknown as ReturnType<typeof teaserAccount>;
            const nearFloorSnapshot = {
                accountId: 'near-floor',
                asOf: TODAY,
                balanceAtLastPayoutCents: null,
                balanceCents: usdCents(Math.round(nearFloorBalance * 100)),
                createdAt: new Date('2026-09-25T00:00:00Z'),
                cumulativePayoutCents: null,
                cycleBestDayProfitCents: null,
                dashboardFloorCents: null,
                evalBestDayProfitCents: null,
                floorAtLastPayoutCents: null,
                highestEodBalanceCents: usdCents(Math.round(peak * 100)),
                highestIntradayBalanceCents: null,
                id: 'snapshot-near-floor',
                lastPayoutOn: null,
                lastTradedOn: null,
                payoutsTaken: null,
                qualifyingDaysSinceLastPayout: null,
                tradingDays: 5,
                userId: USER_ID,
            } as unknown as OverviewSnapshotRow;

            const accountsWithNearFloor = [...ACCOUNTS, nearFloorAccount];
            harness.queries.set('account.list', answer(accountsWithNearFloor));
            harness.queries.set('event.list', answer([]));
            harness.queries.set(
                'snapshot.latestTwoForAll',
                answer([nearFloorSnapshot]),
            );
            await render();

            const accountStates = accountStatesForRows(
                USER_ID,
                TODAY,
                accountsWithNearFloor,
                [],
                PAYOUTS,
                [nearFloorSnapshot],
                DEFAULT_RULEBOOK.live.cushionPercent,
            );
            const alerts = portfolioAlerts({
                accounts: accountsWithNearFloor,
                accountStates,
                copyGroups: [],
                payouts: PAYOUTS,
                rulebook: DEFAULT_RULEBOOK,
                snapshots: [nearFloorSnapshot],
                today: TODAY,
            });
            expect(
                alerts.some((alert) => alert.kind === AlertKind.NearFloor),
            ).toBe(true);
            expect(statValue('Alerts')).toBe(String(alerts.length));
        });

        it('threads recorded events into the lifetime cap alert, not only into account state reconstruction', async () => {
            const mff = mffProPlan();
            const active = teaserAccount('mff-active', {
                accountSize: mff.id.accountSize,
                firmId: mff.id.firm,
                planSerial: serializePlanId(mff.id),
                stage: AccountStage.Funded,
            });
            const movedLive = teaserAccount('mff-moved-live', {
                accountSize: mff.id.accountSize,
                firmId: mff.id.firm,
                planSerial: serializePlanId(mff.id),
                stage: AccountStage.Live,
            });
            const mffPayout = (
                id: string,
                accountId: string,
                cents: number,
                paidOn: string,
            ): LedgerPayoutRow => ({
                accountId,
                approvedOn: null,
                grossCents: usdCents(cents),
                id,
                netCents: usdCents(cents),
                paidOn,
                requestedOn: paidOn,
                status: PayoutStatus.Paid,
                userId: USER_ID,
            });
            const mffPayouts = [
                mffPayout('mff-p1', movedLive.id, 1_000_000, '2026-02-01'),
                mffPayout('mff-p2', movedLive.id, 9_500_000, '2026-08-01'),
            ];
            const movedLiveEvent: LedgerEventRow = {
                accountId: movedLive.id,
                createdAt: new Date('2026-06-01T00:00:00Z'),
                id: 'moved-live-event',
                kind: AccountEventKind.MovedLive,
                occurredOn: '2026-06-01',
                userId: USER_ID,
            };
            harness.queries.set('account.list', answer([active, movedLive]));
            harness.queries.set('fee.list', answer([]));
            harness.queries.set('payout.list', answer(mffPayouts));
            harness.queries.set('event.list', answer([]));
            await render();
            const withoutEvent = Number(statValue('Alerts'));

            harness.queries.set('event.list', answer([movedLiveEvent]));
            await render();
            const withEvent = Number(statValue('Alerts'));

            expect(withEvent).toBe(withoutEvent - 1);
        });

        it('shows a compact setup checklist with the done count, a progress bar and one row per step once the ledger rows are loaded (PT-69, F-V28)', async () => {
            harness.queries.set('event.list', answer([]));
            await render();
            const checklist = container.querySelector(
                '[aria-labelledby="setup-checklist-compact"]',
            );
            expect(checklist?.textContent).toContain('Finish the first steps');
            expect(checklist?.textContent).toContain('1 of 4 steps done');
            expect(
                checklist?.querySelector('[aria-label="Progress"]'),
            ).not.toBeNull();
            expect(checklist?.textContent).toContain('Missing: Set a budget');
            expect(checklist?.textContent).not.toContain('expected net');
        });

        it('gives each open setup step one action to its fix and links each missing item (PT-89, F-V28)', async () => {
            harness.queries.set('event.list', answer([]));
            await render();
            const anchors = [...container.querySelectorAll('a')];
            const budget = anchors.find(
                (anchor) => anchor.textContent === 'Add a deposit',
            );
            expect(budget?.getAttribute('href')).toBe(
                routes.propCalculator.accounts.ledger,
            );
            const open = anchors.find(
                (anchor) => anchor.textContent === 'Open accounts',
            );
            expect(open?.closest('[data-slot="card-header"]')).not.toBeNull();
        });

        it('shows no setup checklist until the events are loaded, and still shows the totals', async () => {
            await render();
            expect(container.textContent).not.toContain(
                'Finish the first steps',
            );
            expect(statValue('Spend')).toBe(formatUsdCents(usdCents(20_000)));
        });

        it('counts the new capacity alert in the same count the overview lists (PT-69, F-V27)', async () => {
            const rulebook = {
                ...DEFAULT_RULEBOOK,
                bankroll: {
                    ...DEFAULT_RULEBOOK.bankroll,
                    dailyAccountCapacity: 1,
                },
            };
            harness.queries.set('rulebook.get', answer(rulebook));
            await render();
            const listed = portfolioAlerts({
                accounts: ACCOUNTS,
                accountStates: NO_ACCOUNT_STATES,
                copyGroups: [],
                payouts: PAYOUTS,
                rulebook,
                snapshots: [],
                today: TODAY,
            });
            expect(
                listed.some(
                    (alert) => alert.kind === AlertKind.CapacityExceeded,
                ),
            ).toBe(true);
            expect(statValue('Alerts')).toBe(String(listed.length));
        });

        it('keeps the totals and marks only the alert count unavailable when the bankroll transfers fail to load', async () => {
            harness.queries.set('bankroll.list', {
                data: undefined,
                error: { message: 'transfers down' },
                isError: true,
            });
            await render();
            expect(statValue('Spend')).toBe(formatUsdCents(usdCents(20_000)));
            expect(statValue('Alerts')).toBe(missingValueText());
            expect(container.textContent).toContain(
                'The alerts could not be checked: transfers down',
            );
        });

        it('waits for the alert inputs before showing totals', async () => {
            harness.queries.delete('rulebook.get');
            await render();
            expect(statValue('Alerts')).toBe('');
            expect(statValue('Spend')).toBe('');
            expect(container.textContent).toContain('Open accounts');
        });

        it('keeps the cash totals and marks only the alert count unavailable when an alert input fails', async () => {
            harness.queries.set('rulebook.get', {
                data: undefined,
                error: { message: 'Your stored rulebook is not valid: x' },
                isError: true,
            });
            await render();
            expect(statValue('Spend')).toBe(formatUsdCents(usdCents(20_000)));
            expect(statValue('Net')).toBe(formatUsdCents(usdCents(120_000)));
            expect(statValue('Alerts')).toBe(missingValueText());
            expect(container.textContent).toContain(
                'The alerts could not be checked: Your stored rulebook is not valid: x',
            );
            expect(container.textContent).not.toContain(
                'Your account totals could not be loaded',
            );
        });

        it('marks the alert count unavailable, not silently undercounted, when events fail to load', async () => {
            harness.queries.set('event.list', {
                data: undefined,
                error: { message: 'Your events could not be loaded: x' },
                isError: true,
            });
            await render();
            expect(statValue('Spend')).toBe(formatUsdCents(usdCents(20_000)));
            expect(statValue('Alerts')).toBe(missingValueText());
            expect(container.textContent).toContain(
                'The alerts could not be checked: Your events could not be loaded: x',
            );
        });

        it('keeps the loaded totals and says they are not refreshed after a failed refresh', async () => {
            const loaded = harness.queries.get('fee.list');
            harness.queries.set('fee.list', {
                data: loaded?.data,
                error: { message: 'boom' },
                isError: true,
            });
            await render();
            expect(statValue('Spend')).toBe(formatUsdCents(usdCents(20_000)));
            expect(container.textContent).toContain(
                'The account totals could not be refreshed',
            );
        });

        it('shows the load error instead of totals when a query fails', async () => {
            harness.queries.set('fee.list', {
                data: undefined,
                error: { message: 'boom' },
                isError: true,
            });
            await render();
            expect(container.textContent).toContain(
                'Your account totals could not be loaded: boom',
            );
            expect(statValue('Spend')).toBeNull();
        });
    });
});
