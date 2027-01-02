import { describe, expect, it, vi } from 'vitest';
import { ACCOUNT_DETAIL_TEXT } from '~tests/stubs/accountDetailText';
import { ACCOUNTS_TEXT, DUTCH_ACCOUNTS_TEXT } from '~tests/stubs/accountsText';
import { DUTCH_ENGINE_TEXT, ENGINE_TEXT } from '~tests/stubs/engineText';
import { DUTCH_OVERVIEW_TEXT, OVERVIEW_TEXT } from '~tests/stubs/overviewText';
import { TOOL_PAGES_TEXT } from '~tests/stubs/toolPagesText';
import {
    account,
    EVAL_PLAN,
    event,
    fee,
    firmStatement,
    FUNDED_RESET_PLAN,
    OTHER_FIRM_EVAL_PLAN,
    OTHER_USER_ID,
    payout,
    type PlanEntry,
    purchased,
    round,
    SAME_FIRM_SECOND_EVAL_PLAN,
    transfer,
} from '~tests/unit/lib/prop-accounts/metrics/ledgerFixtures';
import {
    TEST_ASSUMPTIONS,
    TEST_ASSUMPTIONS_TEXT,
} from '~tests/unit/lib/prop-calculator/fixtures/projectionAssumptions';

import {
    type AccountFromStateFigures,
    type DocumentedRunFigures,
    type OverviewOutcome,
    OverviewOutcomeKind,
    OverviewRequestGroup,
    overviewRequestKey,
    OverviewRequestKind,
    type PayoutSizeOptimumFigures,
    type PlanValuesFigures,
    type PortfolioProjectionFigures,
    ValueChainStepOutcomeKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import { accountAlerts } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/accountAlerts';
import { PENDING_FIGURE } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import {
    AccountFromStateViewKind,
    MilestoneValueViewKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/accountFromStateModel';
import { uniformSlotEngine } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/engineSlot';
import {
    hubPortfolioOf,
    setupChecklistCardOf,
    SetupRowStatus,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/hubPortfolio';
import { NO_OVERVIEW_ENGINE } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewEngine';
import {
    BankrollLossRiskKind,
    buildOverview,
    enteredMonthlyBudgetCentsOf,
    ExpectedNetStatus,
    FunnelCohortStage,
    isAwaitingOnlySnapshots,
    KpiState,
    loadFailureTitle,
    overviewAccountRequestsOf,
    overviewEngineRequestsOf,
    type OverviewExposure,
    type OverviewInputs,
    OverviewKpiKind,
    type OverviewLedger,
    type OverviewLedgerCards,
    type OverviewNextPayout,
    OverviewNoticeKind,
    type OverviewProjection,
    overviewProjectionRequestsOf,
    overviewValueRequestsOf,
    PayoutBalanceBandKey,
    PooledCapScope,
    scaleAtMultipleModel,
    scaleModelAtBudget,
    staleLoadNoticeOf,
    violationsFor,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import {
    accountStatesFromLoad,
    alertExtrasOf,
    alertsFor,
    availableBankrollCentsFor,
    combinedNote,
    decisionsCaveatFor,
    type OverviewAlert,
    type OverviewAlerts,
    type OverviewEngine,
    portfolioAlerts,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/portfolioAlerts';
import {
    ledgerOrDateFailure,
    type OverviewAccountRow,
    type OverviewDecisionRow,
    type OverviewPayoutRow,
    OverviewSectionStatus,
    type OverviewSnapshotRow,
    type OverviewViolationRow,
    portfolioLoad,
    type PortfolioQueries,
    type PortfolioRows,
    PortfolioSource,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/portfolioLoad';
import {
    accountEventKindLabel,
    feeKindLabel,
    payoutStatusLabel,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/recordLabels';
import {
    formatCurrency,
    formatDisplayDate,
    formatPercent,
    NOT_APPLICABLE,
} from '~/lib/format';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import type * as PropAccounts from '~/lib/prop-accounts';
import {
    AccountEventKind,
    AccountReadIssueKind,
    AccountStage,
    AccountStateKind,
    AccountStatus,
    AccountTracking,
    addIsoDays,
    AlertEvaluator,
    AlertKind,
    alertKindLabel,
    alertMessage,
    AlertSeverity,
    AlertSubjectKind,
    BankrollTransferKind,
    BustCause,
    costAnalytics,
    createAlertContext,
    cushionBoardOf,
    DashboardBalanceConvention,
    DEFAULT_ALERT_RULES,
    exposureOf,
    FeeKind,
    feePrefillCents,
    firmKeyId,
    FirmKeyKind,
    formatUsdCents,
    fundedWithdrawableDollarsOf,
    IsoDateError,
    type LedgerAccountRow,
    payoutReadinessBoardOf,
    PayoutReadinessRowKind,
    PayoutStatus,
    PortfolioLedger,
    realizedAttemptEconomics,
    rebuyLagDefault,
    replacementStats,
    ReportedPayoutBasis,
    roundCents,
    RoundStatus,
    RuleViolationKind,
    SampleLevel,
    setupChecklistOf,
    SetupStep,
    usdCents,
    usdCentsFromDollars,
    ViolationSource,
} from '~/lib/prop-accounts';
import {
    bankrollOf,
    scaleAtMeasuredMultiple,
    ScaleAtMultipleKind,
} from '~/lib/prop-accounts/bankroll';
import {
    AccountCapPolicyKind,
    CENTS_PER_DOLLAR,
    CumulativeAmountTrigger,
    DiscretionaryTrigger,
    dollars,
    findFirm,
    FirmAccountPolicy,
    FirmId,
    type Fraction0to1,
    type LiveTransitionTrigger,
    MffuVariant,
    PayoutCountPerAccountTrigger,
    PayoutCountTotalTrigger,
    PayoutGate,
    type Plan,
    PolicySourceKind,
    PolicyVerification,
    serializePlanId,
    type SharedPoolPolicy,
    SingleDayProfitTrigger,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    assumptionText,
    type CumulativePayoutTriggerAssumption,
    cumulativePayoutTriggerAssumption,
    DEFAULT_RULEBOOK,
    LifetimePayoutCapBasis,
    liveTransferAssumptionOf,
    type LiveTransferHazardAssumption,
    PayoutBlockReasonKind,
    RebuyLagBasis,
    SizingStage,
    StartBasis,
} from '~/lib/prop-calculator/advisor';
import {
    DocumentedPolicyTimelineGap,
    resolveDocumentedPayoutRequestSize,
} from '~/lib/prop-calculator/advisor/policy';
import {
    EvalMilestoneGap,
    MilestoneKind,
    ValueResultKind,
} from '~/lib/prop-calculator/advisor/value';
import { firmDataProvenance } from '~/lib/prop-calculator/describe';
import { fundedValueToAttemptCostLabel } from '~/lib/prop-calculator/economics';
import type { PortfolioTimelineResult } from '~/lib/prop-calculator/portfolioTimeline';
import {
    PropLimitRejection,
    PropQuota,
    PropRecord,
    type PropRejection,
    propRejectionOf,
    PropStoredRecordRejection,
} from '~/lib/schemas/propAccountOutputs';
import { routes } from '~/lib/site/routes';

const readinessOverride = vi.hoisted(() => ({
    rows: null as null | readonly unknown[],
}));

vi.mock('~/lib/prop-accounts', async (importOriginal) => {
    const actual = await importOriginal<typeof PropAccounts>();
    return {
        ...actual,
        payoutReadinessBoardOf: (
            ...parameters: Parameters<typeof actual.payoutReadinessBoardOf>
        ) => {
            const real = actual.payoutReadinessBoardOf(...parameters);
            return readinessOverride.rows === null
                ? real
                : {
                      ...real,
                      rows: readinessOverride.rows as typeof real.rows,
                  };
        },
    };
});

const EVAL_FIRM_KEY = firmKeyId({
    firmId: EVAL_PLAN.firm.id,
    kind: FirmKeyKind.Modeled,
});
const OTHER_FIRM_KEY = firmKeyId({
    firmId: OTHER_FIRM_EVAL_PLAN.firm.id,
    kind: FirmKeyKind.Modeled,
});

const TODAY = '2026-09-26';
const USER_ID = 'user-a';
const EXACT_IMPLIED_ATTEMPTS =
    35_000 / (feePrefillCents(EVAL_PLAN.plan, FeeKind.EvalPurchase) ?? NaN);
const PINNED_IMPLIED_ATTEMPTS = EXACT_IMPLIED_ATTEMPTS.toFixed(1);
const RULEBOOK_MESSAGE =
    'Your stored rulebook is not valid: x. Save a valid rulebook or reset it to the defaults';

function alertRichRows(): PortfolioRows {
    const pinned = pinnedRows();
    const [alpha, bravo] = pinned.accounts;
    if (alpha === undefined || bravo === undefined) {
        throw new Error('the pinned fixture has two accounts');
    }
    const groupId = 'group-mirror';
    const charlie = overviewAccount(
        account(EVAL_PLAN, {
            label: 'Charlie',
            purchasedOn: '2026-01-05',
        }),
    );
    const unknown = overviewAccount(
        account(EVAL_PLAN, {
            label: 'Unknown plan',
            planSerial: 'no-such-plan',
        }),
    );
    const badDate = overviewAccount(
        account(EVAL_PLAN, { label: 'Bad date', purchasedOn: '2026-02-30' }),
    );
    return {
        ...pinned,
        accounts: [
            { ...alpha, copyGroupId: groupId },
            bravo,
            { ...charlie, copyGroupId: groupId },
            unknown,
            badDate,
        ],
        copyGroups: [{ id: groupId, name: 'Mirror' }],
    };
}

function answered(rows: PortfolioRows): PortfolioQueries {
    return {
        [PortfolioSource.Accounts]: { data: rows.accounts, error: null },
        [PortfolioSource.CopyGroups]: { data: rows.copyGroups, error: null },
        [PortfolioSource.Decisions]: { data: rows.decisions, error: null },
        [PortfolioSource.Events]: { data: rows.events, error: null },
        [PortfolioSource.Fees]: { data: rows.fees, error: null },
        [PortfolioSource.FirmStatements]: {
            data: rows.firmStatements,
            error: null,
        },
        [PortfolioSource.Payouts]: { data: rows.payouts, error: null },
        [PortfolioSource.Rounds]: { data: rows.rounds, error: null },
        [PortfolioSource.Rulebook]: { data: rows.rulebook, error: null },
        [PortfolioSource.Snapshots]: { data: rows.snapshots, error: null },
        [PortfolioSource.Transfers]: { data: rows.transfers, error: null },
        [PortfolioSource.Violations]: { data: rows.violations, error: null },
    };
}

function awaitingOf(
    unavailable: readonly {
        readonly account: string;
        readonly isAwaitingSnapshot: boolean;
    }[],
): readonly (readonly [string, boolean])[] {
    return unavailable.map((row) => [row.account, row.isAwaitingSnapshot]);
}

function capAlertOf(rows: PortfolioRows): OverviewAlert | undefined {
    return readyAlerts(
        buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        ).alerts,
    ).find(
        (alert) =>
            alert.kindLabel ===
            alertKindLabel(ACCOUNTS_TEXT, AlertKind.LifetimeDollarCapNear),
    );
}

function cardsOf(rows: Partial<PortfolioRows>): OverviewLedgerCards {
    return readyCards(
        buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        ).ledger,
    );
}

function cents(value: number): string {
    return formatUsdCents(usdCents(value));
}

function decisionRow(
    overrides: Partial<OverviewDecisionRow> = {},
): OverviewDecisionRow {
    return {
        acceptedRiskCents: usdCents(2500),
        accountId: pinnedRows().accounts[0]?.id ?? '',
        actualRiskCents: null,
        createdAt: new Date('2026-07-05T10:00:00Z'),
        decidedOn: '2026-07-05',
        id: 'decision-1',
        ...overrides,
    };
}

function detailAlertsOf(
    rows: PortfolioRows,
    accountId: string,
    overrides: Partial<PortfolioQueries> = {},
): OverviewAlerts {
    const answeredRows = { ...answered(rows), ...overrides };
    return accountAlerts(
        ACCOUNT_DETAIL_TEXT,
        OVERVIEW_TEXT,
        ACCOUNTS_TEXT,
        ENGINE_TEXT,
        {
            accountId,
            queries: {
                [PortfolioSource.Accounts]:
                    answeredRows[PortfolioSource.Accounts],
                [PortfolioSource.CopyGroups]:
                    answeredRows[PortfolioSource.CopyGroups],
                [PortfolioSource.Payouts]:
                    answeredRows[PortfolioSource.Payouts],
                [PortfolioSource.Rulebook]:
                    answeredRows[PortfolioSource.Rulebook],
                [PortfolioSource.Snapshots]:
                    answeredRows[PortfolioSource.Snapshots],
            },
            today: TODAY,
        },
    );
}

function errorWith(message: string, data: unknown): Error {
    return Object.assign(new Error(message), { data });
}

function inputs(
    rows: Partial<PortfolioRows>,
    overrides: Partial<PortfolioQueries> = {},
): OverviewInputs {
    return {
        externalFirms: [],
        load: portfolioLoad({ ...answered(rowsOf(rows)), ...overrides }),
        today: TODAY,
        userId: USER_ID,
    };
}

function ledgerOnlyCards(): OverviewLedgerCards {
    const modeled = account(EVAL_PLAN, {
        fundedOn: '2026-09-10',
        label: 'Modeled',
        purchasedOn: '2026-09-01',
        stage: AccountStage.Funded,
    });
    const big = account(EVAL_PLAN, {
        accountSize: 150_000,
        label: 'Big',
        planLabel: 'Rapid 150K',
        planSerial: null,
        purchasedOn: '2026-09-01',
        stage: AccountStage.Funded,
        tracking: AccountTracking.LedgerOnly,
    });
    return cardsOf({
        accounts: [modeled, big].map(overviewAccount),
        events: [
            purchased(modeled),
            event(modeled, AccountEventKind.EvalPassed, '2026-09-10'),
        ],
        fees: [
            fee(modeled, FeeKind.EvalPurchase, 10_000, '2026-09-01'),
            fee(big, FeeKind.EvalPurchase, 30_000, '2026-09-01'),
        ],
    });
}

function mffProEntry(): PlanEntry {
    const firm = findFirm(FirmId.Mffu);
    if (firm === undefined) throw new Error('MFF firm missing');
    const plan = firm.findPlan({
        accountSize: 50_000,
        firm: FirmId.Mffu,
        variant: MffuVariant.Pro,
    });
    if (!plan) throw new Error('MFF Pro plan missing');
    return { firm, plan, serial: serializePlanId(plan.id) };
}

function multiSlotRows(): PortfolioRows {
    const alpha = account(EVAL_PLAN, {
        fundedOn: '2026-06-01',
        label: 'Alpha',
        purchasedOn: '2026-05-01',
        stage: AccountStage.Funded,
    });
    const bravo = account(EVAL_PLAN, {
        fundedOn: '2026-06-01',
        label: 'Bravo',
        purchasedOn: '2026-05-01',
        stage: AccountStage.Funded,
    });
    const paid = payout(alpha, 100_000, {
        netCents: 90_000,
        paidOn: '2026-06-15',
        requestedOn: '2026-06-10',
    });
    return rowsOf({
        accounts: [alpha, bravo].map(overviewAccount),
        events: [
            purchased(alpha),
            event(alpha, AccountEventKind.EvalPassed, '2026-06-01'),
            purchased(bravo),
            event(bravo, AccountEventKind.EvalPassed, '2026-06-01'),
        ],
        fees: [
            fee(alpha, FeeKind.EvalPurchase, 15_000, '2026-05-01'),
            fee(bravo, FeeKind.EvalPurchase, 15_000, '2026-05-01'),
        ],
        payouts: [paid],
    });
}

function overviewAccount(row: LedgerAccountRow): OverviewAccountRow {
    return {
        ...row,
        copyGroupId: null,
        dashboardConvention: DashboardBalanceConvention.Nominal,
        firstFundedTradeOn: null,
        liveStartBalanceCents: null,
        personalRules: {},
    };
}

function pinnedFixture(): OverviewInputs {
    return inputs(pinnedRows());
}

function pinnedRows(): PortfolioRows {
    const alpha = account(EVAL_PLAN, {
        fundedOn: '2026-06-20',
        label: 'Alpha',
        purchasedOn: '2026-06-01',
        stage: AccountStage.Funded,
    });
    const bravo = account(EVAL_PLAN, {
        label: 'Bravo',
        purchasedOn: '2026-07-01',
        status: AccountStatus.Busted,
    });
    const paid: OverviewPayoutRow = payout(alpha, 100_000, {
        netCents: 90_000,
        paidOn: '2026-08-15',
        requestedOn: '2026-08-10',
    });
    return rowsOf({
        accounts: [alpha, bravo].map(overviewAccount),
        events: [
            purchased(alpha),
            event(alpha, AccountEventKind.EvalPassed, '2026-06-20'),
            purchased(bravo),
            event(bravo, AccountEventKind.Busted, '2026-07-10'),
        ],
        fees: [
            fee(alpha, FeeKind.EvalPurchase, 15_000, '2026-06-01'),
            fee(alpha, FeeKind.Activation, 8000, '2026-06-20'),
            fee(bravo, FeeKind.EvalPurchase, 15_000, '2026-07-01'),
            fee(bravo, FeeKind.Refund, 3000, '2026-07-15'),
        ],
        payouts: [paid],
    });
}

function queries(overrides: Partial<PortfolioQueries>): PortfolioQueries {
    return { ...answered(pinnedRows()), ...overrides };
}

function readyAlerts(alerts: OverviewAlerts): readonly OverviewAlert[] {
    if (alerts.kind !== OverviewSectionStatus.Ready) {
        throw new Error(`alerts not ready: ${alerts.kind}`);
    }
    return alerts.alerts;
}

function readyCards(ledger: OverviewLedger): OverviewLedgerCards {
    if (ledger.kind !== OverviewSectionStatus.Ready) {
        throw new Error(`ledger not ready: ${ledger.kind}`);
    }
    return ledger;
}

function rejectedError(
    message: string,
    overrides: Partial<PropRejection>,
): Error {
    return errorWith(message, { propRejection: rejection(overrides) });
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

function rowsOf(rows: Partial<PortfolioRows>): PortfolioRows {
    return {
        [PortfolioSource.Accounts]: rows.accounts ?? [],
        [PortfolioSource.CopyGroups]: rows.copyGroups ?? [],
        [PortfolioSource.Decisions]: rows.decisions ?? [],
        [PortfolioSource.Events]: rows.events ?? [],
        [PortfolioSource.Fees]: rows.fees ?? [],
        [PortfolioSource.FirmStatements]: rows.firmStatements ?? [],
        [PortfolioSource.Payouts]: rows.payouts ?? [],
        [PortfolioSource.Rounds]: rows.rounds ?? [],
        [PortfolioSource.Rulebook]: rows.rulebook ?? DEFAULT_RULEBOOK,
        [PortfolioSource.Snapshots]: rows.snapshots ?? [],
        [PortfolioSource.Transfers]: rows.transfers ?? [],
        [PortfolioSource.Violations]: rows.violations ?? [],
    };
}

function snapshotRow(
    owner: LedgerAccountRow,
    overrides: Partial<OverviewSnapshotRow> = {},
): OverviewSnapshotRow {
    return {
        accountId: owner.id,
        asOf: '2026-09-05',
        balanceAtLastPayoutCents: null,
        balanceCents: usdCents(0),
        createdAt: new Date('2026-09-05T00:00:00Z'),
        cumulativePayoutCents: null,
        cycleBestDayProfitCents: null,
        dashboardFloorCents: usdCents(0),
        evalBestDayProfitCents: null,
        floorAtLastPayoutCents: null,
        highestEodBalanceCents: null,
        highestIntradayBalanceCents: null,
        id: `snapshot-${owner.id}`,
        lastPayoutOn: null,
        lastTradedOn: null,
        payoutsTaken: null,
        qualifyingDaysSinceLastPayout: null,
        tradingDays: null,
        userId: owner.userId,
        ...overrides,
    };
}

function unreadableRulebook(): PortfolioQueries[PortfolioSource.Rulebook] {
    return {
        data: undefined,
        error: rejectedError(RULEBOOK_MESSAGE, {
            record: PropRecord.Rulebook,
        }),
    };
}

function violationRow(
    overrides: Partial<OverviewViolationRow> = {},
): OverviewViolationRow {
    return {
        accountId: pinnedRows().accounts[0]?.id ?? '',
        costCents: usdCents(1000),
        kind: RuleViolationKind.Other,
        occurredOn: '2026-07-05',
        source: ViolationSource.Manual,
        ...overrides,
    };
}

describe('propRejectionOf', () => {
    it('reads the typed rejection a tRPC error carries in its data', () => {
        const carried = rejection({ recordId: 'account-1' });
        expect(
            propRejectionOf(
                errorWith('stored account is not valid', {
                    code: 'PRECONDITION_FAILED',
                    propRejection: carried,
                }),
            ),
        ).toEqual(carried);
    });

    it('reads a quota rejection with its limit', () => {
        const carried = rejection({
            limit: 100,
            quota: PropQuota.Scenarios,
            reason: PropLimitRejection.QuotaExceeded,
            record: null,
        });
        expect(
            propRejectionOf(errorWith('quota', { propRejection: carried })),
        ).toEqual(carried);
    });

    it.each([
        ['a plain error', new Error('network down')],
        ['a non-error value', { data: { propRejection: rejection({}) } }],
        ['an error whose data is not an object', errorWith('x', 'text')],
        ['an error whose data is null', errorWith('x', null)],
        ['an error without a rejection', errorWith('x', { code: 'X' })],
        [
            'a malformed rejection',
            errorWith('x', {
                propRejection: { ...rejection({}), reason: 'made-up' },
            }),
        ],
    ])('returns null for %s', (_, error) => {
        expect(propRejectionOf(error)).toBeNull();
    });
});

describe('portfolioLoad', () => {
    it('is ready in every section with every procedure answered', () => {
        const load = portfolioLoad(queries({}));
        expect(load.accounts.status).toBe(OverviewSectionStatus.Ready);
        expect(load.alerts.status).toBe(OverviewSectionStatus.Ready);
        expect(load.ledger.status).toBe(OverviewSectionStatus.Ready);
        expect(load.failures).toEqual([]);
        expect(load.stale).toEqual([]);
    });

    it('keeps a section pending while one of its procedures has no data and none failed', () => {
        const load = portfolioLoad(
            queries({
                [PortfolioSource.Events]: { data: undefined, error: null },
            }),
        );
        expect(load.ledger.status).toBe(OverviewSectionStatus.Pending);
        expect(load.alerts.status).toBe(OverviewSectionStatus.Ready);
        expect(load.failures).toEqual([]);
    });

    it('keeps the ledger section pending until the latest balances have loaded', () => {
        const load = portfolioLoad(
            queries({
                [PortfolioSource.Snapshots]: { data: undefined, error: null },
            }),
        );
        expect(load.ledger.status).toBe(OverviewSectionStatus.Pending);
        expect(load.alerts.status).toBe(OverviewSectionStatus.Pending);
        expect(load.failures).toEqual([]);
    });

    it('gives the rulebook retained cushion in cents once the rulebook has loaded, null before it loads', () => {
        const loaded = portfolioLoad(queries({}));
        expect(loaded.retainedCushionCents).toBe(usdCents(200_000));
        const pending = portfolioLoad(
            queries({
                [PortfolioSource.Rulebook]: { data: undefined, error: null },
            }),
        );
        expect(pending.retainedCushionCents).toBeNull();
    });

    it('fails only the sections that read a failed procedure, with a readable title and message', () => {
        const load = portfolioLoad(
            queries({
                [PortfolioSource.Events]: {
                    data: undefined,
                    error: rejectedError(
                        'More than 5000 account event rows match; narrow the date range or pick one account',
                        {
                            limit: 5000,
                            reason: PropLimitRejection.ListTooLarge,
                            record: PropRecord.Event,
                        },
                    ),
                },
                [PortfolioSource.Fees]: { data: undefined, error: null },
                [PortfolioSource.Rulebook]: unreadableRulebook(),
            }),
        );
        expect(
            load.failures.map((issue) => ({
                message: issue.error,
                source: issue.source,
                title: loadFailureTitle(OVERVIEW_TEXT, issue),
            })),
        ).toEqual([
            {
                message:
                    'More than 5000 account event rows match; narrow the date range or pick one account.',
                source: PortfolioSource.Events,
                title: 'Your events could not be loaded',
            },
            {
                message: `${RULEBOOK_MESSAGE}.`,
                source: PortfolioSource.Rulebook,
                title: 'Your rulebook could not be loaded',
            },
        ]);
        expect(load.accounts.status).toBe(OverviewSectionStatus.Ready);
        expect(load.ledger).toEqual({
            failed: [PortfolioSource.Events],
            status: OverviewSectionStatus.Failed,
        });
        expect(load.alerts).toEqual({
            failed: [PortfolioSource.Rulebook],
            status: OverviewSectionStatus.Failed,
        });
    });

    it('keeps cached data after a failed refetch and reports it as stale instead of failed', () => {
        const cached = pinnedRows().snapshots;
        const load = portfolioLoad(
            queries({
                [PortfolioSource.Snapshots]: {
                    data: cached,
                    error: new Error('Failed to fetch'),
                },
            }),
        );
        expect(load.failures).toEqual([]);
        expect(load.alerts.status).toBe(OverviewSectionStatus.Ready);
        expect(load.ledger.status).toBe(OverviewSectionStatus.Ready);
        expect(
            load.stale.map((issue) => ({
                ...staleLoadNoticeOf(OVERVIEW_TEXT, issue),
                source: issue.source,
            })),
        ).toEqual([
            {
                message:
                    'Failed to fetch. You see the last latest balances that loaded.',
                source: PortfolioSource.Snapshots,
                title: 'Your latest balances could not be refreshed',
            },
        ]);
    });
});

describe('buildOverview sections', () => {
    it('keeps the key figures and ledger cards when the rulebook cannot be read, and fails only the alerts', () => {
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(pinnedRows(), {
                [PortfolioSource.Rulebook]: unreadableRulebook(),
            }),
        );
        expect(model.hasAccounts).toBe(true);
        expect(readyCards(model.ledger).kpis[0]?.value).toBe(cents(35_000));
        expect(model.alerts).toEqual({
            kind: OverviewSectionStatus.Failed,
            message:
                'The alerts could not be checked: your rulebook could not be loaded.',
        });
    });

    it('keeps the alerts when a ledger procedure fails, and says which one', () => {
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(pinnedRows(), {
                [PortfolioSource.Events]: {
                    data: undefined,
                    error: new Error('timeout'),
                },
                [PortfolioSource.Fees]: {
                    data: undefined,
                    error: new Error('timeout'),
                },
            }),
        );
        expect(model.alerts.kind).toBe(OverviewSectionStatus.Ready);
        expect(model.ledger).toEqual({
            kind: OverviewSectionStatus.Failed,
            message:
                'Spend, payouts and net are not shown: your events and fees could not be loaded.',
        });
    });

    it('is pending in a section whose procedures are still loading', () => {
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(pinnedRows(), {
                [PortfolioSource.CopyGroups]: { data: undefined, error: null },
                [PortfolioSource.Payouts]: { data: undefined, error: null },
            }),
        );
        expect(model.alerts).toEqual({ kind: OverviewSectionStatus.Pending });
        expect(model.ledger).toEqual({ kind: OverviewSectionStatus.Pending });
    });

    it('has no accounts until the accounts are loaded', () => {
        const unloaded = inputs(pinnedRows(), {
            [PortfolioSource.Accounts]: {
                data: undefined,
                error: new Error('down'),
            },
        });
        expect(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                unloaded,
            ).hasAccounts,
        ).toBe(false);
    });
});

describe('buildOverview KPI row', () => {
    it('leads with spend, payouts received and net, then realized net per slot, the pending expected net, ROI, payout multiple, total funding and never puts average payout ahead of net or the monthly figures (VD-28)', () => {
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        expect(cards.kpis.map((kpi) => kpi.kind)).toEqual([
            OverviewKpiKind.Spend,
            OverviewKpiKind.PayoutsReceived,
            OverviewKpiKind.Net,
            OverviewKpiKind.RealizedNetPerSlot,
            OverviewKpiKind.ExpectedNet,
            OverviewKpiKind.Roi,
            OverviewKpiKind.TotalFunding,
            OverviewKpiKind.AveragePayout,
            OverviewKpiKind.WorstDay,
            OverviewKpiKind.FollowedRecommendations,
        ]);
    });

    it('pins the ledger figures of one fixture', () => {
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        expect(
            cards.kpis.map(({ detail, label, state, value }) => ({
                detail,
                label,
                state,
                value,
            })),
        ).toEqual([
            {
                detail: `After ${cents(3000)} in refunds`,
                label: 'Spend',
                state: KpiState.Ready,
                value: cents(35_000),
            },
            {
                detail: '1 payout',
                label: 'Payouts received',
                state: KpiState.Ready,
                value: cents(90_000),
            },
            {
                detail: null,
                label: 'Net',
                state: KpiState.Ready,
                value: cents(55_000),
            },
            {
                detail: 'Over 4 months, ± $304',
                label: 'Your own per account per month',
                state: KpiState.Ready,
                value: '$170',
            },
            {
                detail: 'Being calculated',
                label: 'Expected per account per month',
                state: KpiState.Pending,
                value: PENDING_FIGURE,
            },
            {
                detail: null,
                label: 'Return on spend',
                state: KpiState.Ready,
                value: '157%',
            },
            {
                detail: null,
                label: 'Total size of funded accounts',
                state: KpiState.Ready,
                value: cents(EVAL_PLAN.plan.id.accountSize * 100),
            },
            {
                detail: '1 payout',
                label: 'Average payout',
                state: KpiState.Ready,
                value: cents(90_000),
            },
            {
                detail: 'Needs two balances of an account',
                label: 'Worst day',
                state: KpiState.Ready,
                value: 'n/a',
            },
            {
                detail: 'No decisions yet',
                label: 'Advice followed',
                state: KpiState.Ready,
                value: 'n/a',
            },
        ]);
    });

    it('keeps the multiple, the return per year and the size of the evals one click away', () => {
        const { kpis } = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        const noteOf = (kind: OverviewKpiKind) =>
            kpis.find((kpi) => kpi.kind === kind)?.note;
        expect(noteOf(OverviewKpiKind.Roi)).toBe(
            'You got back 2.57× what you spent. Per year that is 486%.',
        );
        expect(noteOf(OverviewKpiKind.TotalFunding)).toBe(
            `Not your own money. Evals: ${cents(0)} in 0 accounts.`,
        );
    });

    it('shows n/a for ROI at zero spend and for a realized net with no funded slot-month', () => {
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs({}),
        );
        const cards = readyCards(model.ledger);
        const byKind = new Map(cards.kpis.map((kpi) => [kpi.kind, kpi]));
        expect(model.hasAccounts).toBe(false);
        expect(byKind.get(OverviewKpiKind.Roi)?.value).toBe('n/a');
        expect(byKind.get(OverviewKpiKind.Roi)?.detail).toBe('No spend yet');
        expect(byKind.get(OverviewKpiKind.RealizedNetPerSlot)).toMatchObject({
            detail: 'No funded month yet',
            state: KpiState.Ready,
            value: 'n/a',
        });
        expect(byKind.get(OverviewKpiKind.Net)?.state).toBe(KpiState.Ready);
    });

    it('shows a null standard error as n/a and flags payouts counted at gross', () => {
        const owner = account(EVAL_PLAN, {
            fundedOn: '2026-09-01',
            purchasedOn: '2026-09-01',
            stage: AccountStage.Funded,
        });
        const cards = cardsOf({
            accounts: [overviewAccount(owner)],
            events: [
                purchased(owner),
                event(owner, AccountEventKind.EvalPassed, '2026-09-01'),
            ],
            payouts: [payout(owner, 50_000, { paidOn: '2026-09-10' })],
        });
        const byKind = new Map(cards.kpis.map((kpi) => [kpi.kind, kpi]));
        expect(byKind.get(OverviewKpiKind.RealizedNetPerSlot)?.detail).toBe(
            'Over 1 month',
        );
        expect(byKind.get(OverviewKpiKind.PayoutsReceived)?.detail).toBe(
            '1 payout; 1 counted gross',
        );
        expect(byKind.get(OverviewKpiKind.Roi)?.value).toBe('n/a');
    });
});

describe('buildOverview cards', () => {
    it('pins the cap usage, cost, outcomes and replacement cards of the fixture', () => {
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        const plan = `${EVAL_PLAN.firm.displayName} ${EVAL_PLAN.plan.label}`;
        const cap = EVAL_PLAN.firm.maxFundedAccounts(EVAL_PLAN.plan);
        const freeSlots = String(Math.max(0, cap - 1));
        expect(cards.pooledCaps.rows).toEqual([
            expect.objectContaining({
                cap: String(cap),
                freeSlots,
                key: EVAL_PLAN.serial,
                note: null,
                plan,
                used: '1',
            }),
        ]);
        expect(cards.pooledCaps.leftOutNote).toBeNull();
        expect(cards.cost.perPlan).toEqual([
            {
                acquisitionSpend: cents(35_000),
                attempts: '2',
                attemptsSampleLevel: null,
                costPerAttempt: cents(17_500),
                costPerFunded: cents(35_000),
                fundedAccounts: '1',
                fundedSampleLevel: null,
                impliedAttempts: PINNED_IMPLIED_ATTEMPTS,
                key: EVAL_PLAN.serial,
                modeled: PENDING_FIGURE,
                modeledUnavailableReason: null,
                pendingEvalAccounts: '0',
                pendingSpend: cents(0),
                plan,
                realizedMinusModeled: PENDING_FIGURE,
                sortValues: {
                    acquisitionSpend: 35_000,
                    attempts: 2,
                    costPerAttempt: 17_500,
                    costPerFunded: 35_000,
                    fundedAccounts: 1,
                    impliedAttempts: expect.closeTo(
                        EXACT_IMPLIED_ATTEMPTS,
                        2,
                    ) as unknown,
                    modeled: null,
                    pendingEvalAccounts: 0,
                    pendingSpend: 0,
                    realizedMinusModeled: null,
                },
            },
        ]);
        expect(cards.cost.byFirm).toEqual([
            {
                amount: cents(35_000),
                firm: EVAL_PLAN.firm.displayName,
                key: EVAL_FIRM_KEY,
                sortValues: { amount: 35_000 },
            },
        ]);
        expect(cards.cost.byKind).toEqual([
            {
                amount: cents(8000),
                key: FeeKind.Activation,
                kind: 'Activation',
                sortValues: { amount: 8000 },
            },
            {
                amount: cents(30_000),
                key: FeeKind.EvalPurchase,
                kind: 'Eval bought',
                sortValues: { amount: 30_000 },
            },
            {
                amount: cents(-3000),
                key: FeeKind.Refund,
                kind: 'Refund',
                sortValues: { amount: -3000 },
            },
        ]);
        expect(cards.cost.disclosures).toEqual([
            'The number of attempts counts only those you passed or lost, not evals that are still open. An account without a listed plan always counts as one.',
            'The expected cost is being calculated.',
        ]);
        expect(cards.outcomes).toEqual({
            disclosures: [
                '1 funded account is still open and counts as kept, so the real figure can become lower.',
                'Accounts bought together in one copy group count once, as passed when more than half of them did.',
                'The expected figures are being calculated.',
            ],
            rateNote:
                'A percentage appears from 5 attempts, or from 5 funded accounts.',
            rows: [
                {
                    fundedSurvival: NOT_APPLICABLE,
                    fundedSurvivalCounts: '1 account',
                    key: EVAL_PLAN.serial,
                    modeledFundedSurvival: PENDING_FIGURE,
                    modeledPassRate: PENDING_FIGURE,
                    modeledSessionsToFunded: PENDING_FIGURE,
                    openFunded: '1',
                    passRate: NOT_APPLICABLE,
                    passRateCounts: '2 attempts',
                    plan,
                    sessionsToFunded: '15 days (from 1)',
                    sortValues: {
                        fundedSurvival: null,
                        modeledFundedSurvival: null,
                        modeledPassRate: null,
                        modeledSessionsToFunded: null,
                        openFunded: 1,
                        passRate: null,
                        sessionsToFunded: 15,
                    },
                },
            ],
        });
        const thresholdRows: Partial<PortfolioRows> = {
            ...pinnedRows(),
            rulebook: {
                ...DEFAULT_RULEBOOK,
                samples: {
                    ...DEFAULT_RULEBOOK.samples,
                    minEvalAttempts: 10,
                    minFundedAccounts: 1,
                },
            },
        };
        const withThresholds = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(thresholdRows),
            ).ledger,
        );
        expect(withThresholds.outcomes.rows[0]?.passRate).toBe('n/a');
        expect(withThresholds.outcomes.rows[0]?.sortValues).toMatchObject({
            fundedSurvival: 1,
            passRate: null,
        });
        expect(withThresholds.outcomes.rows[0]?.fundedSurvival).toBe(
            '100% (between 21% and 100%, from 1)',
        );
        expect(
            withThresholds.cost.byFirmAttemptCost[0]?.attemptsSampleLevel,
        ).toBe(SampleLevel.Low);
        expect(withThresholds.cost.byAccountSize[0]?.attemptsSampleLevel).toBe(
            SampleLevel.Low,
        );
        expect(withThresholds.cost.perPlan[0]?.fundedSampleLevel).toBe(
            SampleLevel.Adequate,
        );
        expect(withThresholds.replacement.rows[0]?.attemptsSampleLevel).toBe(
            SampleLevel.Low,
        );
        expect(withThresholds.firmReturns.rows[0]?.attemptsSampleLevel).toBe(
            SampleLevel.Low,
        );
        expect(withThresholds.firmReturns.rows[0]?.fundedSampleLevel).toBe(
            SampleLevel.Adequate,
        );
        expect(cards.replacement.rows).toEqual([
            {
                attempts: '2',
                attemptsPerFunded: '2',
                attemptsSampleLevel: null,
                key: EVAL_PLAN.serial,
                lag: 'n/a',
                plan,
                rebuyLag: 'The same day (you have not replaced one yet)',
                sortValues: {
                    attempts: 2,
                    attemptsPerFunded: 2,
                    lag: null,
                    rebuyLag: 0,
                    unmeasured: 0,
                },
                unmeasured: '0',
            },
        ]);
    });

    it('pins the funnel, diversification, statement and timeline of the fixture', () => {
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        expect(cards.funnel.rows).toEqual([
            {
                fees: cents(35_000),
                firm: EVAL_PLAN.firm.displayName,
                firstPayout: '1',
                funded: '1',
                key: EVAL_FIRM_KEY,
                movedLive: '0',
                net: cents(55_000),
                netPayouts: cents(90_000),
                passed: '1',
                payoutRate: NOT_APPLICABLE,
                purchased: '2',
                sortValues: {
                    fees: 35_000,
                    firstPayout: 1,
                    funded: 1,
                    movedLive: 0,
                    net: 55_000,
                    netPayouts: 90_000,
                    passed: 1,
                    payoutRate: null,
                    purchased: 2,
                    structuralBusts: 0,
                    unknownBusts: 1,
                    withinPlanBusts: 0,
                },
                structuralBusts: '0',
                unknownBusts: '1',
                withinPlanBusts: '0',
            },
        ]);
        expect(cards.funnel.unresolvedNote).toBeNull();
        expect(cards.funnel.biggestWeakness).toBe(
            'Your weakest stage appears once the simulation is done.',
        );
        expect(
            cards.funnel.disclosures.some((text) =>
                text.includes(
                    'A funded account counts once it has ended or is',
                ),
            ),
        ).toBe(true);
        expect(
            cards.funnel.disclosures.some((text) =>
                text.includes(
                    '“Rule broken” means that a rule was broken or you took too much risk. “Followed the plan” means that you kept to it and still lost.',
                ),
            ),
        ).toBe(true);
        expect(
            cards.funnel.disclosures.some((text) =>
                text.includes(
                    '“Rule broken” means that a rule was broken or you took too much risk. “Followed the plan” means that you kept to it and still lost.',
                ),
            ),
        ).toBe(true);
        expect(cards.diversification).toEqual({
            funding: [
                {
                    amount: cents(EVAL_PLAN.plan.id.accountSize * 100),
                    firm: EVAL_PLAN.firm.displayName,
                    key: EVAL_FIRM_KEY,
                    share: '100%',
                    sortValues: {
                        amount: EVAL_PLAN.plan.id.accountSize * 100,
                        share: 1,
                    },
                },
            ],
            payouts: [
                {
                    amount: cents(90_000),
                    firm: EVAL_PLAN.firm.displayName,
                    key: EVAL_FIRM_KEY,
                    share: '100%',
                    sortValues: { amount: 90_000, share: 1 },
                },
            ],
        });
        expect(cards.statement.months).toEqual([
            {
                cumulativeNet: cents(-23_000),
                isPartial: false,
                key: '2026-06',
                meetsMultipleTarget: null,
                meetsPayoutTarget: null,
                month: '2026-06',
                multiple: '0×',
                net: cents(-23_000),
                payoutCount: '0',
                payoutGrowth: 'n/a',
                payouts: cents(0),
                spend: cents(23_000),
                trailingThreeMonthMultiple: '0×',
            },
            {
                cumulativeNet: cents(-35_000),
                isPartial: false,
                key: '2026-07',
                meetsMultipleTarget: null,
                meetsPayoutTarget: null,
                month: '2026-07',
                multiple: '0×',
                net: cents(-12_000),
                payoutCount: '0',
                payoutGrowth: 'n/a',
                payouts: cents(0),
                spend: cents(12_000),
                trailingThreeMonthMultiple: '0×',
            },
            {
                cumulativeNet: cents(55_000),
                isPartial: false,
                key: '2026-08',
                meetsMultipleTarget: null,
                meetsPayoutTarget: null,
                month: '2026-08',
                multiple: 'n/a',
                net: cents(90_000),
                payoutCount: '1',
                payoutGrowth: 'n/a',
                payouts: cents(90_000),
                spend: cents(0),
                trailingThreeMonthMultiple: '2.57×',
            },
            {
                cumulativeNet: cents(55_000),
                isPartial: true,
                key: '2026-09',
                meetsMultipleTarget: null,
                meetsPayoutTarget: null,
                month: '2026-09',
                multiple: 'n/a',
                net: cents(0),
                payoutCount: '0',
                payoutGrowth: 'n/a',
                payouts: cents(0),
                spend: cents(0),
                trailingThreeMonthMultiple: '7.5×',
            },
        ]);
        expect(cards.statement.caveat).not.toContain('By month of purchase');
        expect(cards.statement.caveat).toBe(
            'A month mixes accounts you bought at different times.',
        );
        expect(
            cards.timeline.entries.map(
                ({ account: label, amount, description, on }) => ({
                    amount,
                    description,
                    label,
                    on,
                }),
            ),
        ).toEqual([
            {
                amount: `+${cents(90_000)}`,
                description: 'Payout paid',
                label: 'Alpha',
                on: '2026-08-15',
            },
            {
                amount: `+${cents(3000)}`,
                description: 'Refund',
                label: 'Bravo',
                on: '2026-07-15',
            },
            {
                amount: null,
                description: 'Lost',
                label: 'Bravo',
                on: '2026-07-10',
            },
            {
                amount: cents(-15_000),
                description: 'Eval bought',
                label: 'Bravo',
                on: '2026-07-01',
            },
            {
                amount: cents(-8000),
                description: 'Activation',
                label: 'Alpha',
                on: '2026-06-20',
            },
            {
                amount: null,
                description: 'Eval passed',
                label: 'Alpha',
                on: '2026-06-20',
            },
            {
                amount: cents(-15_000),
                description: 'Eval bought',
                label: 'Alpha',
                on: '2026-06-01',
            },
        ]);
    });

    it('lists pending acquisition spend and pending eval accounts beside the realized cost', () => {
        const open = account(EVAL_PLAN, { purchasedOn: '2026-09-01' });
        const cards = cardsOf({
            accounts: [overviewAccount(open)],
            events: [purchased(open)],
            fees: [fee(open, FeeKind.EvalPurchase, 15_000, '2026-09-01')],
        });
        expect(cards.cost.perPlan[0]).toMatchObject({
            acquisitionSpend: cents(0),
            costPerFunded: 'n/a',
            fundedAccounts: '0',
            pendingEvalAccounts: '1',
            pendingSpend: cents(15_000),
        });
    });

    it('shows cash received as positive and cash spent as negative, and no cash for an unpaid payout', () => {
        const owner = account(EVAL_PLAN, {
            fundedOn: '2026-09-02',
            label: 'Owner',
            purchasedOn: '2026-09-01',
            stage: AccountStage.Funded,
        });
        const cards = cardsOf({
            accounts: [overviewAccount(owner)],
            events: [
                purchased(owner),
                event(owner, AccountEventKind.EvalPassed, '2026-09-02'),
            ],
            fees: [
                fee(owner, FeeKind.EvalPurchase, 15_000, '2026-09-01'),
                fee(owner, FeeKind.Refund, 5000, '2026-09-03'),
            ],
            payouts: [
                payout(owner, 40_000, { paidOn: '2026-09-10' }),
                payout(owner, 60_000, {
                    paidOn: null,
                    requestedOn: '2026-09-12',
                    status: PayoutStatus.Requested,
                }),
                payout(owner, 70_000, {
                    paidOn: null,
                    requestedOn: '2026-09-14',
                    status: PayoutStatus.Denied,
                }),
            ],
        });
        const eventLabels = new Set(
            Object.values(AccountEventKind).map((kind) =>
                accountEventKindLabel(ACCOUNTS_TEXT, kind),
            ),
        );
        const cash = cards.timeline.entries
            .filter((row) => !eventLabels.has(row.description))
            .map(({ amount, description }) => ({ amount, description }));
        expect(
            cards.timeline.entries
                .filter((row) => row.amountCents !== null)
                .map(({ amountCents }) => amountCents),
        ).toEqual([40_000, 5000, -15_000]);
        expect(cash).toEqual([
            {
                amount: null,
                description: `Payout denied (${cents(70_000)}, not received)`,
            },
            {
                amount: null,
                description: `Payout requested (${cents(60_000)}, not received)`,
            },
            {
                amount: `+${cents(40_000)}`,
                description: 'Payout paid (counted gross)',
            },
            { amount: `+${cents(5000)}`, description: 'Refund' },
            {
                amount: cents(-15_000),
                description: 'Eval bought',
            },
        ]);
    });

    it('lists every timeline entry, newest first', () => {
        const owner = account(EVAL_PLAN, { purchasedOn: '2026-01-01' });
        const fees = Array.from({ length: 55 }, (_, index) =>
            fee(
                owner,
                FeeKind.Subscription,
                1000,
                `2026-0${String(1 + Math.floor(index / 28))}-${String((index % 28) + 1).padStart(2, '0')}`,
            ),
        );
        const cards = cardsOf({
            accounts: [overviewAccount(owner)],
            events: [purchased(owner)],
            fees,
        });
        expect(cards.timeline.entries).toHaveLength(55);
        expect(cards.timeline.entries[0]?.on).toBe('2026-02-27');
    });

    it('shows the payout multiple, accounts and dates per firm, with a noise verdict', () => {
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        expect(cards.firmReturns.rows).toEqual([
            {
                accounts: '2',
                accountsWithPayout: '1',
                attempts: '2',
                attemptsSampleLevel: null,
                coverageNote: null,
                firm: EVAL_PLAN.firm.displayName,
                firstPayoutOn: '15 Aug 2026',
                fundedAccounts: '1',
                fundedSampleLevel: null,
                key: EVAL_FIRM_KEY,
                lastPayoutOn: '15 Aug 2026',
                multiple: '2.57×',
                net: cents(55_000),
                payouts: cents(90_000),
                sortValues: {
                    accountsWithPayout: 1,
                    attempts: 2,
                    firstPayoutOn: '2026-08-15',
                    fundedAccounts: 1,
                    lastPayoutOn: '2026-08-15',
                    multiple: 900 / 350,
                    net: 55_000,
                    payouts: 90_000,
                    spend: 35_000,
                },
                spend: cents(35_000),
                verdict: 'Too few results',
            },
        ]);
    });

    it('shows repeatability over complete months and per funded slot', () => {
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        expect(cards.repeatability.overall).toMatchObject({
            count: '3',
            shareAtOrAboveTarget: null,
            sharePositive: NOT_APPLICABLE,
        });
        expect(cards.repeatability.perSlot).not.toBeNull();
    });

    it('shows the sample deviation once two months exist and n/a with a single complete month', () => {
        const three = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        const alpha = account(EVAL_PLAN, {
            label: 'Alpha',
            purchasedOn: '2026-08-10',
        });
        const single = cardsOf({
            accounts: [alpha].map(overviewAccount),
            events: [purchased(alpha)],
            fees: [fee(alpha, FeeKind.EvalPurchase, 15_000, '2026-08-10')],
        });
        expect(three.repeatability.overall?.standardDeviation).not.toBe(
            NOT_APPLICABLE,
        );
        expect(single.repeatability.overall).toMatchObject({
            count: '1',
            sharePositive: NOT_APPLICABLE,
            standardDeviation: NOT_APPLICABLE,
        });
    });

    it('shows a repeatability share at or above target once the rulebook sets one', () => {
        const load = inputs(pinnedRows(), {
            [PortfolioSource.Rulebook]: {
                data: {
                    ...DEFAULT_RULEBOOK,
                    review: {
                        ...DEFAULT_RULEBOOK.review,
                        monthlyPayoutTargetCents: 100_000,
                    },
                },
                error: null,
            },
        });
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                load,
            ).ledger,
        );
        expect(cards.repeatability.overall?.shareAtOrAboveTarget).toBe(
            NOT_APPLICABLE,
        );
    });

    it('gives the share at the portfolio target on the portfolio row only, never per slot (PT-57c)', () => {
        const load = inputs(multiSlotRows(), {
            [PortfolioSource.Rulebook]: {
                data: {
                    ...DEFAULT_RULEBOOK,
                    review: {
                        ...DEFAULT_RULEBOOK.review,
                        monthlyPayoutTargetCents: 100_000,
                    },
                },
                error: null,
            },
        });
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                load,
            ).ledger,
        );
        expect(
            cards.repeatability.overall?.shareAtOrAboveTarget,
        ).not.toBeNull();
        expect(cards.repeatability.perSlot).not.toBeNull();
        expect(cards.repeatability.perSlot?.shareAtOrAboveTarget).toBeNull();
    });

    it('shows a payout month with no fees as meeting its multiple target once the rulebook sets one', () => {
        const load = inputs(pinnedRows(), {
            [PortfolioSource.Rulebook]: {
                data: {
                    ...DEFAULT_RULEBOOK,
                    review: {
                        ...DEFAULT_RULEBOOK.review,
                        targetMonthlyMultiple: 2,
                    },
                },
                error: null,
            },
        });
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                load,
            ).ledger,
        );
        const august = cards.statement.months.find(
            (month) => month.key === '2026-08',
        );
        expect(august).toMatchObject({
            meetsMultipleTarget: true,
            multiple: 'n/a',
        });
    });

    it('shows cost per attempt by account size and firm, and discounts captured per firm', () => {
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        expect(cards.cost.byAccountSize).toEqual([
            {
                accountSize: '$50K',
                attempts: '2',
                attemptsSampleLevel: null,
                costPerAttempt: cents(17_500),
                key: String(EVAL_PLAN.plan.id.accountSize),
                sortValues: {
                    accountSize: EVAL_PLAN.plan.id.accountSize,
                    attempts: 2,
                    costPerAttempt: 17_500,
                    spend: 35_000,
                },
                spend: cents(35_000),
            },
        ]);
        expect(cards.cost.byFirmAttemptCost).toEqual([
            {
                attempts: '2',
                attemptsSampleLevel: null,
                costPerAttempt: cents(17_500),
                firm: EVAL_PLAN.firm.displayName,
                impliedAttempts: PINNED_IMPLIED_ATTEMPTS,
                key: EVAL_FIRM_KEY,
                retryFeeAttempts: '0',
                sortValues: {
                    attempts: 2,
                    costPerAttempt: 17_500,
                    impliedAttempts: expect.closeTo(
                        EXACT_IMPLIED_ATTEMPTS,
                        2,
                    ) as unknown,
                    retryFeeAttempts: 0,
                },
            },
        ]);
        expect(cards.cost.discountsByFirm).toEqual([
            {
                discount: cents(89_000),
                feesChecked: '4',
                firm: EVAL_PLAN.firm.displayName,
                key: EVAL_FIRM_KEY,
                sortValues: { discount: 89_000, feesChecked: 4 },
            },
        ]);
    });

    it('measures a firm mean attempts per month over every tracked month, not its own active window (old 1.00 and 0.67, new 0.25 and 0.50)', () => {
        const alpha = account(EVAL_PLAN, {
            label: 'Alpha',
            purchasedOn: '2026-06-01',
        });
        const bravoOne = account(OTHER_FIRM_EVAL_PLAN, {
            label: 'Bravo one',
            purchasedOn: '2026-07-01',
        });
        const bravoTwo = account(OTHER_FIRM_EVAL_PLAN, {
            label: 'Bravo two',
            purchasedOn: '2026-09-01',
        });
        const cards = cardsOf({
            accounts: [alpha, bravoOne, bravoTwo].map(overviewAccount),
            events: [
                purchased(alpha),
                purchased(bravoOne),
                purchased(bravoTwo),
            ],
        });
        expect(
            cards.attemptThroughput.months.map((month) => month.month),
        ).toEqual(['2026-06', '2026-07', '2026-08', '2026-09']);
        const alphaRow = cards.attemptThroughput.perFirm.find(
            (row) => row.key === EVAL_FIRM_KEY,
        );
        const bravoRow = cards.attemptThroughput.perFirm.find(
            (row) => row.key === OTHER_FIRM_KEY,
        );
        expect(alphaRow?.meanPerMonth).toBe('0.25');
        expect(bravoRow?.meanPerMonth).toBe('0.5');
        expect(alphaRow?.sortValues.meanPerMonth).toBe(0.25);
        expect(bravoRow?.sortValues.meanPerMonth).toBe(0.5);
    });
});

describe('buildOverview bankroll card (F-V3)', () => {
    it('computes available bankroll, deposits, withdrawals and money-weighted return from transfers and cash flow', () => {
        const alpha = account(EVAL_PLAN, {
            label: 'Alpha',
            purchasedOn: '2026-06-01',
        });
        const cards = cardsOf({
            accounts: [alpha].map(overviewAccount),
            events: [purchased(alpha)],
            fees: [fee(alpha, FeeKind.EvalPurchase, 15_000, '2026-06-01')],
            transfers: [
                transfer(BankrollTransferKind.Deposit, 100_000, '2026-05-01'),
                transfer(BankrollTransferKind.Withdrawal, 10_000, '2026-08-01'),
            ],
        });
        expect(cards.bankroll.deposits).toBe(cents(100_000));
        expect(cards.bankroll.withdrawals).toBe(cents(10_000));
        expect(cards.bankroll.reinvestedPayouts).toBe(cents(0));
        expect(cards.bankroll.available).toBe(cents(75_000));
    });

    it('shows the payouts that funded spend beyond the deposits', () => {
        const alpha = account(EVAL_PLAN, {
            label: 'Alpha',
            purchasedOn: '2026-06-01',
        });
        const cards = cardsOf({
            accounts: [alpha].map(overviewAccount),
            events: [purchased(alpha)],
            fees: [fee(alpha, FeeKind.EvalPurchase, 15_000, '2026-06-01')],
            payouts: [
                payout(alpha, 20_000, {
                    netCents: 20_000,
                    paidOn: '2026-07-01',
                    requestedOn: '2026-06-25',
                }),
            ],
            transfers: [
                transfer(BankrollTransferKind.Deposit, 10_000, '2026-05-01'),
                transfer(BankrollTransferKind.Withdrawal, 2000, '2026-08-01'),
            ],
        });
        expect(cards.bankroll.reinvestedPayouts).toBe(cents(5000));
        expect(cards.bankroll.available).toBe(cents(13_000));
        expect(cards.bankroll.deposits).toBe(cents(10_000));
        expect(cards.bankroll.undatedPaidPayoutsCaveat).toBeNull();
    });

    it('shows no deposit when none exists', () => {
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        expect(cards.bankroll.deposits).toBe(cents(0));
    });

    it('says that a paid payout without a paid date is left out of the available bankroll and of ROI', () => {
        const alpha = account(EVAL_PLAN, {
            label: 'Alpha',
            purchasedOn: '2026-06-01',
        });
        const cards = cardsOf({
            accounts: [alpha].map(overviewAccount),
            events: [purchased(alpha)],
            fees: [fee(alpha, FeeKind.EvalPurchase, 15_000, '2026-06-01')],
            payouts: [
                payout(alpha, 20_000, {
                    netCents: 20_000,
                    paidOn: null,
                    requestedOn: '2026-06-25',
                }),
            ],
            transfers: [
                transfer(BankrollTransferKind.Deposit, 100_000, '2026-05-01'),
            ],
        });
        const caveat = '1 payout has no date and is not counted here.';
        expect(cards.bankroll.undatedPaidPayoutsCaveat).toBe(caveat);
        expect(cards.bankroll.available).toBe(cents(85_000));
        expect(
            cards.kpis.find((kpi) => kpi.kind === OverviewKpiKind.Roi)?.note,
        ).toContain(caveat);
    });

    it('hides the scale-at-multiple line with NoEndedAccounts when no account has ended', () => {
        const alpha = account(EVAL_PLAN, {
            label: 'Alpha',
            purchasedOn: '2026-06-01',
        });
        const cards = cardsOf({
            accounts: [alpha].map(overviewAccount),
            events: [purchased(alpha)],
            rulebook: {
                ...DEFAULT_RULEBOOK,
                bankroll: {
                    ...DEFAULT_RULEBOOK.bankroll,
                    dailyAccountCapacity: 3,
                },
            },
        });
        expect(cards.bankroll.scale).toEqual({
            kind: ScaleAtMultipleKind.Unavailable,
            reason: 'No account has ended yet.',
        });
    });

    it('hides the scale-at-multiple line with CapacityNotSet when an account has ended but no capacity is set', () => {
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        expect(cards.bankroll.scale).toEqual({
            kind: ScaleAtMultipleKind.Unavailable,
            reason: 'Fill in your rulebook how many accounts you can trade a day.',
        });
    });

    it('shows the scale at the measured multiple once an account has ended and capacity is set', () => {
        const rows = pinnedRows();
        const cards = cardsOf({
            ...rows,
            rulebook: {
                ...DEFAULT_RULEBOOK,
                bankroll: {
                    ...DEFAULT_RULEBOOK.bankroll,
                    dailyAccountCapacity: 3,
                },
            },
        });
        const scale = cards.bankroll.scale;
        if (scale.kind !== ScaleAtMultipleKind.Available) {
            throw new Error(
                'expected the scale-at-multiple line to be available',
            );
        }
        expect(scale.n).toBe(1);
        expect(scale.sampleLevel).toBeNull();
    });

    it('projects the scale figure off filling the daily capacity once, not a day-scaled monthly rate', () => {
        const alpha = account(EVAL_PLAN, {
            label: 'Alpha',
            purchasedOn: '2026-06-01',
            status: AccountStatus.Closed,
        });
        const cards = cardsOf({
            accounts: [alpha].map(overviewAccount),
            events: [
                purchased(alpha),
                event(alpha, AccountEventKind.ClosedInactivity, '2026-07-01'),
            ],
            fees: [fee(alpha, FeeKind.EvalPurchase, 10_000, '2026-06-01')],
            payouts: [
                payout(alpha, 20_000, {
                    netCents: 20_000,
                    paidOn: '2026-07-01',
                    requestedOn: '2026-06-25',
                }),
            ],
            rulebook: {
                ...DEFAULT_RULEBOOK,
                bankroll: {
                    ...DEFAULT_RULEBOOK.bankroll,
                    dailyAccountCapacity: 3,
                },
            },
        });
        const scale = cards.bankroll.scale;
        if (scale.kind !== ScaleAtMultipleKind.Available) {
            throw new Error(
                'expected the scale-at-multiple line to be available',
            );
        }
        expect(scale.multiple).toBe('2×');
        expect(scale.budget).toBe(cents(30_000));
        expect(scale.budgetLabel).toBe(
            'all accounts you can trade a day, bought once',
        );
        expect(scale.projected).toBe(cents(60_000));
        expect(scale.projectionLabel).toBe('Expected back, bought once');
        expect(scale.cappedNote).toBeNull();
    });

    it('budgets the free funded slots at the cheapest measured attempt cost when the plan limit is below the capacity fill', () => {
        const alpha = account(EVAL_PLAN, {
            label: 'Alpha',
            purchasedOn: '2026-06-01',
            status: AccountStatus.Closed,
        });
        const cards = cardsOf({
            accounts: [alpha].map(overviewAccount),
            events: [
                purchased(alpha),
                event(alpha, AccountEventKind.ClosedInactivity, '2026-07-01'),
            ],
            fees: [fee(alpha, FeeKind.EvalPurchase, 10_000, '2026-06-01')],
            payouts: [
                payout(alpha, 20_000, {
                    netCents: 20_000,
                    paidOn: '2026-07-01',
                    requestedOn: '2026-06-25',
                }),
            ],
            rulebook: {
                ...DEFAULT_RULEBOOK,
                bankroll: {
                    ...DEFAULT_RULEBOOK.bankroll,
                    dailyAccountCapacity: 1000,
                },
            },
        });
        const scale = cards.bankroll.scale;
        if (scale.kind !== ScaleAtMultipleKind.Available) {
            throw new Error(
                'expected the scale-at-multiple line to be available',
            );
        }
        expect(scale.budgetLabel).toBe(
            'all accounts your plans still allow, bought once',
        );
        expect(scale.budget).not.toBe(cents(10_000_000));
    });

    it('projects no scaling when the plan funded cap leaves zero free slots', () => {
        const alpha = account(EVAL_PLAN, {
            label: 'Alpha',
            purchasedOn: '2026-06-01',
            status: AccountStatus.Closed,
        });
        const cap = EVAL_PLAN.firm.maxFundedAccounts(EVAL_PLAN.plan);
        const funded = Array.from({ length: cap }, (_, index) =>
            account(EVAL_PLAN, {
                fundedOn: '2026-06-10',
                label: `Funded ${String(index)}`,
                purchasedOn: '2026-06-01',
                stage: AccountStage.Funded,
            }),
        );
        const cards = cardsOf({
            accounts: [alpha, ...funded].map(overviewAccount),
            events: [
                purchased(alpha),
                event(alpha, AccountEventKind.ClosedInactivity, '2026-07-01'),
                ...funded.flatMap((row) => [
                    purchased(row),
                    event(row, AccountEventKind.EvalPassed, '2026-06-10'),
                ]),
            ],
            fees: [fee(alpha, FeeKind.EvalPurchase, 10_000, '2026-06-01')],
            payouts: [
                payout(alpha, 20_000, {
                    netCents: 20_000,
                    paidOn: '2026-07-01',
                    requestedOn: '2026-06-25',
                }),
            ],
            rulebook: {
                ...DEFAULT_RULEBOOK,
                bankroll: {
                    ...DEFAULT_RULEBOOK.bankroll,
                    dailyAccountCapacity: 1000,
                },
            },
        });
        const scale = cards.bankroll.scale;
        if (scale.kind !== ScaleAtMultipleKind.Available) {
            throw new Error(
                'expected the scale-at-multiple line to be available',
            );
        }
        expect(scale.budget).toBe(cents(0));
        expect(scale.projected).toBe(cents(0));
    });

    it('caps an entered monthly budget above the capacity fill and says so', () => {
        const model = scaleAtMultipleModel(
            OVERVIEW_TEXT,
            scaleAtMeasuredMultiple(
                {
                    interval: { lower: 1.5, upper: 2.5 },
                    n: 4,
                    value: 2,
                },
                {
                    capacityFillCents: 12_000,
                    enteredMonthlyCents: 20_000,
                    planLimitCents: null,
                },
                DEFAULT_RULEBOOK.samples,
            ),
        );
        if (model.kind !== ScaleAtMultipleKind.Available) {
            throw new Error('expected an available scale line');
        }
        expect(model.budget).toBe(cents(12_000));
        expect(model.cappedNote).toBe(
            `You cannot trade more accounts than ${cents(12_000)} buys, so that amount is used.`,
        );
        expect(model.projected).toBe(cents(24_000));
        expect(model.projectionLabel).toBe('Expected back, bought once');
    });

    it('labels the projection monthly only when the entered monthly budget is the budget used', () => {
        const model = scaleAtMultipleModel(
            OVERVIEW_TEXT,
            scaleAtMeasuredMultiple(
                {
                    interval: { lower: 1.5, upper: 2.5 },
                    n: 4,
                    value: 2,
                },
                {
                    capacityFillCents: 12_000,
                    enteredMonthlyCents: 10_000,
                    planLimitCents: null,
                },
                DEFAULT_RULEBOOK.samples,
            ),
        );
        if (model.kind !== ScaleAtMultipleKind.Available) {
            throw new Error('expected an available scale line');
        }
        expect(model.budgetLabel).toBe('the budget you entered');
        expect(model.cappedNote).toBeNull();
        expect(model.projected).toBe(cents(20_000));
        expect(model.projectionLabel).toBe('Expected back per month');
    });

    it('caps an entered monthly budget above the plan limits and names the plan limits', () => {
        const model = scaleAtMultipleModel(
            OVERVIEW_TEXT,
            scaleAtMeasuredMultiple(
                {
                    interval: { lower: 1.5, upper: 2.5 },
                    n: 4,
                    value: 2,
                },
                {
                    capacityFillCents: 50_000,
                    enteredMonthlyCents: 30_000,
                    planLimitCents: 8000,
                },
                DEFAULT_RULEBOOK.samples,
            ),
        );
        if (model.kind !== ScaleAtMultipleKind.Available) {
            throw new Error('expected an available scale line');
        }
        expect(model.cappedNote).toBe(
            `Your plans do not allow more accounts than ${cents(8000)} buys, so that amount is used.`,
        );
    });
});

describe('buildOverview payout sizes, funded payouts and attempt economics cards (F-V8, F-V9)', () => {
    it('shows payout size stats, the mean with n, and breakdowns by account size, firm and stage', () => {
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        expect(cards.payoutSizes.count).toBe(1);
        expect(cards.payoutSizes.mean).toBe(cents(90_000));
        expect(cards.payoutSizes.meanCaption).toBe('1 payout');
        expect(cards.payoutSizes.median).toBe(cents(90_000));
        expect(cards.payoutSizes.p10).toBe(cents(90_000));
        expect(cards.payoutSizes.p90).toBe(cents(90_000));
        expect(cards.payoutSizes.disclosures).toContain('Based on 1 payout.');
        expect(cards.payoutSizes.grossOnlyPayouts).toBe(0);
        expect(cards.payoutSizes.byAccountSize).toEqual([
            {
                accountSize: '$50K',
                count: '1',
                key: String(EVAL_PLAN.plan.id.accountSize),
                mean: cents(90_000),
                sortValues: {
                    accountSize: EVAL_PLAN.plan.id.accountSize,
                    count: 1,
                    mean: 90_000,
                },
            },
        ]);
        expect(cards.payoutSizes.byFirm).toEqual([
            {
                count: '1',
                firm: EVAL_PLAN.firm.displayName,
                key: EVAL_FIRM_KEY,
                mean: cents(90_000),
                sortValues: { count: 1, mean: 90_000 },
            },
        ]);
        expect(cards.payoutSizes.byStage).toHaveLength(1);
        expect(cards.payoutSizes.byStage[0]).toMatchObject({
            count: '1',
            mean: cents(90_000),
        });
        expect(cards.payoutSizes.sizesDollars).toEqual([900]);
    });

    it('flags a payout counted at gross in a disclosure', () => {
        const owner = account(EVAL_PLAN, {
            fundedOn: '2026-09-01',
            purchasedOn: '2026-09-01',
            stage: AccountStage.Funded,
        });
        const cards = cardsOf({
            accounts: [overviewAccount(owner)],
            events: [
                purchased(owner),
                event(owner, AccountEventKind.EvalPassed, '2026-09-01'),
            ],
            payouts: [payout(owner, 50_000, { paidOn: '2026-09-10' })],
        });
        expect(cards.payoutSizes.grossOnlyPayouts).toBe(1);
        expect(cards.payoutSizes.disclosures).toEqual([
            'Based on 1 payout.',
            '1 payout is counted gross.',
            'Not checked yet whether enough was left in the account.',
        ]);
    });

    it('says on the statement month row how many paid payouts are counted at gross only (PT-113)', () => {
        const owner = account(EVAL_PLAN, {
            fundedOn: '2026-09-01',
            purchasedOn: '2026-09-01',
            stage: AccountStage.Funded,
        });
        const cards = cardsOf({
            accounts: [overviewAccount(owner)],
            events: [
                purchased(owner),
                event(owner, AccountEventKind.EvalPassed, '2026-09-01'),
            ],
            payouts: [payout(owner, 50_000, { paidOn: '2026-09-10' })],
        });
        const september = cards.statement.months.find(
            (month) => month.month === '2026-09',
        );
        expect(september?.payoutCount).toBe('1 (1 payout counted gross)');
    });

    it('discloses that low-balance monitoring approximates the balance at payout from the latest snapshot once a snapshot is stored and the rulebook has loaded', () => {
        const owner = account(EVAL_PLAN, {
            fundedOn: '2026-09-01',
            purchasedOn: '2026-09-01',
            stage: AccountStage.Funded,
        });
        const cards = cardsOf({
            accounts: [overviewAccount(owner)],
            events: [
                purchased(owner),
                event(owner, AccountEventKind.EvalPassed, '2026-09-01'),
            ],
            payouts: [
                payout(owner, 50_000, {
                    netCents: 50_000,
                    paidOn: '2026-09-10',
                }),
            ],
            snapshots: [
                snapshotRow(owner, {
                    balanceCents: usdCents(500_000),
                    dashboardFloorCents: usdCents(0),
                }),
            ],
        });
        expect(cards.payoutSizes.lowBalanceCount).toBe(0);
        expect(
            cards.payoutSizes.disclosures.some((text) =>
                text.includes(
                    'This uses the last balance before each payout, so it can be wrong when that balance is old.',
                ),
            ),
        ).toBe(true);
    });

    it('falls back to the not-wired disclosure while the rulebook has not loaded', () => {
        const overviewInputs = inputs(pinnedRows(), {
            [PortfolioSource.Rulebook]: { data: undefined, error: null },
        });
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                overviewInputs,
            ).ledger,
        );
        expect(
            cards.payoutSizes.disclosures.some((text) =>
                text.includes(
                    'Not checked yet whether enough was left in the account.',
                ),
            ),
        ).toBe(true);
    });

    it('flags a payout low-balance using the latest snapshot balance and the rulebook retained cushion', () => {
        const owner = account(EVAL_PLAN, {
            fundedOn: '2026-09-01',
            purchasedOn: '2026-09-01',
            stage: AccountStage.Funded,
        });
        const cards = cardsOf({
            accounts: [overviewAccount(owner)],
            events: [
                purchased(owner),
                event(owner, AccountEventKind.EvalPassed, '2026-09-01'),
            ],
            payouts: [
                payout(owner, 50_000, {
                    netCents: 50_000,
                    paidOn: '2026-09-10',
                }),
            ],
            snapshots: [
                snapshotRow(owner, {
                    balanceCents: usdCents(150_000),
                    dashboardFloorCents: usdCents(50_000),
                }),
            ],
        });
        expect(cards.payoutSizes.lowBalanceCount).toBe(1);
        expect(cards.payoutSizes.disclosures).toContain(
            '1 payout left little in the account.',
        );
    });

    it('takes a payout requested after the snapshot off its balance before it compares the cushion (PT-57d)', () => {
        const owner = account(EVAL_PLAN, {
            fundedOn: '2026-09-01',
            purchasedOn: '2026-09-01',
            stage: AccountStage.Funded,
        });
        const lowBalanceCount = (requestedOn: string) =>
            cardsOf({
                accounts: [overviewAccount(owner)],
                events: [
                    purchased(owner),
                    event(owner, AccountEventKind.EvalPassed, '2026-09-01'),
                ],
                payouts: [
                    payout(owner, 100_000, {
                        netCents: 80_000,
                        paidOn: '2026-09-10',
                        requestedOn,
                    }),
                ],
                snapshots: [
                    snapshotRow(owner, {
                        asOf: '2026-09-05',
                        balanceCents: usdCents(290_000),
                        dashboardFloorCents: usdCents(0),
                    }),
                ],
            }).payoutSizes.lowBalanceCount;
        expect(lowBalanceCount('2026-09-08')).toBe(1);
        expect(lowBalanceCount('2026-09-05')).toBe(0);
    });

    it('uses the latest snapshot on or before the payout date, not a later snapshot recorded after it', () => {
        const owner = account(EVAL_PLAN, {
            fundedOn: '2026-09-01',
            purchasedOn: '2026-09-01',
            stage: AccountStage.Funded,
        });
        const cards = cardsOf({
            accounts: [overviewAccount(owner)],
            events: [
                purchased(owner),
                event(owner, AccountEventKind.EvalPassed, '2026-09-01'),
            ],
            payouts: [
                payout(owner, 50_000, {
                    netCents: 50_000,
                    paidOn: '2026-09-10',
                }),
            ],
            snapshots: [
                snapshotRow(owner, {
                    asOf: '2026-09-05',
                    balanceCents: usdCents(500_000),
                    dashboardFloorCents: usdCents(0),
                    id: 'snapshot-before-payout',
                }),
                snapshotRow(owner, {
                    asOf: '2026-09-20',
                    balanceCents: usdCents(10_000),
                    dashboardFloorCents: usdCents(0),
                    id: 'snapshot-after-payout',
                }),
            ],
        });
        expect(cards.payoutSizes.lowBalanceCount).toBe(0);
    });

    it('never flags low balance when no snapshot is stored for the account', () => {
        const owner = account(EVAL_PLAN, {
            fundedOn: '2026-09-01',
            purchasedOn: '2026-09-01',
            stage: AccountStage.Funded,
        });
        const cards = cardsOf({
            accounts: [overviewAccount(owner)],
            events: [
                purchased(owner),
                event(owner, AccountEventKind.EvalPassed, '2026-09-01'),
            ],
            payouts: [
                payout(owner, 50_000, {
                    netCents: 50_000,
                    paidOn: '2026-09-10',
                }),
            ],
        });
        expect(cards.payoutSizes.lowBalanceCount).toBe(0);
        expect(
            cards.payoutSizes.disclosures.some((text) =>
                text.includes(
                    'Not checked yet whether enough was left in the account.',
                ),
            ),
        ).toBe(true);
        expect(
            cards.payoutSizes.disclosures.some((text) =>
                text.includes('latest recorded snapshot balance'),
            ),
        ).toBe(false);
    });

    it('never flags low balance when the stored snapshot has no dashboard floor', () => {
        const owner = account(EVAL_PLAN, {
            fundedOn: '2026-09-01',
            purchasedOn: '2026-09-01',
            stage: AccountStage.Funded,
        });
        const cards = cardsOf({
            accounts: [overviewAccount(owner)],
            events: [
                purchased(owner),
                event(owner, AccountEventKind.EvalPassed, '2026-09-01'),
            ],
            payouts: [
                payout(owner, 50_000, {
                    netCents: 50_000,
                    paidOn: '2026-09-10',
                }),
            ],
            snapshots: [
                snapshotRow(owner, {
                    balanceCents: usdCents(1000),
                    dashboardFloorCents: null,
                }),
            ],
        });
        expect(cards.payoutSizes.lowBalanceCount).toBe(0);
    });

    it('lists a funded account younger than the horizon as open in the payout-count distribution (old 0 open and 1 with one payout, new 1 open and none), with the modeled distribution disclosed as pending', () => {
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        const row = cards.fundedPayouts.rows.find(
            (candidate) => candidate.key === EVAL_PLAN.serial,
        );
        expect(cards.fundedPayouts.horizonDays).toBe(365);
        expect(row?.openAccounts).toBe('1');
        expect(row?.counts[0]).toBe('0');
        expect(row?.counts[1]).toBe('0');
        expect(
            cards.fundedPayouts.disclosures.some((text) =>
                text.includes('is being calculated.'),
            ),
        ).toBe(true);
    });

    it('gives realized attempt economics per plan with the open funded account out of the strict cohort (old attempts 2, payouts per paid funded 1.00, average payout 900 dollars, EV 275 dollars; new 1, n/a, n/a, -120 dollars)', () => {
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        const row = cards.attemptEconomics.rows.find(
            (candidate) => candidate.key === EVAL_PLAN.serial,
        );
        expect(cards.attemptEconomics.horizonDays).toBe(365);
        expect(row?.attemptCost).toBe(cents(17_500));
        expect(row?.attempts).toBe('1');
        expect(row?.passRate).toBe(NOT_APPLICABLE);
        expect(row?.payoutRate).toBe(NOT_APPLICABLE);
        expect(row?.payoutsPerPaidFunded).toBe(NOT_APPLICABLE);
        expect(row?.averagePayout).toBe(NOT_APPLICABLE);
        expect(row?.realizedEvPerAttempt).toBe(cents(-12_000));
        expect(row?.marginAboveBreakeven).toBe(NOT_APPLICABLE);
        expect(row?.breakevenPassRate).toBe(NOT_APPLICABLE);
        expect(row?.fundedValue).toBe(NOT_APPLICABLE);
        expect(
            cards.attemptEconomics.disclosures.some((text) =>
                text.includes(
                    'You are above break-even when even your lowest likely pass rate is.',
                ),
            ),
        ).toBe(true);
    });

    it('leaves attempt economics figures as n/a for a plan with no ended attempt', () => {
        const open = account(EVAL_PLAN, { purchasedOn: '2026-09-01' });
        const cards = cardsOf({
            accounts: [overviewAccount(open)],
            events: [purchased(open)],
        });
        const row = cards.attemptEconomics.rows.find(
            (candidate) => candidate.key === EVAL_PLAN.serial,
        );
        expect(row?.attempts).toBe('0');
        expect(row?.attemptCost).toBe(NOT_APPLICABLE);
        expect(row?.marginAboveBreakeven).toBe(NOT_APPLICABLE);
        expect(row?.realizedEvPerAttempt).toBe(NOT_APPLICABLE);
    });
});

describe('buildOverview notices', () => {
    it('always discloses the bounded event window', () => {
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        expect(cards.notices).toEqual([
            {
                kind: OverviewNoticeKind.EventWindow,
                message: 'Events older than 3 years are not counted.',
            },
        ]);
    });

    it('warns about timeline mismatches, rejected events, unresolved plans, read issues, undated payouts, unmeasured slots and foreign rows', () => {
        const mismatch = account(EVAL_PLAN, {
            label: 'Mismatch',
            status: AccountStatus.Busted,
        });
        const rejected = account(EVAL_PLAN, {
            label: 'Rejected',
            readIssues: [{ kind: AccountReadIssueKind.CorruptPersonalRules }],
        });
        const unknown = account(EVAL_PLAN, {
            label: 'Unknown',
            planSerial: 'no-such-plan',
        });
        const unmeasured = account(EVAL_PLAN, {
            fundedOn: null,
            label: 'Unmeasured',
            stage: AccountStage.Funded,
        });
        const cards = cardsOf({
            accounts: [mismatch, rejected, unknown, unmeasured].map(
                overviewAccount,
            ),
            events: [
                purchased(mismatch),
                purchased(rejected),
                event(rejected, AccountEventKind.MovedLive, '2026-09-02'),
                event(
                    account(EVAL_PLAN, { userId: OTHER_USER_ID }),
                    AccountEventKind.Purchased,
                    '2026-09-01',
                ),
            ],
            payouts: [
                payout(unmeasured, 50_000, {
                    paidOn: null,
                    requestedOn: '2026-09-05',
                }),
                payout(mismatch, 20_000, { paidOn: '2026-09-10' }),
            ],
        });
        const byKind = new Map(
            cards.notices.map((notice) => [notice.kind, notice.message]),
        );
        expect(byKind.get(OverviewNoticeKind.TimelineMismatch)).toBe(
            'The events of 1 account do not fit its current stage: Mismatch. The figures follow the events.',
        );
        expect(byKind.get(OverviewNoticeKind.RejectedEvents)).toBe(
            '1 event does not fit the history of the account and is not counted.',
        );
        expect(byKind.get(OverviewNoticeKind.UnresolvedAccounts)).toBe(
            '1 account has an old plan: Unknown. It counts in the money, not in the figures per plan.',
        );
        expect(byKind.get(OverviewNoticeKind.ReadIssues)).toBe(
            'Your own limits of 1 account cannot be read: Rejected. There is no advice until this is repaired.',
        );
        expect(byKind.get(OverviewNoticeKind.UndatedPaidPayouts)).toBe(
            '1 payout has no date and is not counted per month. Fill in the date.',
        );
        expect(byKind.get(OverviewNoticeKind.UnmeasuredSlots)).toContain(
            '1 funded account has no funded',
        );
        expect(byKind.get(OverviewNoticeKind.UnmatchedRows)).toBe(
            '1 row has no account and is not counted.',
        );
    });
});

describe('buildOverview with ledger-only accounts', () => {
    it('says in a notice which accounts are ledger only and which figures leave them out', () => {
        const notice = ledgerOnlyCards().notices.find(
            (candidate) =>
                candidate.kind === OverviewNoticeKind.LedgerOnlyAccounts,
        );
        expect(notice?.message).toBe(
            '1 account has no plan: Big. It counts in the money, not in the figures per plan.',
        );
    });

    it('says on the cost, outcomes, caps and funnel cards that ledger-only accounts are not in their plan rows', () => {
        const cards = ledgerOnlyCards();
        expect(cards.cost.disclosures).toContain(
            `${cents(30_000)} for 1 account without a plan is only in the table per firm.`,
        );
        expect(cards.outcomes.disclosures).toContain(
            '1 account without a plan is not counted.',
        );
        expect(cards.pooledCaps.leftOutNote).toBe(
            '1 account without a plan is not counted here. Check the limit of the firm for it yourself.',
        );
        expect(cards.funnel.unresolvedNote).toBe(
            '1 account without a plan counts with its current stage and payouts.',
        );
    });

    it('names a firm of your own in the firm tables instead of an unlisted firm', () => {
        const hola = { id: 'firm-hola', name: 'Hola Prime' };
        const seat = account(EVAL_PLAN, {
            accountSize: 100_000,
            externalFirmId: hola.id,
            firmId: null,
            label: 'Seat',
            planLabel: 'Hola 100K',
            planSerial: null,
            stage: AccountStage.Funded,
            tracking: AccountTracking.LedgerOnly,
        });
        const paid = payout(seat, 50_000, {
            netCents: 40_000,
            paidOn: TODAY,
            requestedOn: TODAY,
        });
        const purchase = fee(seat, FeeKind.EvalPurchase, 20_000, TODAY);
        const rows = inputs({
            accounts: [overviewAccount(seat)],
            fees: [purchase],
            payouts: [paid],
        });
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                {
                    ...rows,
                    externalFirms: [hola],
                },
            ).ledger,
        );
        const firmNames = [
            ...cards.cost.byFirm,
            ...cards.funnel.rows,
            ...cards.diversification.funding,
            ...cards.diversification.payouts,
        ].map((row) => row.firm);
        expect(firmNames).toHaveLength(4);
        expect(new Set(firmNames)).toEqual(new Set([hola.name]));
    });

    it('counts the ledger-only accounts left out of realized net per slot beside that figure', () => {
        const perSlot = ledgerOnlyCards().kpis.find(
            (kpi) => kpi.kind === OverviewKpiKind.RealizedNetPerSlot,
        );
        expect(perSlot?.note).toBe('1 account without a plan not counted');
        const modeledOnly = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        ).kpis.find((kpi) => kpi.kind === OverviewKpiKind.RealizedNetPerSlot);
        expect(modeledOnly?.note).toBeNull();
    });
});

describe('buildOverview alerts', () => {
    it('runs the full default evaluator, sorted and labeled, and lists invalid stored dates', () => {
        const unknown = overviewAccount(
            account(EVAL_PLAN, {
                label: 'Unknown plan',
                planSerial: 'no-such-plan',
            }),
        );
        const badDate = overviewAccount(
            account(EVAL_PLAN, {
                label: 'Bad date',
                purchasedOn: '2026-02-30',
            }),
        );
        const rows = rowsOf({ accounts: [unknown, badDate] });
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        );
        const expected = new AlertEvaluator(DEFAULT_ALERT_RULES).evaluate(
            createAlertContext({
                accounts: rows.accounts,
                accountStates: [],
                copyGroups: rows.copyGroups,
                payouts: rows.payouts,
                rulebook: rows.rulebook,
                snapshots: rows.snapshots,
                today: TODAY,
            }),
        );
        expect(expected.length).toBeGreaterThan(1);
        const alerts = readyAlerts(model.alerts);
        expect(alerts.map((alert) => alert.kindLabel)).toEqual(
            expected.map((alert) => alertKindLabel(ACCOUNTS_TEXT, alert.kind)),
        );
        expect(alerts.map((alert) => alert.message)).toEqual(
            expected.map((alert) =>
                alertMessage(ACCOUNTS_TEXT, ENGINE_TEXT, alert),
            ),
        );
        expect(
            alerts.some(
                (alert) =>
                    alert.kindLabel ===
                        alertKindLabel(
                            ACCOUNTS_TEXT,
                            AlertKind.InvalidStoredDate,
                        ) && alert.subjectLabel === 'Bad date',
            ),
        ).toBe(true);
        expect(new Set(alerts.map((alert) => alert.key)).size).toBe(
            alerts.length,
        );
    });

    it('fails the ledger cards loudly on a stored date that is not a calendar date, and keeps the alerts', () => {
        const badDate = overviewAccount(
            account(EVAL_PLAN, {
                label: 'Bad date',
                purchasedOn: '2026-02-30',
            }),
        );
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs({ accounts: [badDate] }),
        );
        expect(model.ledger).toEqual({
            kind: OverviewSectionStatus.Failed,
            message:
                'Your ledger could not be added up: Not a calendar date: "2026-02-30". Correct the date that is in the alerts.',
        });
        expect(readyAlerts(model.alerts).length).toBeGreaterThan(0);
    });

    it('counts the same alerts through portfolioAlerts', () => {
        const rows = pinnedRows();
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        );
        expect(
            portfolioAlerts({
                ...rows,
                accountStates: [],
                rounds: [],
                today: TODAY,
            }).length,
        ).toBe(readyAlerts(model.alerts).length);
    });

    it("threads the ledger's recorded events into the lifetime cap alert, so a moved-live account's pre-move payouts count as certain", () => {
        const mff = mffProEntry();
        const active = account(mff, {
            label: 'Active',
            purchasedOn: '2026-01-01',
            stage: AccountStage.Funded,
        });
        const movedLive = account(mff, {
            label: 'Moved live',
            purchasedOn: '2026-01-01',
            stage: AccountStage.Live,
        });
        const accounts = [active, movedLive].map(overviewAccount);
        const payouts = [
            payout(active, 4_000_000, {
                netCents: 4_000_000,
                paidOn: '2026-02-01',
            }),
            payout(movedLive, 6_000_000, {
                netCents: 6_000_000,
                paidOn: '2026-03-01',
            }),
            payout(movedLive, 3_000_000, {
                netCents: 3_000_000,
                paidOn: '2026-07-01',
            }),
        ];
        const withMoveDate = capAlertOf(
            rowsOf({
                accounts,
                events: [
                    purchased(active),
                    purchased(movedLive),
                    event(movedLive, AccountEventKind.MovedLive, '2026-06-01'),
                ],
                payouts,
            }),
        );
        expect(withMoveDate?.message).toContain('no other payout fits');
        const withoutMoveDate = capAlertOf(
            rowsOf({
                accounts,
                events: [purchased(active), purchased(movedLive)],
                payouts,
            }),
        );
        expect(withoutMoveDate?.message).toContain(
            'You may have reached the limit: $130,000 of $100,000 on your 2 accounts with this plan, with',
        );
        expect(withoutMoveDate?.message).not.toContain('no other payout fits');
    });

    it('labels every alert disclosure in words', () => {
        const owner = overviewAccount(
            account(EVAL_PLAN, {
                label: 'Out of date',
                purchasedOn: '2026-01-05',
            }),
        );
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs({ accounts: [owner] }),
        );
        for (const alert of readyAlerts(model.alerts)) {
            for (const disclosure of alert.disclosures) {
                expect(disclosure).toMatch(/^[A-Z][^-]+\.$/);
            }
        }
    });

    it('keeps the alerts that do not need account history but discloses that the rest are still pending', () => {
        const rows = pinnedRows();
        const eventsStillLoading = inputs(rows, {
            [PortfolioSource.Events]: { data: undefined, error: null },
        });
        expect(eventsStillLoading.load.alerts.status).toBe(
            OverviewSectionStatus.Ready,
        );
        expect(eventsStillLoading.load.ledger.status).toBe(
            OverviewSectionStatus.Pending,
        );
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            eventsStillLoading,
        );
        expect(model.alerts.kind).toBe(OverviewSectionStatus.Ready);
        expect(readyAlerts(model.alerts).length).toBeGreaterThan(0);
        expect(
            model.alerts.kind === OverviewSectionStatus.Ready
                ? model.alerts.accountStatesCaveat
                : null,
        ).toBe('Some alerts appear once your ledger is loaded.');
    });

    it('discloses that the risk-above-the-rung alert could not be checked when the sizing decisions fail or still load, only while that alert is on', () => {
        const failed = { data: undefined, error: new Error('down') };
        const loading = { data: undefined, error: null };
        expect(decisionsCaveatOf(5000, failed)).toContain('decisions');
        expect(decisionsCaveatOf(5000, failed)).toContain(
            'could not be loaded',
        );
        expect(decisionsCaveatOf(5000, loading)).toContain(
            'The alert for too much risk before a payout appears once your decisions are loaded.',
        );
        expect(decisionsCaveatOf(null, failed)).toBeNull();
        expect(decisionsCaveatOf(5000, { data: [], error: null })).toBeNull();
    });

    it('keeps the alerts that do not need account history but discloses that the rest could not be checked when events fail', () => {
        const rows = pinnedRows();
        const eventsFailed = inputs(rows, {
            [PortfolioSource.Events]: {
                data: undefined,
                error: rejectedError('boom', {
                    limit: 5000,
                    reason: PropLimitRejection.ListTooLarge,
                    record: PropRecord.Event,
                }),
            },
        });
        expect(eventsFailed.load.alerts.status).toBe(
            OverviewSectionStatus.Ready,
        );
        expect(eventsFailed.load.ledger.status).toBe(
            OverviewSectionStatus.Failed,
        );
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            eventsFailed,
        );
        expect(model.alerts.kind).toBe(OverviewSectionStatus.Ready);
        expect(readyAlerts(model.alerts).length).toBeGreaterThan(0);
        expect(
            model.alerts.kind === OverviewSectionStatus.Ready
                ? model.alerts.accountStatesCaveat
                : null,
        ).toBe(
            'Some alerts could not be checked: your events could not be loaded.',
        );
    });
});

describe('buildOverview payout alerts follow the personal policy (PT-113)', () => {
    it("raises the eligible-to-request alert at the account's $1,000 personal request", () => {
        const funded = mffFundedAccount('Funded', 1800);
        const rows = rowsOf({
            accounts: [
                {
                    ...funded.row,
                    personalRules: {
                        payoutRequestOverrideCents: usdCents(100_000),
                    },
                },
            ],
            snapshots: [funded.snapshot],
        });
        const messages = readyAlerts(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ).alerts,
        )
            .filter(
                (alert) =>
                    alert.kindLabel ===
                    alertKindLabel(ACCOUNTS_TEXT, AlertKind.PayoutEligible),
            )
            .map((alert) => alert.message);
        expect(messages).toEqual([
            expect.stringContaining('You can ask for $1,000'),
        ]);
        expect(messages[0]).toContain('your own amount');
    });
});

describe('alertsFor', () => {
    it('keeps every overview alert, in order, for a predicate that keeps every alert', () => {
        const rows = alertRichRows();
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        );
        const load = portfolioLoad(answered(rows));
        expect(
            alertsFor(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                load.alerts,
                TODAY,
                () => true,
            ),
        ).toEqual(model.alerts);
    });

    it('maps only the alerts the predicate keeps, with the overview labels', () => {
        const rows = alertRichRows();
        const load = portfolioLoad(answered(rows));
        const all = readyAlerts(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ).alerts,
        );
        const accountOnly = readyAlerts(
            alertsFor(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                load.alerts,
                TODAY,
                (alert) => alert.subject.kind === AlertSubjectKind.Account,
            ),
        );
        const expected = portfolioAlerts({
            ...rows,
            accountStates: [],
            rounds: [],
            today: TODAY,
        }).flatMap((alert, index) =>
            alert.subject.kind === AlertSubjectKind.Account ? [all[index]] : [],
        );
        expect(accountOnly.length).toBeGreaterThan(0);
        expect(accountOnly.length).toBeLessThan(all.length);
        expect(accountOnly).toEqual(expected);
    });

    it('passes a failed or pending alert section through unchanged', () => {
        const failed = portfolioLoad(
            queries({ [PortfolioSource.Rulebook]: unreadableRulebook() }),
        ).alerts;
        const pending = portfolioLoad(
            queries({
                [PortfolioSource.Snapshots]: { data: undefined, error: null },
            }),
        ).alerts;
        expect(
            alertsFor(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                failed,
                TODAY,
                () => true,
            ),
        ).toEqual({
            kind: OverviewSectionStatus.Failed,
            message:
                'The alerts could not be checked: your rulebook could not be loaded.',
        });
        expect(
            alertsFor(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                pending,
                TODAY,
                () => true,
            ),
        ).toEqual({
            kind: OverviewSectionStatus.Pending,
        });
    });
});

describe('violationsFor (F-V20)', () => {
    it('passes a failed or pending violations section through unchanged', () => {
        const failed = portfolioLoad(
            queries({
                [PortfolioSource.Violations]: {
                    data: undefined,
                    error: rejectedError('More than 5000 rows match', {
                        limit: 5000,
                        reason: PropLimitRejection.ListTooLarge,
                        record: PropRecord.Violation,
                    }),
                },
            }),
        ).violations;
        const pending = portfolioLoad(
            queries({
                [PortfolioSource.Violations]: {
                    data: undefined,
                    error: null,
                },
            }),
        ).violations;
        expect(
            violationsFor(OVERVIEW_TEXT, ACCOUNTS_TEXT, failed, null),
        ).toEqual({
            kind: OverviewSectionStatus.Failed,
            message:
                'Violations could not be shown: your violations could not be loaded.',
        });
        expect(
            violationsFor(OVERVIEW_TEXT, ACCOUNTS_TEXT, pending, null),
        ).toEqual({
            kind: OverviewSectionStatus.Pending,
        });
    });

    it('builds a violations card model from the loaded rows and net cash', () => {
        const oversizeCostCents = usdCents(10_000);
        const chasedLossCostCents = usdCents(5000);
        const violationRows = [
            violationRow({
                costCents: oversizeCostCents,
                kind: RuleViolationKind.Oversize,
            }),
            violationRow({
                costCents: chasedLossCostCents,
                kind: RuleViolationKind.ChasedLoss,
                source: ViolationSource.Detected,
            }),
        ];
        const violationsQuery = { data: violationRows, error: null };
        const ready = portfolioLoad(
            queries({ [PortfolioSource.Violations]: violationsQuery }),
        ).violations;
        const model = violationsFor(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ready,
            usdCents(150_000),
            new Map(violationRows.map((row) => [row.accountId, 'Alpha'])),
        );
        const positionCost = cents(10_000);
        const chaseCost = cents(5000);
        expect(model).toEqual({
            kind: OverviewSectionStatus.Ready,
            model: {
                disclosures: [],
                netCost: cents(15_000),
                netCostShareOfNetCash: '10%',
                rows: expect.arrayContaining([
                    expect.objectContaining({
                        account: 'Alpha',
                        cost: positionCost,
                        costCents: 10_000,
                        kind: 'Position too large',
                    }),
                    expect.objectContaining({
                        cost: chaseCost,
                        costCents: 5000,
                    }),
                ]) as unknown,
            },
        });
    });

    it('builds an empty model with no violations recorded', () => {
        const ready = portfolioLoad(queries({})).violations;
        const model = violationsFor(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ready,
            usdCents(150_000),
        );
        expect(model).toEqual({
            kind: OverviewSectionStatus.Ready,
            model: {
                disclosures: [],
                netCost: cents(0),
                netCostShareOfNetCash: null,
                rows: [],
            },
        });
    });
});

describe('buildOverview violations (F-V20)', () => {
    it('carries a Ready violations model computed against the ledger net cash', () => {
        const rows = pinnedRows();
        const violationCostCents = usdCents(2000);
        const busted = rows.accounts[1];
        if (busted === undefined) throw new Error('expected a busted-account');
        const violationRows = [
            violationRow({
                accountId: busted.id,
                costCents: violationCostCents,
                kind: RuleViolationKind.Oversize,
            }),
        ];
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs({ ...rows, violations: violationRows }),
        );
        expect(model.violations.kind).toBe(OverviewSectionStatus.Ready);
        if (model.violations.kind !== OverviewSectionStatus.Ready) return;
        expect(model.violations.model.netCost).toBe(cents(2000));
        expect(model.violations.model.rows).toEqual([
            expect.objectContaining({
                account: busted.label,
                source: 'Added by you',
            }),
        ]);
    });

    it('diagnoses a bust by BustDiagnosis: a violation in the attempt window is structural, a followed decision under Maximum drawdown is within-plan, neither is unknown', () => {
        const rows = pinnedRows();
        const busted = rows.accounts[1];
        if (busted === undefined) throw new Error('expected a busted-account');
        const bustCauseEvents = rows.events.map((candidate) =>
            candidate.accountId === busted.id &&
            candidate.kind === AccountEventKind.Busted
                ? { ...candidate, detail: { bustCause: BustCause.MaxDrawdown } }
                : candidate,
        );
        const oversizeViolation = violationRow({
            accountId: busted.id,
            kind: RuleViolationKind.Oversize,
            occurredOn: '2026-07-05',
        });
        const followedDecision = decisionRow({
            accountId: busted.id,
            actualRiskCents: null,
            decidedOn: '2026-07-05',
        });
        const withViolation = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs({
                    ...rows,
                    events: bustCauseEvents,
                    violations: [oversizeViolation],
                }),
            ).ledger,
        );
        const withFollowedDecision = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs({
                    ...rows,
                    decisions: [followedDecision],
                    events: bustCauseEvents,
                }),
            ).ledger,
        );
        const withNeither = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs({ ...rows, events: bustCauseEvents }),
            ).ledger,
        );
        expect(withViolation.funnel.rows[0]).toEqual(
            expect.objectContaining({
                structuralBusts: '1',
                unknownBusts: '0',
                withinPlanBusts: '0',
            }),
        );
        expect(withFollowedDecision.funnel.rows[0]).toEqual(
            expect.objectContaining({
                structuralBusts: '0',
                unknownBusts: '0',
                withinPlanBusts: '1',
            }),
        );
        expect(withNeither.funnel.rows[0]).toEqual(
            expect.objectContaining({
                structuralBusts: '0',
                unknownBusts: '1',
                withinPlanBusts: '0',
            }),
        );
    });

    it('does not count a busted account as within-plan when violations are still loading', () => {
        const rows = pinnedRows();
        const withPendingViolations = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows, {
                    [PortfolioSource.Violations]: {
                        data: undefined,
                        error: null,
                    },
                }),
            ).ledger,
        );
        expect(withPendingViolations.funnel.rows[0]).toEqual(
            expect.objectContaining({
                structuralBusts: NOT_APPLICABLE,
                withinPlanBusts: NOT_APPLICABLE,
            }),
        );
        expect(
            withPendingViolations.funnel.disclosures.some((text) =>
                text.includes('appears once everything is loaded'),
            ),
        ).toBe(true);
    });

    it('does not count a busted account as within-plan when violations failed to load', () => {
        const rows = pinnedRows();
        const violationsError = rejectedError('More than 5000 rows match', {
            limit: 5000,
            reason: PropLimitRejection.ListTooLarge,
            record: PropRecord.Violation,
        });
        const withFailedViolations = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows, {
                    [PortfolioSource.Violations]: {
                        data: undefined,
                        error: violationsError,
                    },
                }),
            ).ledger,
        );
        expect(withFailedViolations.funnel.rows[0]).toEqual(
            expect.objectContaining({
                structuralBusts: NOT_APPLICABLE,
                withinPlanBusts: NOT_APPLICABLE,
            }),
        );
        expect(
            withFailedViolations.funnel.disclosures.some((text) =>
                text.includes('could not be loaded'),
            ),
        ).toBe(true);
    });

    it('does not count a busted account as within-plan when sizing decisions are still loading', () => {
        const rows = pinnedRows();
        const withPendingDecisions = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows, {
                    [PortfolioSource.Decisions]: {
                        data: undefined,
                        error: null,
                    },
                }),
            ).ledger,
        );
        expect(withPendingDecisions.funnel.rows[0]).toEqual(
            expect.objectContaining({
                structuralBusts: NOT_APPLICABLE,
                unknownBusts: NOT_APPLICABLE,
                withinPlanBusts: NOT_APPLICABLE,
            }),
        );
        expect(
            withPendingDecisions.funnel.disclosures.some((text) =>
                text.includes('appears once everything is loaded'),
            ),
        ).toBe(true);
    });

    it('does not count a busted account as within-plan when sizing decisions failed to load', () => {
        const rows = pinnedRows();
        const decisionsError = rejectedError('More than 20000 rows match', {
            limit: 20_000,
            reason: PropLimitRejection.ListTooLarge,
            record: PropRecord.Decision,
        });
        const withFailedDecisions = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows, {
                    [PortfolioSource.Decisions]: {
                        data: undefined,
                        error: decisionsError,
                    },
                }),
            ).ledger,
        );
        expect(withFailedDecisions.funnel.rows[0]).toEqual(
            expect.objectContaining({
                structuralBusts: NOT_APPLICABLE,
                unknownBusts: NOT_APPLICABLE,
                withinPlanBusts: NOT_APPLICABLE,
            }),
        );
        expect(
            withFailedDecisions.funnel.disclosures.some((text) =>
                text.includes('could not be loaded'),
            ),
        ).toBe(true);
    });
});

describe('buildOverview tilt vs variance (F-V20)', () => {
    it('shows net cash, violation cost and net without violations per firm and month, labelled not path-adjusted', () => {
        const rows = pinnedRows();
        const alpha = rows.accounts[0];
        if (alpha === undefined) throw new Error('expected an-account');
        const augustViolation = violationRow({
            accountId: alpha.id,
            costCents: usdCents(5000),
            occurredOn: '2026-08-12',
        });
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs({ ...rows, violations: [augustViolation] }),
            ).ledger,
        );
        const row = cards.tiltVariance.rows.find(
            (candidate) => candidate.month === '2026-08',
        );
        expect(row).toEqual(
            expect.objectContaining({
                firm: EVAL_PLAN.firm.displayName,
                netCash: cents(90_000),
                netWithoutViolations: cents(95_000),
                violationCost: cents(5000),
            }),
        );
        expect(cards.tiltVariance.disclosure).toContain(
            'An estimate: without these trades your later trades would also have been different.',
        );
    });

    it('shows no rows and a loading disclosure while violations are still loading', () => {
        const rows = pinnedRows();
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows, {
                    [PortfolioSource.Violations]: {
                        data: undefined,
                        error: null,
                    },
                }),
            ).ledger,
        );
        expect(cards.tiltVariance.rows).toEqual([]);
        expect(cards.tiltVariance.disclosure).toContain(
            'Appears once your violations are loaded.',
        );
    });
});

describe('accountStatesFromLoad', () => {
    it('feeds real reconstructed account states into the overview alerts, firing a near-floor alert', () => {
        const entry = mffProEntry();
        const documentedRisk =
            DEFAULT_RULEBOOK.funded.riskCents / CENTS_PER_DOLLAR;
        const drawdownAmount = entry.plan.fundedDrawdown.amount;
        const peak = entry.plan.accountSize + 10_000;
        const threshold = peak - drawdownAmount;
        const nearFloorBalance = threshold + documentedRisk * 0.5;
        const ledgerAccount = account(entry, {
            fundedOn: '2026-08-01',
            purchasedOn: '2026-07-01',
            stage: AccountStage.Funded,
            status: AccountStatus.Active,
        });
        const overviewAccountRow = {
            ...ledgerAccount,
            copyGroupId: null,
            dashboardConvention: DashboardBalanceConvention.Nominal,
            firstFundedTradeOn: '2026-08-01',
            liveStartBalanceCents: null,
        } as unknown as OverviewAccountRow;
        const snapshot = {
            accountId: ledgerAccount.id,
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
            id: `snapshot-${ledgerAccount.id}`,
            lastPayoutOn: null,
            lastTradedOn: null,
            payoutsTaken: null,
            qualifyingDaysSinceLastPayout: null,
            tradingDays: 5,
            userId: USER_ID,
        } as unknown as OverviewSnapshotRow;
        const rows: Partial<PortfolioRows> = {
            accounts: [overviewAccountRow],
            snapshots: [snapshot],
        };
        const nearFloorLabel = alertKindLabel(
            ACCOUNTS_TEXT,
            AlertKind.NearFloor,
        );

        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        );
        const withStates = readyAlerts(model.alerts);
        expect(
            withStates.some((alert) => alert.kindLabel === nearFloorLabel),
        ).toBe(true);

        const load = portfolioLoad(answered(rowsOf(rows)));
        const withoutStates = readyAlerts(
            alertsFor(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                load.alerts,
                TODAY,
                () => true,
            ),
        );
        expect(
            withoutStates.some((alert) => alert.kindLabel === nearFloorLabel),
        ).toBe(false);
    });

    it("carries the account's personal max risk per trade into the near-floor alert basis", () => {
        const entry = mffProEntry();
        const personalMaxRiskPerTrade = 100;
        const drawdownAmount = entry.plan.fundedDrawdown.amount;
        const peak = entry.plan.accountSize + 10_000;
        const threshold = peak - drawdownAmount;
        const cushion = personalMaxRiskPerTrade * 1.5;
        const balance = threshold + cushion;
        const ledgerAccount = account(entry, {
            fundedOn: '2026-08-01',
            purchasedOn: '2026-07-01',
            stage: AccountStage.Funded,
            status: AccountStatus.Active,
        });
        const overviewAccountRow = {
            ...ledgerAccount,
            copyGroupId: null,
            dashboardConvention: DashboardBalanceConvention.Nominal,
            firstFundedTradeOn: '2026-08-01',
            liveStartBalanceCents: null,
            personalRules: {
                maxRiskPerTradeCents: usdCents(personalMaxRiskPerTrade * 100),
            },
        } as unknown as OverviewAccountRow;
        const snapshot = {
            accountId: ledgerAccount.id,
            asOf: TODAY,
            balanceAtLastPayoutCents: null,
            balanceCents: usdCents(Math.round(balance * 100)),
            createdAt: new Date('2026-09-25T00:00:00Z'),
            cumulativePayoutCents: null,
            cycleBestDayProfitCents: null,
            dashboardFloorCents: null,
            evalBestDayProfitCents: null,
            floorAtLastPayoutCents: null,
            highestEodBalanceCents: usdCents(Math.round(peak * 100)),
            highestIntradayBalanceCents: null,
            id: `snapshot-${ledgerAccount.id}`,
            lastPayoutOn: null,
            lastTradedOn: null,
            payoutsTaken: null,
            qualifyingDaysSinceLastPayout: null,
            tradingDays: 5,
            userId: USER_ID,
        } as unknown as OverviewSnapshotRow;
        const rows: Partial<PortfolioRows> = {
            accounts: [overviewAccountRow],
            snapshots: [snapshot],
        };

        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        );
        const alerts = readyAlerts(model.alerts);
        const nearFloor = alerts.find(
            (alert) =>
                alert.kindLabel ===
                alertKindLabel(ACCOUNTS_TEXT, AlertKind.NearFloor),
        );
        expect(nearFloor?.message).toContain('your own limit per trade');
    });
});

function thresholdedLossRiskRows(lossRiskThreshold: null | number) {
    const losers = Array.from({ length: 5 }, (_, index) =>
        account(EVAL_PLAN, {
            fundedOn: '2026-06-01',
            label: `Loser ${String(index)}`,
            purchasedOn: '2026-05-01',
            stage: AccountStage.Funded,
            status: AccountStatus.Active,
        }),
    );
    const winner = account(EVAL_PLAN, {
        fundedOn: '2026-06-01',
        label: 'Winner',
        purchasedOn: '2026-05-01',
        stage: AccountStage.Funded,
        status: AccountStatus.Active,
    });
    const every = [...losers, winner];
    return rowsOf({
        accounts: every.map(overviewAccount),
        events: every.flatMap((entry) => [
            purchased(entry),
            event(entry, AccountEventKind.EvalPassed, '2026-06-01'),
        ]),
        fees: every.map((entry) =>
            fee(entry, FeeKind.EvalPurchase, 20_000, '2026-05-01'),
        ),
        payouts: [
            payout(winner, 150_000, {
                netCents: 150_000,
                paidOn: '2026-06-15',
                status: PayoutStatus.Paid,
            }),
        ],
        rulebook: {
            ...DEFAULT_RULEBOOK,
            bankroll: { ...DEFAULT_RULEBOOK.bankroll, lossRiskThreshold },
            samples: { ...DEFAULT_RULEBOOK.samples, minEvalAttempts: 1 },
        },
    });
}

describe('buildOverview realized loss risk (PT-58a3 leftover)', () => {
    it('wires a real realizedLossRisk from the ledger so BankrollLossRiskAboveThreshold can fire', () => {
        const rows = thresholdedLossRiskRows(0.3);
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        );
        const alerts = readyAlerts(model.alerts);
        const label = alertKindLabel(
            ACCOUNTS_TEXT,
            AlertKind.BankrollLossRiskAboveThreshold,
        );
        const alert = alerts.find((entry) => entry.kindLabel === label);
        expect(alert).toBeDefined();
        expect(alert?.message).toContain(
            'With the 1 attempt you can buy, the chance to lose money is 83%, more than the 30% you accept (from 6 attempts)',
        );
    });

    it('counts the bankroll loss risk alert on the hub the same as the overview lists it', () => {
        const rows = thresholdedLossRiskRows(0.3);
        const overviewAlerts = readyAlerts(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ).alerts,
        );
        const label = alertKindLabel(
            ACCOUNTS_TEXT,
            AlertKind.BankrollLossRiskAboveThreshold,
        );
        expect(overviewAlerts.some((entry) => entry.kindLabel === label)).toBe(
            true,
        );
        const hub = hubPortfolioOf(OVERVIEW_TEXT, ACCOUNTS_TEXT, {
            accounts: rows.accounts,
            copyGroups: rows.copyGroups,
            decisions: rows.decisions,
            events: rows.events,
            fees: rows.fees,
            firmStatements: [],
            payouts: rows.payouts,
            rounds: [],
            rulebook: rows.rulebook,
            snapshots: rows.snapshots,
            today: TODAY,
            transfers: rows.transfers,
            userId: USER_ID,
        });
        expect(hub.alertCount).toBe(overviewAlerts.length);
    });

    it('counts no bankroll loss risk alert on the hub when the rulebook sets no threshold', () => {
        const rows = thresholdedLossRiskRows(null);
        const overviewAlerts = readyAlerts(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ).alerts,
        );
        const hub = hubPortfolioOf(OVERVIEW_TEXT, ACCOUNTS_TEXT, {
            accounts: rows.accounts,
            copyGroups: rows.copyGroups,
            decisions: rows.decisions,
            events: rows.events,
            fees: rows.fees,
            firmStatements: [],
            payouts: rows.payouts,
            rounds: [],
            rulebook: rows.rulebook,
            snapshots: rows.snapshots,
            today: TODAY,
            transfers: rows.transfers,
            userId: USER_ID,
        });
        expect(hub.alertCount).toBe(overviewAlerts.length);
    });

    it('carries no bankroll loss risk alert when the rulebook sets no threshold', () => {
        const losers = Array.from({ length: 5 }, (_, index) =>
            account(EVAL_PLAN, {
                fundedOn: '2026-06-01',
                label: `Loser ${String(index)}`,
                purchasedOn: '2026-05-01',
                stage: AccountStage.Funded,
                status: AccountStatus.Active,
            }),
        );
        const winner = account(EVAL_PLAN, {
            fundedOn: '2026-06-01',
            label: 'Winner',
            purchasedOn: '2026-05-01',
            stage: AccountStage.Funded,
            status: AccountStatus.Active,
        });
        const every = [...losers, winner];
        const rows = rowsOf({
            accounts: every.map(overviewAccount),
            events: every.flatMap((entry) => [
                purchased(entry),
                event(entry, AccountEventKind.EvalPassed, '2026-06-01'),
            ]),
            fees: every.map((entry) =>
                fee(entry, FeeKind.EvalPurchase, 20_000, '2026-05-01'),
            ),
            payouts: [
                payout(winner, 150_000, {
                    netCents: 150_000,
                    paidOn: '2026-06-15',
                    status: PayoutStatus.Paid,
                }),
            ],
        });
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        );
        const alerts = readyAlerts(model.alerts);
        const label = alertKindLabel(
            ACCOUNTS_TEXT,
            AlertKind.BankrollLossRiskAboveThreshold,
        );
        expect(alerts.some((entry) => entry.kindLabel === label)).toBe(false);
    });

    it('counts a reset account as more than one attempt when pricing the attempt cost', () => {
        const steady = account(EVAL_PLAN, {
            fundedOn: '2026-06-01',
            label: 'Steady',
            purchasedOn: '2026-05-01',
            stage: AccountStage.Funded,
            status: AccountStatus.Active,
        });
        const retried = account(EVAL_PLAN, {
            fundedOn: '2026-06-01',
            label: 'Retried',
            purchasedOn: '2026-05-01',
            stage: AccountStage.Funded,
            status: AccountStatus.Active,
        });
        const rows = rowsOf({
            accounts: [steady, retried].map(overviewAccount),
            events: [
                purchased(steady),
                event(steady, AccountEventKind.EvalPassed, '2026-06-01'),
                purchased(retried),
                event(retried, AccountEventKind.Busted, '2026-05-15'),
                event(retried, AccountEventKind.Reopened, '2026-05-16'),
                event(retried, AccountEventKind.EvalPassed, '2026-06-01'),
            ],
            fees: [
                fee(steady, FeeKind.EvalPurchase, 10_000, '2026-05-01'),
                fee(retried, FeeKind.EvalPurchase, 10_000, '2026-05-01'),
            ],
            payouts: [
                payout(steady, 50_000, {
                    netCents: 50_000,
                    paidOn: '2026-06-08',
                    status: PayoutStatus.Paid,
                }),
            ],
            rulebook: {
                ...DEFAULT_RULEBOOK,
                bankroll: {
                    ...DEFAULT_RULEBOOK.bankroll,
                    lossRiskThreshold: 0.01,
                },
                samples: { ...DEFAULT_RULEBOOK.samples, minEvalAttempts: 1 },
            },
        });
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        );
        const alerts = readyAlerts(model.alerts);
        const label = alertKindLabel(
            ACCOUNTS_TEXT,
            AlertKind.BankrollLossRiskAboveThreshold,
        );
        const alert = alerts.find((entry) => entry.kindLabel === label);
        expect(alert).toBeDefined();
        expect(alert?.message).toContain(
            'With the 4 attempts you can buy, the chance to lose money is 19%, more than the 1% you accept (from 3 attempts)',
        );
    });
});

describe('accountAlerts', () => {
    const STALE = alertKindLabel(ACCOUNTS_TEXT, AlertKind.StaleSnapshot);
    const MIXED = alertKindLabel(ACCOUNTS_TEXT, AlertKind.MixedStageCopyGroup);
    const MIXED_ON_MIRROR = [MIXED, 'Mirror'];

    it.each([
        {
            expected: new Map([
                ['Alpha', [[STALE, 'Alpha']]],
                ['Bravo', []],
            ]),
            fixture: 'pinned',
            rows: pinnedRows,
        },
        {
            expected: new Map([
                ['Alpha', [[STALE, 'Alpha'], MIXED_ON_MIRROR]],
                [
                    'Bad date',
                    [
                        [
                            alertKindLabel(
                                ACCOUNTS_TEXT,
                                AlertKind.InvalidStoredDate,
                            ),
                            'Bad date',
                        ],
                    ],
                ],
                ['Bravo', []],
                [
                    'Charlie',
                    [
                        [
                            alertKindLabel(
                                ACCOUNTS_TEXT,
                                AlertKind.EvalDayCapNear,
                            ),
                            'Charlie',
                        ],
                        [STALE, 'Charlie'],
                        MIXED_ON_MIRROR,
                    ],
                ],
                [
                    'Unknown plan',
                    [
                        [STALE, 'Unknown plan'],
                        [
                            alertKindLabel(
                                ACCOUNTS_TEXT,
                                AlertKind.UnresolvablePlan,
                            ),
                            'Unknown plan',
                        ],
                    ],
                ],
            ]),
            fixture: 'alert-rich',
            rows: alertRichRows,
        },
    ])(
        'shows each account of the $fixture fixture the overview alerts listed for it, without the reminders about all accounts',
        ({ expected, rows: rowsFor }) => {
            const rows = rowsFor();
            const overview = readyAlerts(
                buildOverview(
                    OVERVIEW_TEXT,
                    ACCOUNTS_TEXT,
                    ENGINE_TEXT,
                    TOOL_PAGES_TEXT,
                    inputs(rows),
                ).alerts,
            );
            expect(new Set(rows.accounts.map((row) => row.label))).toEqual(
                new Set(expected.keys()),
            );
            for (const { id, label } of rows.accounts) {
                const listed = expected.get(label) ?? [];
                const shown = listed.map(([kindLabel, subjectLabel]) => {
                    const match = overview.find(
                        (alert) =>
                            alert.kindLabel === kindLabel &&
                            alert.subjectLabel === subjectLabel,
                    );
                    if (match === undefined) {
                        throw new Error(
                            `the overview has no ${kindLabel} alert on ${subjectLabel}`,
                        );
                    }
                    return match;
                });
                expect(detailAlertsOf(rows, id), label).toEqual({
                    accountStatesCaveat: null,
                    alerts: shown,
                    kind: OverviewSectionStatus.Ready,
                });
            }
        },
    );

    it('threads a caller-supplied events query into the detail cap alert, once one is passed', () => {
        const mff = mffProEntry();
        const active = account(mff, {
            label: 'Active',
            purchasedOn: '2026-01-01',
            stage: AccountStage.Funded,
        });
        const movedLive = account(mff, {
            label: 'Moved live',
            purchasedOn: '2026-01-01',
            stage: AccountStage.Live,
        });
        const accounts = [active, movedLive].map(overviewAccount);
        const payouts = [
            payout(active, 4_000_000, {
                netCents: 4_000_000,
                paidOn: '2026-02-01',
            }),
            payout(movedLive, 6_000_000, {
                netCents: 6_000_000,
                paidOn: '2026-03-01',
            }),
            payout(movedLive, 3_000_000, {
                netCents: 3_000_000,
                paidOn: '2026-07-01',
            }),
        ];
        const events = [
            purchased(active),
            purchased(movedLive),
            event(movedLive, AccountEventKind.MovedLive, '2026-06-01'),
        ];
        const answeredRows = answered(rowsOf({ accounts, payouts }));
        const baseQueries = {
            [PortfolioSource.Accounts]: answeredRows[PortfolioSource.Accounts],
            [PortfolioSource.CopyGroups]:
                answeredRows[PortfolioSource.CopyGroups],
            [PortfolioSource.Payouts]: answeredRows[PortfolioSource.Payouts],
            [PortfolioSource.Rulebook]: answeredRows[PortfolioSource.Rulebook],
            [PortfolioSource.Snapshots]:
                answeredRows[PortfolioSource.Snapshots],
        };
        const capAlertMessage = (
            queries: Parameters<typeof accountAlerts>[4]['queries'],
        ) =>
            readyAlerts(
                accountAlerts(
                    ACCOUNT_DETAIL_TEXT,
                    OVERVIEW_TEXT,
                    ACCOUNTS_TEXT,
                    ENGINE_TEXT,
                    {
                        accountId: active.id,
                        queries,
                        today: TODAY,
                    },
                ),
            ).find(
                (alert) =>
                    alert.kindLabel ===
                    alertKindLabel(
                        ACCOUNTS_TEXT,
                        AlertKind.LifetimeDollarCapNear,
                    ),
            )?.message;
        expect(
            capAlertMessage({
                ...baseQueries,
                [PortfolioSource.Events]: { data: events, error: null },
            }),
        ).toContain('no other payout fits');
        expect(capAlertMessage(baseQueries)).toContain(
            'You may have reached the limit: $130,000 of $100,000 on your 2 accounts with this plan, with',
        );
    });

    it('covers alerts on single accounts, on a copy group and on the whole portfolio in the fixture', () => {
        const rows = alertRichRows();
        const alerts = portfolioAlerts({
            ...rows,
            accountStates: [],
            rounds: [],
            today: TODAY,
        });
        const kinds = new Set(alerts.map((alert) => alert.subject.kind));
        expect(kinds).toContain(AlertSubjectKind.Account);
        expect(kinds).toContain(AlertSubjectKind.CopyGroup);
        expect(kinds).toContain(AlertSubjectKind.Portfolio);
        const idOf = new Map(rows.accounts.map((row) => [row.label, row.id]));
        const portfolioIds = alerts.flatMap((alert) =>
            alert.subject.kind === AlertSubjectKind.Portfolio
                ? [alert.subject.accountIds]
                : [],
        );
        expect(portfolioIds).toEqual([
            ['Alpha', 'Charlie', 'Unknown plan', 'Bad date'].map((label) =>
                idOf.get(label),
            ),
        ]);
    });

    it('reports the overview failure when a source the alerts need failed', () => {
        expect(
            detailAlertsOf(pinnedRows(), 'any', {
                [PortfolioSource.Rulebook]: unreadableRulebook(),
            }),
        ).toEqual({
            kind: OverviewSectionStatus.Failed,
            message:
                'The alerts could not be checked: your rulebook could not be loaded.',
        });
    });
});

describe('ledgerOrDateFailure', () => {
    it('returns the computed result', () => {
        expect(ledgerOrDateFailure(() => 42)).toEqual({
            kind: OverviewSectionStatus.Ready,
            value: 42,
        });
    });

    it('turns a stored date error into a readable sentence', () => {
        expect(
            ledgerOrDateFailure(() => {
                throw new IsoDateError(
                    'Not a calendar date: "2026-02-30"',
                    '2026-02-30',
                );
            }),
        ).toEqual({
            kind: OverviewSectionStatus.Failed,
            message: 'Not a calendar date: "2026-02-30".',
        });
        expect(
            ledgerOrDateFailure(() => {
                throw new IsoDateError(
                    'Not an ISO date (YYYY-MM-DD): "x".',
                    'x',
                );
            }),
        ).toEqual({
            kind: OverviewSectionStatus.Failed,
            message: 'Not an ISO date (YYYY-MM-DD): "x".',
        });
    });

    it('rethrows every other error', () => {
        const failure = new RangeError('not a date problem');
        expect(() =>
            ledgerOrDateFailure(() => {
                throw failure;
            }),
        ).toThrow(failure);
    });
});

describe('ledger labels', () => {
    it.each(Object.values(FeeKind))('labels fee kind %s', (kind) => {
        expect(feeKindLabel(ACCOUNTS_TEXT, kind)).toMatch(/^[A-Z]/);
    });

    it.each(Object.values(PayoutStatus))(
        'labels payout status %s',
        (status) => {
            expect(payoutStatusLabel(ACCOUNTS_TEXT, status)).toMatch(
                /^Payout /,
            );
        },
    );

    it.each(Object.values(AccountEventKind))('labels event kind %s', (kind) => {
        expect(accountEventKindLabel(ACCOUNTS_TEXT, kind)).toMatch(/^[A-Z]/);
    });
});

interface PlanAnswers {
    readonly documented?: DocumentedRunFigures | string;
    readonly optimum?: PayoutSizeOptimumFigures | string | undefined;
}

function amountOf(text: string, unit: 'attempt' | 'month'): number {
    const match = new RegExp(String.raw`(-?\$[\d,]+) per ${unit}`).exec(text);
    if (match?.[1] === undefined) {
        throw new Error(`no per ${unit} amount in: ${text}`);
    }
    return Number(match[1].replaceAll(/[$,]/g, ''));
}

function documentedFigures(
    overrides: Partial<DocumentedRunFigures> = {},
): DocumentedRunFigures {
    return {
        anyPayoutGivenFundedProbability: { standardError: 0.01, value: 0.4 },
        attemptPassProbability: { standardError: 0.02, value: 0.3 },
        costPerAttempt: { standardError: 1, value: 120 },
        costPerFundedAccount: 777,
        daysToPass: { standardError: 0.4, value: 12.5 },
        expectedMonthlyNet: { standardError: 11, value: 1234 },
        expectedMonthlyRealizedNet: { standardError: 9, value: 1111 },
        expectedNetPerAttempt: { standardError: 5, value: 55 },
        expectedPayoutPerFundedAccount: { standardError: 20, value: 900 },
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
        ...overrides,
    };
}

function engineCards(
    rows: Partial<PortfolioRows>,
    answers: Readonly<Record<string, PlanAnswers>>,
    failure: null | string = null,
): OverviewLedgerCards {
    return readyCards(
        buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            engineInputs(rows, answers, failure),
        ).ledger,
    );
}

function engineFor(
    rows: Partial<PortfolioRows>,
    answers: Readonly<Record<string, PlanAnswers>>,
    failure: null | string = null,
): OverviewEngine {
    const load = portfolioLoad(answered(rowsOf(rows)));
    const outcomes = new Map<string, OverviewOutcome>();
    for (const request of overviewEngineRequestsOf(load, USER_ID)) {
        const answer = answers[request.planSerial];
        const slot =
            request.kind === OverviewRequestKind.DocumentedRun
                ? answer?.documented
                : answer?.optimum;
        if (slot === undefined) continue;
        const key = overviewRequestKey(request);
        if (typeof slot === 'string') {
            outcomes.set(key, {
                key,
                kind: OverviewOutcomeKind.Failed,
                reason: slot,
            });
        } else if ('requestSize' in slot) {
            outcomes.set(key, {
                key,
                kind: OverviewOutcomeKind.Succeeded,
                result: {
                    figures: slot,
                    kind: OverviewRequestKind.PayoutSizeOptimum,
                },
            });
        } else {
            outcomes.set(key, {
                key,
                kind: OverviewOutcomeKind.Succeeded,
                result: {
                    figures: slot,
                    kind: OverviewRequestKind.DocumentedRun,
                },
            });
        }
    }
    return { ...uniformSlotEngine(failure), outcomes };
}

function engineInputs(
    rows: Partial<PortfolioRows>,
    answers: Readonly<Record<string, PlanAnswers>>,
    failure: null | string = null,
): OverviewInputs {
    return {
        ...inputs(rows),
        engine: engineFor(rows, answers, failure),
    };
}

function expectedNetDetailOf(
    rows: Partial<PortfolioRows>,
): null | string | undefined {
    return engineCards(rows, {}).kpis.find(
        (kpi) => kpi.kind === OverviewKpiKind.ExpectedNet,
    )?.detail;
}

function matchedFigures(passRate: number): DocumentedRunFigures {
    return documentedFigures({
        attemptPassProbability: { standardError: 0.01, value: passRate },
        expectedPayoutPerFundedAccount: { standardError: 20, value: 200 },
        payoutsPerFundedAccount: { standardError: 0.1, value: 0.4 },
    });
}

function mergedRows(...parts: readonly PortfolioRows[]): PortfolioRows {
    return rowsOf({
        accounts: parts.flatMap((part) => part.accounts),
        events: parts.flatMap((part) => part.events),
        fees: parts.flatMap((part) => part.fees),
        payouts: parts.flatMap((part) => part.payouts),
        rulebook: ANY_SAMPLE_RULEBOOK,
    });
}

function mffFundedAccount(
    label: string,
    cushionDollars: number,
    asOf: string = TODAY,
) {
    const entry = mffProEntry();
    const peak = entry.plan.accountSize + 10_000;
    const threshold = peak - entry.plan.fundedDrawdown.amount;
    const owner = account(entry, {
        fundedOn: '2026-08-01',
        label,
        purchasedOn: '2026-07-01',
        stage: AccountStage.Funded,
    });
    return {
        owner,
        row: { ...overviewAccount(owner), firstFundedTradeOn: '2026-08-01' },
        snapshot: snapshotRow(owner, {
            asOf,
            balanceCents: usdCents(
                Math.round((threshold + cushionDollars) * CENTS_PER_DOLLAR),
            ),
            createdAt: new Date('2026-09-25T00:00:00Z'),
            dashboardFloorCents: null,
            highestEodBalanceCents: usdCents(
                Math.round(peak * CENTS_PER_DOLLAR),
            ),
            tradingDays: 5,
        }),
        threshold,
    };
}

function netFigures(value: number): DocumentedRunFigures {
    return documentedFigures({
        expectedMonthlyNet: { standardError: 5, value },
    });
}

function netOptimum(value: number): PayoutSizeOptimumFigures {
    return optimumFigures({
        expectedMonthlyNet: { standardError: 5, value },
    });
}

function optimumFigures(
    overrides: Partial<PayoutSizeOptimumFigures> = {},
): PayoutSizeOptimumFigures {
    return {
        creditSensitive: false,
        evaluatedSizes: 7,
        expectedMonthlyNet: { standardError: 12, value: 1500 },
        expectedMonthlyRealizedNet: { standardError: 10, value: 1400 },
        fundedBustProbability: { standardError: 0.01, value: 0.2 },
        requestSize: 750,
        ...overrides,
    };
}

function planName(entry: PlanEntry): string {
    return `${entry.firm.displayName} ${entry.plan.label}`;
}

const ANY_SAMPLE_RULEBOOK = {
    ...DEFAULT_RULEBOOK,
    samples: {
        ...DEFAULT_RULEBOOK.samples,
        minEvalAttempts: 1,
        minFundedAccounts: 1,
    },
};

function realizedCohortRows(
    entry: PlanEntry,
    options: {
        readonly busted: number;
        readonly paidDollars: number;
        readonly passed: number;
    },
): PortfolioRows {
    const accounts: OverviewAccountRow[] = [];
    const events: ReturnType<typeof event>[] = [];
    const fees: ReturnType<typeof fee>[] = [];
    const payouts: OverviewPayoutRow[] = [];
    for (let index = 0; index < options.passed; index += 1) {
        const owner = account(entry, {
            fundedOn: '2025-06-01',
            label: `Passed ${String(index)}`,
            purchasedOn: '2025-05-01',
            stage: AccountStage.Funded,
        });
        accounts.push(overviewAccount(owner));
        events.push(
            purchased(owner),
            event(owner, AccountEventKind.EvalPassed, '2025-06-01'),
        );
        fees.push(fee(owner, FeeKind.EvalPurchase, 15_000, '2025-05-01'));
        payouts.push(
            payout(owner, options.paidDollars * 100, {
                netCents: options.paidDollars * 100,
                paidOn: '2025-07-15',
                requestedOn: '2025-07-10',
            }),
        );
    }
    for (let index = 0; index < options.busted; index += 1) {
        const owner = account(entry, {
            label: `Busted ${String(index)}`,
            purchasedOn: '2025-05-01',
            status: AccountStatus.Busted,
        });
        accounts.push(overviewAccount(owner));
        events.push(
            purchased(owner),
            event(owner, AccountEventKind.Busted, '2025-05-20'),
        );
        fees.push(fee(owner, FeeKind.EvalPurchase, 15_000, '2025-05-01'));
    }
    return rowsOf({
        accounts,
        events,
        fees,
        payouts,
        rulebook: ANY_SAMPLE_RULEBOOK,
    });
}

function threePlanRows(): PortfolioRows {
    const two = twoPlanRows();
    const third = account(mffProEntry(), {
        fundedOn: '2026-06-01',
        label: 'Third plan funded',
        purchasedOn: '2026-05-01',
        stage: AccountStage.Funded,
    });
    return rowsOf({
        accounts: [...two.accounts, overviewAccount(third)],
        events: [
            ...two.events,
            purchased(third),
            event(third, AccountEventKind.EvalPassed, '2026-06-01'),
        ],
        fees: [
            ...two.fees,
            fee(third, FeeKind.EvalPurchase, 15_000, '2026-05-01'),
        ],
        payouts: two.payouts,
    });
}

function twoPlanRows(): PortfolioRows {
    const eval1 = multiSlotRows();
    const other = account(OTHER_FIRM_EVAL_PLAN, {
        fundedOn: '2026-06-01',
        label: 'Other firm funded',
        purchasedOn: '2026-05-01',
        stage: AccountStage.Funded,
    });
    return rowsOf({
        accounts: [...eval1.accounts, overviewAccount(other)],
        events: [
            ...eval1.events,
            purchased(other),
            event(other, AccountEventKind.EvalPassed, '2026-06-01'),
        ],
        fees: [
            ...eval1.fees,
            fee(other, FeeKind.EvalPurchase, 15_000, '2026-05-01'),
        ],
        payouts: eval1.payouts,
    });
}

describe('overviewEngineRequestsOf', () => {
    it('plans one documented-run and one payout-size-optimum request for each held plan', () => {
        const load = portfolioLoad(answered(multiSlotRows()));
        const requests = overviewEngineRequestsOf(load, USER_ID);
        expect(requests.map((request) => request.kind)).toEqual([
            OverviewRequestKind.DocumentedRun,
            OverviewRequestKind.PayoutSizeOptimum,
        ]);
        for (const request of requests) {
            expect(request.planSerial).toBe(EVAL_PLAN.serial);
            expect(request.firmId).toBe(EVAL_PLAN.firm.id);
            expect(request.spec.rulebook).toEqual(DEFAULT_RULEBOOK);
        }
    });

    it('sends only modeled accounts: a ledger-only account, an unresolvable plan and a busted-only plan add no request and nothing throws', () => {
        const modeled = account(EVAL_PLAN, {
            fundedOn: '2026-09-10',
            label: 'Modeled',
            purchasedOn: '2026-09-01',
            stage: AccountStage.Funded,
        });
        const ledgerOnly = account(EVAL_PLAN, {
            accountSize: 150_000,
            label: 'Money only',
            planLabel: 'Rapid 150K',
            planSerial: null,
            purchasedOn: '2026-09-01',
            stage: AccountStage.Funded,
            tracking: AccountTracking.LedgerOnly,
        });
        const unknown = account(EVAL_PLAN, {
            label: 'Unknown plan',
            planSerial: 'no-such-plan',
        });
        const bustedOnly = account(OTHER_FIRM_EVAL_PLAN, {
            label: 'Busted only',
            status: AccountStatus.Busted,
        });
        const heldRows = rowsOf({
            accounts: [modeled, ledgerOnly, unknown, bustedOnly].map(
                overviewAccount,
            ),
            events: [purchased(modeled)],
        });
        const load = portfolioLoad(answered(heldRows));
        const requests = overviewEngineRequestsOf(load, USER_ID);
        expect(requests).toHaveLength(2);
        expect(new Set(requests.map((request) => request.planSerial))).toEqual(
            new Set([EVAL_PLAN.serial]),
        );
    });

    it('values two accounts on one plan with different opt-ins separately: one request and one slot each, named by their opt-ins (PT-113)', () => {
        const plain = account(FUNDED_RESET_PLAN, {
            fundedOn: '2026-09-10',
            label: 'Plain',
            purchasedOn: '2026-09-01',
            stage: AccountStage.Funded,
        });
        const withReset = account(FUNDED_RESET_PLAN, {
            fundedOn: '2026-09-10',
            label: 'With reset',
            optIns: { takesFundedReset: true },
            purchasedOn: '2026-09-01',
            stage: AccountStage.Funded,
        });
        const rows = {
            accounts: [plain, withReset].map(overviewAccount),
            events: [purchased(plain), purchased(withReset)],
        };
        const load = portfolioLoad(answered(rowsOf(rows)));
        const documentedRuns = overviewEngineRequestsOf(load, USER_ID).filter(
            (request) => request.kind === OverviewRequestKind.DocumentedRun,
        );
        expect(
            documentedRuns.map((request) => request.optIns.takesFundedReset),
        ).toEqual([false, true]);
        const cards = engineCards(rows, {
            [FUNDED_RESET_PLAN.serial]: { documented: documentedFigures() },
        });
        expect(
            cards.fundedPayouts.rows.map(
                (entry) => entry.modeledUnavailableReason,
            ),
        ).toEqual([
            'Your accounts on this plan use different options, so there is no single expected figure.',
        ]);
        expect(
            cards.expectedNet.rows.map((row) => [row.plan, row.activeSlots]),
        ).toEqual([
            [expect.stringContaining('(no extra options)'), '1'],
            [expect.stringContaining('(funded reset)'), '1'],
        ]);
    });

    it('plans nothing while the ledger or the rulebook has not loaded', () => {
        const noEvents = portfolioLoad(
            queries({
                [PortfolioSource.Events]: { data: undefined, error: null },
            }),
        );
        expect(overviewEngineRequestsOf(noEvents, USER_ID)).toEqual([]);
        const noRulebook = portfolioLoad(
            queries({
                [PortfolioSource.Rulebook]: { data: undefined, error: null },
            }),
        );
        expect(overviewEngineRequestsOf(noRulebook, USER_ID)).toEqual([]);
    });

    it('carries the measured rebuy lag of the plan into the engine policy', () => {
        const old = account(EVAL_PLAN, {
            fundedOn: '2026-06-01',
            label: 'Old',
            purchasedOn: '2026-05-01',
            stage: AccountStage.Funded,
            status: AccountStatus.Busted,
        });
        const replacement = account(EVAL_PLAN, {
            fundedOn: '2026-07-20',
            label: 'Replacing accounts',
            purchasedOn: '2026-07-13',
            replacesAccountId: old.id,
            stage: AccountStage.Funded,
        });
        const rows = rowsOf({
            accounts: [old, replacement].map(overviewAccount),
            events: [
                purchased(old),
                event(old, AccountEventKind.EvalPassed, '2026-06-01'),
                event(old, AccountEventKind.Busted, '2026-07-02'),
                purchased(replacement),
                event(replacement, AccountEventKind.EvalPassed, '2026-07-20'),
            ],
        });
        const measured = rebuyLagDefault(
            replacementStats(PortfolioLedger.fromRows(USER_ID, rows)),
            EVAL_PLAN.serial,
        );
        expect(measured.basis).toBe(RebuyLagBasis.Measured);
        const [first] = overviewEngineRequestsOf(
            portfolioLoad(answered(rows)),
            USER_ID,
        );
        expect(first?.spec.enginePolicy.rebuyLagBasis).toBe(
            RebuyLagBasis.Measured,
        );
        expect(first?.spec.enginePolicy.rebuyLagDays).toBe(measured.days);
    });
});

describe('buildOverview expected net card (F-85, F-152)', () => {
    it('shows two numbers per plan, the documented policy and the payout-size optimum, each times the active funded slots, with every basis labelled from typed fields', () => {
        const { expectedNet } = engineCards(multiSlotRows(), {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures(),
                optimum: optimumFigures(),
            },
        });
        expect(expectedNet.status).toBe(ExpectedNetStatus.Ready);
        expect(expectedNet.rows).toHaveLength(1);
        const [row] = expectedNet.rows;
        expect(row?.plan).toBe(planName(EVAL_PLAN));
        expect(row?.activeSlots).toBe('2');
        expect(row?.sortValues).toEqual({
            activeSlots: 2,
            rankDocumented: 1,
            rankOptimum: 1,
        });
        expect(row?.documented).toEqual({
            creditFree: '$1,111 ± $9',
            creditInclusive: '$1,234 ± $11',
            requestSize: '$1,250',
            sortValues: {
                creditFree: 1111,
                creditInclusive: 1234,
                requestSize: 1250,
                totalCreditFree: 2222,
            },
            totalCreditFree: '$2,222',
        });
        expect(row?.optimum).toEqual({
            creditFree: '$1,400 ± $10',
            creditInclusive: '$1,500 ± $12',
            requestSize: '$750',
            sortValues: {
                creditFree: 1400,
                creditInclusive: 1500,
                requestSize: 750,
                totalCreditFree: 2800,
            },
            totalCreditFree: '$2,800',
        });
        expect(row?.labels.trials).toBe('1,234 simulations');
        expect(row?.labels.startBasis).toBe('New account');
        expect(row?.labels.retainedCushion).toContain('$2,750');
        expect(row?.labels.retainedCushion).toContain('in the account');
        expect(row?.labels.payoutPolicy).toContain('Payouts of');
        expect(row?.labels.payoutPolicy).toContain('$1,250');
        expect(row?.labels.creditBasis).toBe('Counts only payouts you receive');
    });

    it('names the live-transfer hazard of each figure the engine priced with it, and nothing for a firm without one', () => {
        const assumption = hazardAssumptionFor(EVAL_PLAN.plan);
        const rowOf = (answers: PlanAnswers) =>
            engineCards(multiSlotRows(), { [EVAL_PLAN.serial]: answers })
                .expectedNet.rows[0];
        const priced = rowOf({
            documented: documentedFigures({ liveTransfer: assumption }),
            optimum: optimumFigures({ liveTransfer: assumption }),
        });
        const unpriced = rowOf({
            documented: documentedFigures(),
            optimum: optimumFigures(),
        });
        const text = assumptionText(ENGINE_TEXT, assumption);

        expect(priced?.liveTransferNotes).toEqual([
            `Your rules. ${text}`,
            `Best payout amount. ${text}`,
        ]);
        expect(priced?.liveTransferNotes[0]).toContain(
            'Chance to go live after a payout: 30% (your own guess).',
        );
        expect(unpriced?.liveTransferNotes).toEqual([]);
    });

    it('names the confirmed cumulative live trigger the documented run priced, with the firm source, and nothing without one', () => {
        const assumption = cumulativePayoutTriggerAssumption(
            { amount: dollars(100_000), source: TRIGGER_SOURCE },
            {
                instrument: undefined,
                plan: EVAL_PLAN.plan,
                stopPoints: undefined,
            },
        );
        const rowOf = (answers: PlanAnswers) =>
            engineCards(multiSlotRows(), { [EVAL_PLAN.serial]: answers })
                .expectedNet.rows[0];
        const priced = rowOf({
            documented: documentedFigures({
                cumulativePayoutTrigger: assumption,
            }),
            optimum: optimumFigures(),
        });
        const unpriced = rowOf({
            documented: documentedFigures(),
            optimum: optimumFigures(),
        });

        expect(priced?.liveTransferNotes).toEqual([
            `Your rules. ${assumptionText(ENGINE_TEXT, assumption)}`,
        ]);
        expect(priced?.liveTransferNotes[0]).toContain(TRIGGER_SOURCE.url);
        expect(unpriced?.liveTransferNotes).toEqual([]);
    });

    it('names the confirmed cumulative live trigger the payout-size optimum priced, after the documented one, and nothing without one', () => {
        const assumption = cumulativePayoutTriggerAssumption(
            { amount: dollars(100_000), source: TRIGGER_SOURCE },
            {
                instrument: undefined,
                plan: EVAL_PLAN.plan,
                stopPoints: undefined,
            },
        );
        const rowOf = (answers: PlanAnswers) =>
            engineCards(multiSlotRows(), { [EVAL_PLAN.serial]: answers })
                .expectedNet.rows[0];
        const priced = rowOf({
            documented: documentedFigures({
                cumulativePayoutTrigger: assumption,
            }),
            optimum: optimumFigures({ cumulativePayoutTrigger: assumption }),
        });

        expect(priced?.liveTransferNotes).toEqual([
            `Your rules. ${assumptionText(ENGINE_TEXT, assumption)}`,
            `Best payout amount. ${assumptionText(ENGINE_TEXT, assumption)}`,
        ]);
    });

    it('labels live triggers not checked as optimistic, from the policy the request carries', () => {
        const rows = multiSlotRows();
        const [request] = overviewEngineRequestsOf(
            portfolioLoad(answered(rows)),
            USER_ID,
        );
        expect(request?.spec.enginePolicy.lifetimePayoutCapBasis).toBe(
            LifetimePayoutCapBasis.LiveTriggersNotChecked,
        );
        const cards = engineCards(rows, {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures(),
                optimum: optimumFigures(),
            },
        });
        expect(cards.expectedNet.rows[0]?.labels.lifetimeCapBasis).toContain(
            'Rules for going live not checked',
        );
    });

    it('ranks plans by credit-inclusive monthly net and marks both rows payout-policy sensitive when the optimum reorders them', () => {
        const cards = engineCards(twoPlanRows(), {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures({
                    expectedMonthlyNet: { standardError: 5, value: 1234 },
                }),
                optimum: optimumFigures({
                    expectedMonthlyNet: { standardError: 5, value: 1500 },
                }),
            },
            [OTHER_FIRM_EVAL_PLAN.serial]: {
                documented: documentedFigures({
                    expectedMonthlyNet: { standardError: 5, value: 1000 },
                }),
                optimum: optimumFigures({
                    expectedMonthlyNet: { standardError: 5, value: 2000 },
                }),
            },
        });
        const first = cards.expectedNet.rows.find(
            (row) => row.key === EVAL_PLAN.serial,
        );
        const second = cards.expectedNet.rows.find(
            (row) => row.key === OTHER_FIRM_EVAL_PLAN.serial,
        );
        expect(first?.rankDocumented).toBe('1 of 2');
        expect(first?.rankOptimum).toBe('2 of 2');
        expect(second?.rankDocumented).toBe('2 of 2');
        expect(second?.rankOptimum).toBe('1 of 2');
        expect(first?.policySensitiveNote).toContain(
            'With the best payout amount the order is different.',
        );
        expect(second?.policySensitiveNote).toContain(
            'With the best payout amount the order is different.',
        );
    });

    it('leaves the rows unmarked when both payout policies rank the plans the same way', () => {
        const cards = engineCards(twoPlanRows(), {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures({
                    expectedMonthlyNet: { standardError: 5, value: 1234 },
                }),
                optimum: optimumFigures({
                    expectedMonthlyNet: { standardError: 5, value: 1500 },
                }),
            },
            [OTHER_FIRM_EVAL_PLAN.serial]: {
                documented: documentedFigures({
                    expectedMonthlyNet: { standardError: 5, value: 1000 },
                }),
                optimum: optimumFigures({
                    expectedMonthlyNet: { standardError: 5, value: 1100 },
                }),
            },
        });
        for (const row of cards.expectedNet.rows) {
            expect(row.policySensitiveNote).toBeNull();
        }
    });

    it('is pending before the worker answers, and a plan with no answer shows pending text, not zero', () => {
        const cards = engineCards(multiSlotRows(), {});
        expect(cards.expectedNet.status).toBe(ExpectedNetStatus.Pending);
        const [row] = cards.expectedNet.rows;
        expect(row?.documented.creditFree).toBe(PENDING_FIGURE);
        expect(row?.optimum.creditFree).toBe(PENDING_FIGURE);
    });

    it('is failed with the worker failure text when the worker fails before answering', () => {
        const cards = engineCards(
            multiSlotRows(),
            {},
            'The background worker failed.',
        );
        expect(cards.expectedNet.status).toBe(ExpectedNetStatus.Failed);
        expect(cards.expectedNet.statusNote).toContain(
            'The background worker failed.',
        );
        expect(cards.expectedNet.rows[0]?.documented.creditFree).toBe(
            'Not available',
        );
    });

    it('lists a refused request by plan name and run with the engine text, and shows the figure as not available', () => {
        const cards = engineCards(multiSlotRows(), {
            [EVAL_PLAN.serial]: {
                documented: 'one ES contract risks more than your risk',
                optimum: optimumFigures(),
            },
        });
        expect(cards.expectedNet.status).toBe(ExpectedNetStatus.Ready);
        expect(cards.expectedNet.refused).toHaveLength(1);
        expect(cards.expectedNet.refused[0]).toMatchObject({
            plan: planName(EVAL_PLAN),
            reason: 'one ES contract risks more than your risk',
            run: 'Your rules',
        });
        expect(cards.expectedNet.rows[0]?.documented.creditFree).toBe(
            'Not available',
        );
        expect(cards.expectedNet.rows[0]?.optimum.creditFree).toBe(
            '$1,400 ± $10',
        );
    });

    it('has no plan rows and says so when no plan is held', () => {
        const closed = account(EVAL_PLAN, {
            label: 'Closed',
            status: AccountStatus.Closed,
        });
        const cards = engineCards(
            rowsOf({ accounts: [overviewAccount(closed)] }),
            {},
        );
        expect(cards.expectedNet.status).toBe(ExpectedNetStatus.NoPlans);
        expect(cards.expectedNet.rows).toEqual([]);
    });

    it('fills the expected net KPI with the slot-weighted credit-free monthly net and names the credit-inclusive figure in its detail', () => {
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            engineInputs(twoPlanRows(), {
                [EVAL_PLAN.serial]: {
                    documented: documentedFigures(),
                    optimum: optimumFigures(),
                },
                [OTHER_FIRM_EVAL_PLAN.serial]: {
                    documented: documentedFigures({
                        expectedMonthlyNet: { standardError: 5, value: 950 },
                        expectedMonthlyRealizedNet: {
                            standardError: 5,
                            value: 900,
                        },
                    }),
                    optimum: optimumFigures(),
                },
            }),
        );
        const kpi = readyCards(model.ledger).kpis.find(
            (candidate) => candidate.kind === OverviewKpiKind.ExpectedNet,
        );
        expect(kpi?.value).toBe(formatCurrency((2 * 1111 + 900) / 3));
        expect(kpi?.state).toBe(KpiState.Ready);
        expect(kpi?.note).toContain('still open at the end');
    });

    it("labels the expected net KPI from the user's rulebook: the default keeps your documented rule and a deviating rulebook says custom (PT-113)", () => {
        expect(expectedNetDetailOf(multiSlotRows())).toBe('Being calculated');
        const custom = expectedNetDetailOf({
            ...multiSlotRows(),
            rulebook: {
                ...DEFAULT_RULEBOOK,
                execution: {
                    ...DEFAULT_RULEBOOK.execution,
                    maxTradesPerWindow:
                        DEFAULT_RULEBOOK.execution.maxTradesPerWindow + 1,
                },
            },
        });
        expect(custom).toBe('Being calculated');
        expect(custom).not.toContain('Your rule');
    });

    it('keeps the expected net KPI pending without an engine answer, and not applicable with a failure', () => {
        const pending = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        ).kpis;
        expect(
            pending.find((kpi) => kpi.kind === OverviewKpiKind.ExpectedNet),
        ).toMatchObject({ state: KpiState.Pending, value: PENDING_FIGURE });
        const failed = engineCards(
            multiSlotRows(),
            {},
            'The background worker failed.',
        ).kpis.find((kpi) => kpi.kind === OverviewKpiKind.ExpectedNet);
        expect(failed?.value).toBe(NOT_APPLICABLE);
        expect(failed?.detail).toContain('The background worker failed.');
    });

    it('shows no active funded slot as not applicable instead of dividing by zero', () => {
        const eval1 = rowsOf({
            accounts: [
                overviewAccount(account(EVAL_PLAN, { label: 'Only eval' })),
            ],
        });
        const kpi = engineCards(eval1, {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures(),
                optimum: optimumFigures(),
            },
        }).kpis.find(
            (candidate) => candidate.kind === OverviewKpiKind.ExpectedNet,
        );
        expect(kpi?.value).toBe(NOT_APPLICABLE);
        expect(kpi?.detail).toContain('No funded account');
    });
});

describe('buildOverview modeled halves of the cards (F-73, F-78, F-V8, F-V9, F-V11)', () => {
    it('fills the cost card modeled column from the worker cost per funded account and the realized difference', () => {
        const rows = pinnedRows();
        const cards = engineCards(rows, {
            [EVAL_PLAN.serial]: { documented: documentedFigures() },
        });
        const analytics = costAnalytics(
            PortfolioLedger.fromRows(USER_ID, rows),
            new Map(),
        );
        const realized = analytics.perPlan[0]?.costPerFundedAccount ?? null;
        if (realized === null) throw new Error('fixture has a funded-account');
        const difference = realized - 77_700;
        const row = cards.cost.perPlan.find(
            (candidate) => candidate.key === EVAL_PLAN.serial,
        );
        expect(row?.modeled).toBe(cents(77_700));
        expect(row?.realizedMinusModeled).toBe(
            difference > 0 ? `+${cents(difference)}` : cents(difference),
        );
        expect(
            cards.cost.disclosures.some((text) =>
                text.includes(
                    'Your weakest stage appears once the simulation is done.',
                ),
            ),
        ).toBe(false);
        expect(
            cards.cost.disclosures.some((text) =>
                text.includes('1,234 simulations'),
            ),
        ).toBe(true);
    });

    it('keeps the cost card modeled column pending without an answer', () => {
        const cards = engineCards(pinnedRows(), {});
        const row = cards.cost.perPlan.find(
            (candidate) => candidate.key === EVAL_PLAN.serial,
        );
        expect(row?.modeled).toBe(PENDING_FIGURE);
        expect(
            cards.cost.disclosures.some((text) =>
                text.includes('The expected cost is being calculated.'),
            ),
        ).toBe(true);
    });

    it('pairs the realized pass rate and funded survival with the worker figures over its funded horizon', () => {
        const cards = engineCards(pinnedRows(), {
            [EVAL_PLAN.serial]: { documented: documentedFigures() },
        });
        const row = cards.outcomes.rows.find(
            (candidate) => candidate.key === EVAL_PLAN.serial,
        );
        expect(row?.modeledPassRate).toBe('30% ± 2%');
        expect(row?.modeledFundedSurvival).toBe(
            '55% ± 3% over 252 trading days',
        );
        expect(row?.sortValues).toMatchObject({
            modeledFundedSurvival: 0.55,
            modeledPassRate: 0.3,
            modeledSessionsToFunded: 12.5,
        });
        expect(row?.modeledSessionsToFunded).toBe('12.5 days ± 0.4');
        expect(
            cards.outcomes.disclosures.some((text) =>
                text.includes(
                    'Your weakest stage appears once the simulation is done.',
                ),
            ),
        ).toBe(false);
    });

    it('keeps the modeled outcome columns pending without an answer', () => {
        const row = engineCards(pinnedRows(), {}).outcomes.rows[0];
        expect(row?.modeledPassRate).toBe(PENDING_FIGURE);
        expect(row?.modeledFundedSurvival).toBe(PENDING_FIGURE);
        expect(row?.modeledSessionsToFunded).toBe(PENDING_FIGURE);
    });

    it('shows n/a for the modeled sessions to funded when no simulated attempt passed (PT-113)', () => {
        const row = engineCards(pinnedRows(), {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures({ daysToPass: null }),
            },
        }).outcomes.rows[0];
        expect(row?.modeledSessionsToFunded).toBe(NOT_APPLICABLE);
    });

    it('puts the modeled EV per attempt, pass rate, payout rate, payouts per paid funded account and funded value beside the realized ones', () => {
        const cards = engineCards(pinnedRows(), {
            [EVAL_PLAN.serial]: { documented: documentedFigures() },
        });
        const row = cards.attemptEconomics.rows.find(
            (candidate) => candidate.key === EVAL_PLAN.serial,
        );
        expect(row?.modeledEvPerAttempt).toBe('$55 ± $5');
        expect(row?.modeledPassRate).toBe('30% ± 2%');
        expect(row?.modeledPayoutRate).toBe('40% ± 1%');
        expect(row?.modeledPayoutsPerPaidFunded).toBe('3.75');
        expect(row?.modeledFundedValue).toBe('$900 ± $20');
        expect(row?.sortValues).toMatchObject({
            modeledEvPerAttempt: 55,
            modeledFundedValue: 900,
            modeledPassRate: 0.3,
            modeledPayoutRate: 0.4,
            modeledPayoutsPerPaidFunded: expect.closeTo(3.75) as unknown,
        });
    });

    it('computes the realized cohort over the calendar days of the worker funded horizon, and the default horizon without one', () => {
        const withEngine = engineCards(pinnedRows(), {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures({ fundedHorizonDays: 126 }),
            },
        });
        expect(withEngine.attemptEconomics.horizonDays).toBe(183);
        expect(withEngine.fundedPayouts.horizonDays).toBe(183);
        expect(
            withEngine.attemptEconomics.disclosures.some((text) =>
                text.includes('126 trading days'),
            ),
        ).toBe(true);
        const without = engineCards(pinnedRows(), {});
        expect(without.attemptEconomics.horizonDays).toBe(365);
        expect(without.fundedPayouts.horizonDays).toBe(365);
    });

    it('shows the modeled payouts-per-funded distribution as shares beside the realized counts', () => {
        const row = engineCards(pinnedRows(), {
            [EVAL_PLAN.serial]: { documented: documentedFigures() },
        }).fundedPayouts.rows.find(
            (candidate) => candidate.key === EVAL_PLAN.serial,
        );
        expect(row?.modeledCounts).toEqual([
            '60%',
            '20%',
            '10%',
            '5%',
            '3%',
            '2%',
            '0%',
            '0%',
            '0%',
            '0%',
            '0%',
        ]);
    });

    it('says a plan without an open account is not simulated, instead of blaming the simulation', () => {
        const rows = pinnedRows();
        const cards = engineCards(
            {
                ...rows,
                accounts: rows.accounts.map((entry) => ({
                    ...entry,
                    status: AccountStatus.Busted,
                })),
            },
            {},
        );
        const reason = 'Only plans you have an open account on are simulated.';
        for (const found of [
            cards.attemptEconomics.rows,
            cards.cost.perPlan,
            cards.fundedPayouts.rows,
        ]) {
            expect(
                found.map((entry) => entry.modeledUnavailableReason),
            ).toEqual([reason]);
        }
    });

    it('flags the engine funded value only when it differs from the realized one beyond noise', () => {
        const farApart = engineCards(
            realizedCohortRows(EVAL_PLAN, {
                busted: 0,
                paidDollars: 100,
                passed: 8,
            }),
            {
                [EVAL_PLAN.serial]: {
                    documented: documentedFigures({
                        expectedPayoutPerFundedAccount: {
                            standardError: 20,
                            value: 900,
                        },
                    }),
                },
            },
        ).fundedPayouts.rows[0];
        expect(farApart?.fundedValueFlag).toContain(
            'Really different from what was expected:',
        );
        const close = engineCards(
            realizedCohortRows(EVAL_PLAN, {
                busted: 0,
                paidDollars: 100,
                passed: 8,
            }),
            {
                [EVAL_PLAN.serial]: {
                    documented: documentedFigures({
                        expectedPayoutPerFundedAccount: {
                            standardError: 20,
                            value: 105,
                        },
                    }),
                },
            },
        ).fundedPayouts.rows[0];
        expect(close?.fundedValueFlag).toBeNull();
    });

    it('never flags the funded value when the realized sample has no standard error', () => {
        const row = engineCards(pinnedRows(), {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures({
                    expectedPayoutPerFundedAccount: {
                        standardError: 1,
                        value: 5,
                    },
                }),
            },
        }).fundedPayouts.rows[0];
        expect(row?.fundedValueFlag).toBeNull();
    });

    it('names the biggest weakness per plan in the funnel only when the stage differs from the engine beyond noise and costs money', () => {
        const rows = realizedCohortRows(EVAL_PLAN, {
            busted: 6,
            paidDollars: 500,
            passed: 2,
        });
        const weak = engineCards(rows, {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures({
                    attemptPassProbability: {
                        standardError: 0.01,
                        value: 0.9,
                    },
                }),
            },
        }).funnel;
        expect(weak.weaknesses).toHaveLength(1);
        expect(weak.weaknesses[0]?.plan).toBe(planName(EVAL_PLAN));
        expect(weak.weaknesses[0]?.text).toContain('Pass rate');
        expect(weak.weaknesses[0]?.text).toContain('per attempt');
        expect(weak.weaknesses[0]?.text).toContain('per month');
        expect(weak.weaknesses[0]?.text).not.toContain('Payout rate');
        expect(weak.biggestWeakness).toContain('Pass rate');
    });

    it('lists no weakness when the gap is within noise, and says the realized stages are not beyond noise', () => {
        const rows = realizedCohortRows(EVAL_PLAN, {
            busted: 6,
            paidDollars: 500,
            passed: 2,
        });
        const within = engineCards(rows, {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures({
                    attemptPassProbability: {
                        standardError: 0.01,
                        value: 0.3,
                    },
                }),
            },
        }).funnel;
        expect(within.weaknesses).toEqual([]);
        expect(within.biggestWeakness).toContain(
            'No stage is clearly worse than expected. The largest difference is in',
        );
    });

    it('lists no weakness from a realized sample too small to have a standard error, such as one open account', () => {
        const funnel = engineCards(pinnedRows(), {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures({
                    attemptPassProbability: {
                        standardError: 0.001,
                        value: 0.99,
                    },
                }),
            },
        }).funnel;
        expect(funnel.weaknesses).toEqual([]);
    });

    it('keeps the biggest-weakness line pending without an engine answer', () => {
        const funnel = engineCards(pinnedRows(), {}).funnel;
        expect(funnel.weaknesses).toEqual([]);
        expect(funnel.biggestWeakness).toContain(
            'Your weakest stage appears once the simulation is done.',
        );
        const withoutEngine = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        expect(withoutEngine.funnel.biggestWeakness).toContain(
            'Your weakest stage appears once the simulation is done.',
        );
    });

    it('uses an empty engine by default so existing callers keep their pending copy', () => {
        expect(NO_OVERVIEW_ENGINE.failure).toBeNull();
        expect(NO_OVERVIEW_ENGINE.outcomes.size).toBe(0);
        expect(Object.values(NO_OVERVIEW_ENGINE.groupFailures)).toEqual([
            null,
            null,
            null,
            null,
        ]);
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        expect(cards.expectedNet.status).toBe(ExpectedNetStatus.Pending);
    });
});

describe('buildOverview cushion and payout readiness boards (F-80, F-81)', () => {
    it.each([
        AccountStatus.Busted,
        AccountStatus.Closed,
        AccountStatus.Suspended,
    ])(
        'leaves a funded account with status %s and a snapshot off both boards while an active one stays (PT-113)',
        (status) => {
            const active = mffFundedAccount('Active', 1000);
            const ended = mffFundedAccount('Not active', 125);
            const rows = rowsOf({
                accounts: [active.row, { ...ended.row, status }],
                snapshots: [active.snapshot, ended.snapshot],
            });
            const { boards } = buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            );
            if (boards.kind !== OverviewSectionStatus.Ready) {
                throw new Error(`boards not ready: ${boards.kind}`);
            }
            expect(boards.cushion.rows.map((row) => row.account)).toEqual([
                'Active',
            ]);
            expect(
                boards.cushion.unavailable.map((row) => row.account),
            ).toEqual([]);
            expect(boards.readiness.rows.map((row) => row.account)).toEqual([
                'Active',
            ]);
        },
    );

    it('ranks accounts nearest to their floor first with the floor, the dollar cushion and the cushion in risk units', () => {
        const near = mffFundedAccount('Near floor', 125);
        const comfortable = mffFundedAccount('Comfortable', 1000);
        const unsnapshotted = account(mffProEntry(), {
            fundedOn: '2026-08-01',
            label: 'Balance not known',
            purchasedOn: '2026-07-01',
            stage: AccountStage.Funded,
        });
        const rows = rowsOf({
            accounts: [
                comfortable.row,
                near.row,
                overviewAccount(unsnapshotted),
            ],
            snapshots: [comfortable.snapshot, near.snapshot],
        });
        const { boards } = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        );
        if (boards.kind !== OverviewSectionStatus.Ready) {
            throw new Error(`boards not ready: ${boards.kind}`);
        }
        expect(boards.cushion.rows.map((row) => row.account)).toEqual([
            'Near floor',
            'Comfortable',
        ]);
        const [first, second] = boards.cushion.rows;
        expect(first?.floor).toBe(cents(Math.round(near.threshold * 100)));
        expect(first?.cushion).toBe(cents(12_500));
        expect(first?.lossesLeft).toBe('1');
        expect(second?.lossesLeft).toBe('4');
        const { balanceCents, highestEodBalanceCents } = near.snapshot;
        const zeroBasedRows = rowsOf({
            accounts: [
                {
                    ...near.row,
                    dashboardConvention: DashboardBalanceConvention.ZeroBased,
                },
            ],
            snapshots: [
                {
                    ...near.snapshot,
                    balanceCents: usdCents(balanceCents - 5_000_000),
                    highestEodBalanceCents: usdCents(
                        (highestEodBalanceCents ?? 0) - 5_000_000,
                    ),
                },
            ],
        });
        const zeroBased = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(zeroBasedRows),
        ).boards;
        if (zeroBased.kind !== OverviewSectionStatus.Ready) {
            throw new Error(`boards not ready: ${zeroBased.kind}`);
        }
        expect(zeroBased.cushion.rows[0]).toMatchObject({
            cushion: first?.cushion,
            floor: cents(Math.round(near.threshold * 100) - 5_000_000),
        });
        expect(boards.cushion.unavailable).toEqual([
            {
                account: 'Balance not known',
                isAwaitingSnapshot: true,
                key: unsnapshotted.id,
                reason: 'it has no balance yet',
            },
        ]);
    });

    it('marks only an account that lacks a snapshot as awaiting one, never a ledger-only account a balance cannot fix', () => {
        const unsnapshotted = account(mffProEntry(), {
            fundedOn: '2026-08-01',
            label: 'Balance not known',
            purchasedOn: '2026-07-01',
            stage: AccountStage.Funded,
        });
        const ledgerOnly = account(EVAL_PLAN, {
            accountSize: 150_000,
            fundedOn: '2026-08-01',
            label: 'Money only',
            planLabel: 'Rapid 150K',
            planSerial: null,
            purchasedOn: '2026-07-01',
            stage: AccountStage.Funded,
            tracking: AccountTracking.LedgerOnly,
        });
        const rows = rowsOf({
            accounts: [unsnapshotted, ledgerOnly].map(overviewAccount),
        });
        const { boards } = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        );
        if (boards.kind !== OverviewSectionStatus.Ready) {
            throw new Error(`boards not ready: ${boards.kind}`);
        }
        expect(awaitingOf(boards.cushion.unavailable)).toEqual([
            ['Balance not known', true],
            ['Money only', false],
        ]);
        expect(awaitingOf(boards.readiness.unavailable)).toEqual([
            ['Balance not known', true],
            ['Money only', false],
        ]);
        const exposure = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        ).exposure;
        if (exposure.kind !== OverviewSectionStatus.Ready) {
            throw new Error(`exposure not ready: ${exposure.kind}`);
        }
        expect(awaitingOf(exposure.model.unavailable)).toEqual([
            ['Balance not known', true],
            ['Money only', false],
        ]);
    });

    it('shows no payout for an account whose plan rules changed, on the board, in the alerts and in the next payouts', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const builtWith = (planRulesChanged: boolean) =>
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                fromStateInputs(
                    {
                        accounts: [{ ...funded.row, planRulesChanged }],
                        snapshots: [funded.snapshot],
                    },
                    accountFromStateFigures(),
                ),
            );
        const shownBy = (planRulesChanged: boolean) => {
            const { alerts, boards, nextPayout } = builtWith(planRulesChanged);
            if (boards.kind !== OverviewSectionStatus.Ready) {
                throw new Error(`boards not ready: ${boards.kind}`);
            }
            return {
                isPayoutAlerted: readyAlerts(alerts).some(
                    ({ kind }) => kind === AlertKind.PayoutEligible,
                ),
                nextPayout: readyNextPayout(nextPayout).rows[0]?.view.kind,
                ready: boards.readiness.rows.map(({ account }) => account),
                toCheck: boards.readiness.unavailable.map(
                    ({ account }) => account,
                ),
            };
        };
        expect(shownBy(false)).toEqual({
            isPayoutAlerted: true,
            nextPayout: AccountFromStateViewKind.Ready,
            ready: ['Funded'],
            toCheck: [],
        });
        expect(shownBy(true)).toEqual({
            isPayoutAlerted: false,
            nextPayout: AccountFromStateViewKind.Refused,
            ready: [],
            toCheck: ['Funded'],
        });
    });

    it('shows a funded account with room as eligible with the rule-capped amount at the effective request and the net after the split (PT-113 pins the outcome)', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const rows = rowsOf({
            accounts: [funded.row],
            snapshots: [funded.snapshot],
        });
        const load = portfolioLoad(answered(rows));
        const states = accountStatesFromLoad(USER_ID, TODAY, load);
        const board = payoutReadinessBoardOf(DEFAULT_RULEBOOK, states);
        const expected = board.rows[0];
        if (expected?.kind !== PayoutReadinessRowKind.Eligible) {
            throw new Error('expected one eligible funded row');
        }
        const { boards } = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        );
        if (boards.kind !== OverviewSectionStatus.Ready) {
            throw new Error(`boards not ready: ${boards.kind}`);
        }
        const [row] = boards.readiness.rows;
        expect(row?.account).toBe('Funded');
        expect(row?.unlock).toBe('Ready now');
        expect(row?.requested).toBe(
            formatUsdCents(expected.requestedAmountCents),
        );
        expect(row?.sortValues).toEqual({
            netAfterSplit: expected.traderReceivesCents,
            requested: expected.requestedAmountCents,
        });
        expect(row?.netAfterSplit).toBe(
            formatUsdCents(expected.traderReceivesCents),
        );
        expect(row?.unlock).toBe('Ready now');
    });

    it('shows a funded account without room as blocked with its gate and what unlocks it (PT-113 pins the outcome)', () => {
        const funded = mffFundedAccount('Thin', 1800);
        const rows = rowsOf({
            accounts: [funded.row],
            snapshots: [
                {
                    ...funded.snapshot,
                    balanceCents: usdCents(
                        Math.round(
                            (funded.threshold - 9000) * CENTS_PER_DOLLAR,
                        ),
                    ),
                    highestEodBalanceCents: usdCents(
                        Math.round(
                            (funded.threshold - 9000) * CENTS_PER_DOLLAR,
                        ),
                    ),
                },
            ],
        });
        const load = portfolioLoad(answered(rows));
        const states = accountStatesFromLoad(USER_ID, TODAY, load);
        const board = payoutReadinessBoardOf(DEFAULT_RULEBOOK, states);
        expect(board.rows[0]?.kind).toBe(PayoutReadinessRowKind.Blocked);
        const { boards } = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        );
        if (boards.kind !== OverviewSectionStatus.Ready) {
            throw new Error(`boards not ready: ${boards.kind}`);
        }
        const [row] = boards.readiness.rows;
        expect(row?.account).toBe('Thin');
        expect(row?.requested).toBe(NOT_APPLICABLE);
        expect(row?.unlock.length).toBeGreaterThan(0);
    });

    it.each([
        [PayoutGate.NothingWithdrawable, 'more profit or time'],
        [PayoutGate.AccountConcluded, 'This payout is no longer possible'],
    ])(
        'words an unmeasured wait for the %s gate from the block reason, not as an unexplained estimate',
        (gate, expected) => {
            const funded = mffFundedAccount('Funded', 1800);
            const rows = rowsOf({
                accounts: [funded.row],
                snapshots: [funded.snapshot],
            });
            readinessOverride.rows = [
                {
                    accountId: funded.owner.id,
                    asOf: TODAY,
                    kind: PayoutReadinessRowKind.Blocked,
                    pendingAmountCents: null,
                    reason: { gate, kind: PayoutBlockReasonKind.Gate },
                    wait: null,
                },
            ];
            try {
                const { boards } = buildOverview(
                    OVERVIEW_TEXT,
                    ACCOUNTS_TEXT,
                    ENGINE_TEXT,
                    TOOL_PAGES_TEXT,
                    inputs(rows),
                );
                if (boards.kind !== OverviewSectionStatus.Ready) {
                    throw new Error(`boards not ready: ${boards.kind}`);
                }
                const [row] = boards.readiness.rows;
                expect(row?.requested).toBe(NOT_APPLICABLE);
                expect(row?.unlock).toContain(expected);
                expect(row?.unlock).not.toContain(
                    'wait: no closed-form estimate',
                );
            } finally {
                readinessOverride.rows = null;
            }
        },
    );

    it('shows a pending payout request as the block, with its amount', () => {
        const funded = mffFundedAccount('Pending payout', 100, '2026-09-20');
        const rows = rowsOf({
            accounts: [funded.row],
            payouts: [
                payout(funded.owner, 700_000, {
                    paidOn: null,
                    requestedOn: '2026-09-24',
                    status: PayoutStatus.Requested,
                }),
            ],
            snapshots: [funded.snapshot],
        });
        const { boards } = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        );
        if (boards.kind !== OverviewSectionStatus.Ready) {
            throw new Error(`boards not ready: ${boards.kind}`);
        }
        const [row] = boards.readiness.rows;
        expect(row?.requested).toBe(NOT_APPLICABLE);
        expect(row?.unlock).toContain(
            'Enter a new balance to see whether you can ask again',
        );
        expect(row?.note).toContain(cents(700_000));
    });

    it('lists a funded account whose saved limits cannot be read as unavailable with the reason, and counts such an eval as not funded', () => {
        const readIssues = [
            { kind: AccountReadIssueKind.CorruptPersonalRules } as const,
        ];
        const funded = mffFundedAccount('Unreadable', 1000);
        const evaluation = mffFundedAccount('Unreadable eval', 1000);
        const { boards } = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(
                rowsOf({
                    accounts: [
                        { ...funded.row, readIssues },
                        {
                            ...evaluation.row,
                            fundedOn: null,
                            readIssues,
                            stage: AccountStage.Eval,
                        },
                    ],
                    snapshots: [funded.snapshot, evaluation.snapshot],
                }),
            ),
        );
        if (boards.kind !== OverviewSectionStatus.Ready) {
            throw new Error(`boards not ready: ${boards.kind}`);
        }
        expect(boards.readiness.rows).toEqual([]);
        expect(boards.readiness.notFundedCount).toBe(1);
        expect(boards.readiness.unavailable).toMatchObject([
            {
                account: 'Unreadable',
                reason: expect.stringContaining(
                    'your own limits cannot be read',
                ) as unknown,
            },
        ]);
        expect(isAwaitingOnlySnapshots(boards.readiness.unavailable)).toBe(
            false,
        );
    });

    it.each([
        {
            status: PayoutStatus.Paid,
            text: 'A payout of $600 was paid after the last balance.',
        },
        {
            status: PayoutStatus.Requested,
            text: 'A payout of $600 was requested after the last balance.',
        },
    ])(
        'names a newer $status payout by what happened to it',
        ({ status, text }) => {
            const funded = mffFundedAccount('Funded', 1000);
            const owner = funded.row;
            const asOf = addIsoDays(funded.snapshot.asOf, -3);
            const debitedOn = addIsoDays(asOf, 1);
            const newer = payout(owner, 60_000, {
                approvedOn: debitedOn,
                paidOn: status === PayoutStatus.Paid ? debitedOn : null,
                requestedOn: debitedOn,
                status,
            });
            const { boards } = buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(
                    rowsOf({
                        accounts: [owner],
                        payouts: [newer],
                        snapshots: [{ ...funded.snapshot, asOf }],
                    }),
                ),
            );
            if (boards.kind !== OverviewSectionStatus.Ready) {
                throw new Error(`boards not ready: ${boards.kind}`);
            }
            expect(boards.readiness.rows[0]?.note).toBe(text);
        },
    );

    it('counts accounts that are not funded and lists accounts without a usable state with the reason', () => {
        const unsnapshotted = account(mffProEntry(), {
            fundedOn: '2026-08-01',
            label: 'Balance not known',
            purchasedOn: '2026-07-01',
            stage: AccountStage.Funded,
        });
        const evalAccount = account(EVAL_PLAN, { label: 'Eval only' });
        const rows = rowsOf({
            accounts: [unsnapshotted, evalAccount].map(overviewAccount),
        });
        const { boards } = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        );
        if (boards.kind !== OverviewSectionStatus.Ready) {
            throw new Error(`boards not ready: ${boards.kind}`);
        }
        expect(boards.readiness.rows).toEqual([]);
        expect(boards.readiness.unavailable.map((row) => row.account)).toEqual(
            expect.arrayContaining(['Balance not known']),
        );
    });

    it('is pending while the ledger has not loaded and failed with the missing source when a source failed', () => {
        const pending = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(
                pinnedRows(),
                queries({
                    [PortfolioSource.Events]: { data: undefined, error: null },
                }),
            ),
        ).boards;
        expect(pending).toEqual({ kind: OverviewSectionStatus.Pending });
        const failedLoad = portfolioLoad(
            queries({
                [PortfolioSource.Events]: {
                    data: undefined,
                    error: new Error('events down'),
                },
            }),
        );
        const failed = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            {
                ...inputs(pinnedRows()),
                load: failedLoad,
            },
        ).boards;
        expect(failed).toMatchObject({ kind: OverviewSectionStatus.Failed });
    });

    it('uses the same near-floor ranking as the library board', () => {
        const near = mffFundedAccount('Near floor', 125);
        const rows = rowsOf({
            accounts: [near.row],
            snapshots: [near.snapshot],
        });
        const load = portfolioLoad(answered(rows));
        const board = cushionBoardOf(
            DEFAULT_RULEBOOK,
            accountStatesFromLoad(USER_ID, TODAY, load),
        );
        const { boards } = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        );
        if (boards.kind !== OverviewSectionStatus.Ready) {
            throw new Error(`boards not ready: ${boards.kind}`);
        }
        expect(boards.cushion.rows.map((row) => row.key)).toEqual(
            board.rows.map((row) => row.accountId),
        );
    });
});

function documentedRequestText(): string {
    const rows = rowsOf(multiSlotRows());
    const request = overviewEngineRequestsOf(
        portfolioLoad(answered(rows)),
        USER_ID,
    ).find(
        (candidate) =>
            candidate.kind === OverviewRequestKind.DocumentedRun &&
            candidate.planSerial === EVAL_PLAN.serial,
    );
    if (request === undefined) throw new Error('no documented run');
    const plan = findFirm(request.firmId)?.findPlanBySerial(request.planSerial);
    if (plan === null || plan === undefined) {
        throw new Error('the documented run names no modeled plan');
    }
    return formatCurrency(
        resolveDocumentedPayoutRequestSize(
            plan,
            request.spec.enginePolicy,
            request.spec.rulebook.payout,
        ),
    );
}

describe('the overview labels the documented payout request even when the engine has no answer (PT-42c follow-up)', () => {
    it('names the documented request, never $0, on an expected net row whose documented run failed', () => {
        const cards = engineCards(multiSlotRows(), {
            [EVAL_PLAN.serial]: {
                documented: 'None of your plans could be calculated.',
                optimum: optimumFigures(),
            },
        });
        const [row] = cards.expectedNet.rows;
        expect(row?.labels.payoutPolicy).toContain(
            `Payouts of ${documentedRequestText()}`,
        );
        expect(row?.labels.payoutPolicy).not.toContain('$0 request');
    });

    it('names the documented request, never $0, on a projection row whose run failed', () => {
        const model = projectionModelOf(
            'None of your plans could be calculated.',
        );
        const [row] = model.rows;
        expect(row?.labels.payoutPolicy).toContain(
            `Payouts of ${documentedRequestText()}`,
        );
        expect(row?.labels.payoutPolicy).not.toContain('$0 request');
    });
});

describe('buildOverview expected net card with a partial payout-size answer (F-152)', () => {
    const thirdSerial = mffProEntry().serial;

    function answersWith(
        middle: PlanAnswers['optimum'],
    ): Readonly<Record<string, PlanAnswers>> {
        return {
            [EVAL_PLAN.serial]: {
                documented: netFigures(1200),
                optimum: netOptimum(1300),
            },
            [OTHER_FIRM_EVAL_PLAN.serial]: {
                documented: netFigures(1000),
                optimum: middle,
            },
            [thirdSerial]: {
                documented: netFigures(800),
                optimum: netOptimum(900),
            },
        };
    }

    it('ranks every plan in both columns and marks nothing when all three optima agree with the documented order', () => {
        const { rows } = engineCards(
            threePlanRows(),
            answersWith(netOptimum(1100)),
        ).expectedNet;
        expect(rows).toHaveLength(3);
        expect(
            rows
                .map((row) => row.rankDocumented)
                .toSorted((a, b) => a.localeCompare(b)),
        ).toEqual(['1 of 3', '2 of 3', '3 of 3']);
        expect(
            rows
                .map((row) => row.rankOptimum)
                .toSorted((a, b) => a.localeCompare(b)),
        ).toEqual(['1 of 3', '2 of 3', '3 of 3']);
        for (const row of rows) expect(row.policySensitiveNote).toBeNull();
    });

    it('does not claim the order changes while one payout-size optimum is still pending', () => {
        const { rows } = engineCards(
            threePlanRows(),
            answersWith(undefined),
        ).expectedNet;
        expect(rows).toHaveLength(3);
        for (const row of rows) {
            expect(row.policySensitiveNote).toBeNull();
            expect(row.rankOptimum).toBe(NOT_APPLICABLE);
        }
        expect(
            rows
                .map((row) => row.rankDocumented)
                .toSorted((a, b) => a.localeCompare(b)),
        ).toEqual(['1 of 3', '2 of 3', '3 of 3']);
    });

    it('does not claim the order changes while one payout-size optimum is refused', () => {
        const { rows } = engineCards(
            threePlanRows(),
            answersWith('one ES contract risks more than your risk'),
        ).expectedNet;
        expect(rows).toHaveLength(3);
        for (const row of rows) {
            expect(row.policySensitiveNote).toBeNull();
            expect(row.rankOptimum).toBe(NOT_APPLICABLE);
        }
    });

    it("says the optimum ranks are withheld when one plan's optimum is refused, and not when every optimum answered (PT-113)", () => {
        const refused = engineCards(
            threePlanRows(),
            answersWith('one ES contract risks more than your risk'),
        ).expectedNet;
        expect(refused.disclosures).toContain(
            ENGINE_TEXT.t('advisor.payoutPolicySensitivity.optimumMissing'),
        );
        const answered = engineCards(
            threePlanRows(),
            answersWith(netOptimum(1100)),
        ).expectedNet;
        expect(answered.disclosures).not.toContain(
            ENGINE_TEXT.t('advisor.payoutPolicySensitivity.optimumMissing'),
        );
    });

    it('still marks every row when all three optima reorder the plans', () => {
        const { rows } = engineCards(
            threePlanRows(),
            answersWith(netOptimum(5000)),
        ).expectedNet;
        const marked = rows.filter((row) => row.policySensitiveNote !== null);
        expect(marked.length).toBeGreaterThan(0);
        expect(
            rows.find((row) => row.key === OTHER_FIRM_EVAL_PLAN.serial)
                ?.rankOptimum,
        ).toBe('1 of 3');
    });
});

describe('buildOverview funnel weaknesses across plans (F-V11)', () => {
    it('multiplies a plan weakness by that plan own attempts per month, not the whole portfolio rate', () => {
        const rows = mergedRows(
            realizedCohortRows(EVAL_PLAN, {
                busted: 14,
                paidDollars: 500,
                passed: 2,
            }),
            realizedCohortRows(OTHER_FIRM_EVAL_PLAN, {
                busted: 6,
                paidDollars: 500,
                passed: 2,
            }),
        );
        const { weaknesses } = engineCards(rows, {
            [EVAL_PLAN.serial]: { documented: matchedFigures(0.9) },
            [OTHER_FIRM_EVAL_PLAN.serial]: { documented: matchedFigures(0.9) },
        }).funnel;
        expect(weaknesses).toHaveLength(2);
        const rateOf = new Map([
            [planName(EVAL_PLAN), 16 / 17],
            [planName(OTHER_FIRM_EVAL_PLAN), 8 / 17],
        ]);
        for (const weakness of weaknesses) {
            const expected = rateOf.get(weakness.plan);
            if (expected === undefined) throw new Error(weakness.plan);
            const ratio =
                amountOf(weakness.text, 'month') /
                amountOf(weakness.text, 'attempt');
            expect(ratio).toBeCloseTo(expected, 1);
        }
    });

    it.each([EVAL_PLAN, OTHER_FIRM_EVAL_PLAN])(
        'lists the plan with the larger monthly loss first and names it in the headline (%#)',
        (bigger) => {
            const smaller =
                bigger === EVAL_PLAN ? OTHER_FIRM_EVAL_PLAN : EVAL_PLAN;
            const rows = mergedRows(
                realizedCohortRows(EVAL_PLAN, {
                    busted: 14,
                    paidDollars: 500,
                    passed: 2,
                }),
                realizedCohortRows(OTHER_FIRM_EVAL_PLAN, {
                    busted: 14,
                    paidDollars: 500,
                    passed: 2,
                }),
            );
            const { biggestWeakness, weaknesses } = engineCards(rows, {
                [bigger.serial]: { documented: matchedFigures(0.9) },
                [smaller.serial]: { documented: matchedFigures(0.5) },
            }).funnel;
            expect(weaknesses).toHaveLength(2);
            expect(weaknesses[0]?.plan).toBe(planName(bigger));
            expect(biggestWeakness).toContain(planName(bigger));
        },
    );

    it('says so when a larger gap sits in a stage that cannot be tested for noise', () => {
        const rows = realizedCohortRows(EVAL_PLAN, {
            busted: 6,
            paidDollars: 500,
            passed: 2,
        });
        const { biggestWeakness } = engineCards(rows, {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures({
                    attemptPassProbability: {
                        standardError: 0.01,
                        value: 0.9,
                    },
                }),
            },
        }).funnel;
        expect(biggestWeakness).toContain('Pass rate');
        expect(biggestWeakness).toContain(
            'Your weakest stage: Apex Trader Funding $50K · EOD trailing, Pass rate: -$585 per attempt, -$275 per month compared with the simulation. The difference in Payouts per account that pays out is larger, but that can be luck.',
        );
        expect(biggestWeakness).toContain('Payouts per account that pays out');
    });

    it('adds no untested-stage remark when the named weakness is the largest gap', () => {
        const rows = realizedCohortRows(EVAL_PLAN, {
            busted: 14,
            paidDollars: 500,
            passed: 2,
        });
        const { biggestWeakness } = engineCards(rows, {
            [EVAL_PLAN.serial]: { documented: matchedFigures(0.9) },
        }).funnel;
        expect(biggestWeakness).toContain('Pass rate');
        expect(biggestWeakness).not.toContain(
            'Your weakest stage: Apex Trader Funding $50K · EOD trailing, Pass rate: -$585 per attempt, -$275 per month compared with the simulation. The difference in Payouts per account that pays out is larger, but that can be luck.',
        );
    });
});

describe('buildOverview funnel attempt cost stage (PT-77)', () => {
    it('names an attempt cost gap as the largest untested stage with its own label', () => {
        const owners = Array.from({ length: 10 }, (_, index) =>
            account(EVAL_PLAN, {
                ...(index < 9
                    ? { fundedOn: '2024-06-01', stage: AccountStage.Funded }
                    : { status: AccountStatus.Busted }),
                label: `Matured ${String(index)}`,
                purchasedOn: '2024-05-01',
            }),
        );
        const rows = rowsOf({
            accounts: owners.map(overviewAccount),
            events: owners.flatMap((owner, index) => [
                purchased(owner),
                index < 9
                    ? event(owner, AccountEventKind.EvalPassed, '2024-06-01')
                    : event(owner, AccountEventKind.Busted, '2024-05-20'),
            ]),
            fees: owners.map((owner) =>
                fee(owner, FeeKind.EvalPurchase, 15_000, '2024-05-01'),
            ),
            payouts: owners.slice(0, 9).map((owner) =>
                payout(owner, 50_000, {
                    netCents: 50_000,
                    paidOn: '2024-07-15',
                    requestedOn: '2024-07-10',
                }),
            ),
        });
        const { biggestWeakness } = engineCards(rows, {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures({
                    anyPayoutGivenFundedProbability: {
                        standardError: 0.01,
                        value: 1,
                    },
                    attemptPassProbability: { standardError: 0.01, value: 0.9 },
                    costPerAttempt: { standardError: 1, value: 20 },
                    expectedPayoutPerFundedAccount: {
                        standardError: 20,
                        value: 500,
                    },
                    payoutsPerFundedAccount: { standardError: 0.1, value: 1 },
                }),
            },
        }).funnel;
        expect(biggestWeakness).toContain('Cost per attempt');
        expect(biggestWeakness).toContain('but that can be luck.');
    });
});

describe('buildOverview funnel noise line names only the same plan untestable gap (F-V11)', () => {
    it('does not point at another plan untestable gap under a weakness named for a different plan', () => {
        const rows = mergedRows(
            realizedCohortRows(EVAL_PLAN, {
                busted: 14,
                paidDollars: 500,
                passed: 2,
            }),
            realizedCohortRows(OTHER_FIRM_EVAL_PLAN, {
                busted: 6,
                paidDollars: 500,
                passed: 2,
            }),
        );
        const { biggestWeakness } = engineCards(rows, {
            [EVAL_PLAN.serial]: { documented: matchedFigures(0.9) },
            [OTHER_FIRM_EVAL_PLAN.serial]: {
                documented: documentedFigures({
                    attemptPassProbability: {
                        standardError: 0.01,
                        value: 0.25,
                    },
                }),
            },
        }).funnel;
        expect(biggestWeakness).toContain(planName(EVAL_PLAN));
        expect(biggestWeakness).not.toContain(
            'Your weakest stage: Apex Trader Funding $50K · EOD trailing, Pass rate: -$585 per attempt, -$275 per month compared with the simulation. The difference in Payouts per account that pays out is larger, but that can be luck.',
        );
        expect(biggestWeakness).not.toContain(planName(OTHER_FIRM_EVAL_PLAN));
    });

    it('names an untestable largest gap of the plan the weakness is named for', () => {
        const rows = mergedRows(
            realizedCohortRows(EVAL_PLAN, {
                busted: 6,
                paidDollars: 500,
                passed: 2,
            }),
            realizedCohortRows(OTHER_FIRM_EVAL_PLAN, {
                busted: 14,
                paidDollars: 500,
                passed: 2,
            }),
        );
        const { biggestWeakness } = engineCards(rows, {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures({
                    attemptPassProbability: {
                        standardError: 0.01,
                        value: 0.9,
                    },
                }),
            },
            [OTHER_FIRM_EVAL_PLAN.serial]: { documented: matchedFigures(0.9) },
        }).funnel;
        expect(biggestWeakness).toContain(
            'Your weakest stage: Apex Trader Funding $50K · EOD trailing, Pass rate: -$585 per attempt, -$275 per month compared with the simulation. The difference in Payouts per account that pays out is larger, but that can be luck.',
        );
        expect(biggestWeakness).toContain('Payouts per account that pays out');
    });
});

describe('buildOverview cost card with an engine that never passes (F-73)', () => {
    const NEVER_PASSES = documentedFigures({
        attemptPassProbability: { standardError: 0, value: 0 },
        costPerFundedAccount: Infinity,
    });

    it('states that there is no modeled cost instead of an unexplained not applicable', () => {
        const cards = engineCards(pinnedRows(), {
            [EVAL_PLAN.serial]: { documented: NEVER_PASSES },
        });
        const row = cards.cost.perPlan.find(
            (candidate) => candidate.key === EVAL_PLAN.serial,
        );
        expect(row?.modeled).toBe('Not possible: no simulated attempt passes');
        expect(row?.realizedMinusModeled).toBe(row?.modeled);
    });

    it('shows no infinite or undefined number anywhere on the cost card', () => {
        const cards = engineCards(pinnedRows(), {
            [EVAL_PLAN.serial]: { documented: NEVER_PASSES },
        });
        const text = JSON.stringify(cards.cost);
        expect(text).not.toMatch(/Infinity|NaN/);
    });

    it('keeps not applicable for a realized side that has no funded account while the modeled cost exists', () => {
        const rows = rowsOf({
            accounts: [
                overviewAccount(account(EVAL_PLAN, { label: 'Only eval' })),
            ],
        });
        const row = engineCards(rows, {
            [EVAL_PLAN.serial]: { documented: documentedFigures() },
        }).cost.perPlan.find((candidate) => candidate.key === EVAL_PLAN.serial);
        expect(row?.modeled).toBe(cents(77_700));
        expect(row?.realizedMinusModeled).toBe(NOT_APPLICABLE);
    });
});

describe('buildOverview realized survival basis next to the modeled horizon (F-78)', () => {
    it('says the realized survival is not horizon-matched and counts a young funded account as a survivor', () => {
        const cards = engineCards(pinnedRows(), {
            [EVAL_PLAN.serial]: { documented: documentedFigures() },
        });
        const disclosure = cards.outcomes.disclosures.find((text) =>
            text.includes(
                'trading days ahead, your own counts every funded account, also new ones.',
            ),
        );
        expect(disclosure).toContain('252 trading days');
        expect(disclosure).toContain(
            'trading days ahead, your own counts every funded account, also new ones.',
        );
        const row = cards.outcomes.rows.find(
            (candidate) => candidate.key === EVAL_PLAN.serial,
        );
        expect(row?.openFunded).toBe('1');
    });

    it('does not mention a modeled horizon before the engine answers', () => {
        const cards = engineCards(pinnedRows(), {});
        expect(
            cards.outcomes.disclosures.some((text) =>
                text.includes(
                    'trading days ahead, your own counts every funded account, also new ones.',
                ),
            ),
        ).toBe(false);
    });
});

describe('buildOverview expected net KPI coverage (F-99)', () => {
    it('names the active funded slots left out when the engine refuses one plan, so the figure is never read as the whole portfolio', () => {
        const kpi = engineCards(twoPlanRows(), {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures(),
                optimum: optimumFigures(),
            },
            [OTHER_FIRM_EVAL_PLAN.serial]: {
                documented: 'one ES contract risks more than your risk',
                optimum: optimumFigures(),
            },
        }).kpis.find(
            (candidate) => candidate.kind === OverviewKpiKind.ExpectedNet,
        );
        expect(kpi?.value).toBe(formatCurrency(1111));
        expect(kpi?.detail).toBe(
            'Average of 2 funded accounts (1 not calculated)',
        );
        expect(kpi?.note).toContain('$1,234');
    });

    it('adds no exclusion note when every held plan is answered', () => {
        const kpi = engineCards(twoPlanRows(), {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures(),
                optimum: optimumFigures(),
            },
            [OTHER_FIRM_EVAL_PLAN.serial]: {
                documented: documentedFigures(),
                optimum: optimumFigures(),
            },
        }).kpis.find(
            (candidate) => candidate.kind === OverviewKpiKind.ExpectedNet,
        );
        expect(kpi?.detail).not.toContain('not counted');
    });
});

function exposureModelOf(rows: PortfolioRows) {
    return readyExposure(
        buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        ).exposure,
    );
}

function projectionFigures(
    overrides: Partial<PortfolioProjectionFigures> = {},
): PortfolioProjectionFigures {
    return {
        accountsRequested: 2,
        accountsSimulated: 2,
        dayBudget: 252,
        minRetainedCushion: 2750,
        payoutRequestSize: 1250,
        timeline: projectionTimeline(),
        timelineGaps: [],
        trials: 500,
        ...overrides,
    };
}

function projectionInputs(
    rows: Partial<PortfolioRows>,
    answer: PortfolioProjectionFigures | string | undefined,
    failure: null | string = null,
): OverviewInputs {
    const load = portfolioLoad(answered(rowsOf(rows)));
    const outcomes = new Map<string, OverviewOutcome>();
    for (const request of overviewProjectionRequestsOf(load, USER_ID)) {
        if (answer === undefined) continue;
        const key = overviewRequestKey(request);
        outcomes.set(
            key,
            typeof answer === 'string'
                ? { key, kind: OverviewOutcomeKind.Failed, reason: answer }
                : {
                      key,
                      kind: OverviewOutcomeKind.Succeeded,
                      result: {
                          figures: answer,
                          kind: OverviewRequestKind.PortfolioProjection,
                      },
                  },
        );
    }
    return {
        ...inputs(rows),
        engine: { ...uniformSlotEngine(failure), outcomes },
    };
}

function projectionModelOf(
    answer: PortfolioProjectionFigures | string | undefined,
    rows: PortfolioRows = multiSlotRows(),
    failure: null | string = null,
) {
    const built = buildOverview(
        OVERVIEW_TEXT,
        ACCOUNTS_TEXT,
        ENGINE_TEXT,
        TOOL_PAGES_TEXT,
        projectionInputs(rows, answer, failure),
    );
    return readyProjection(built.projection);
}

function projectionTimeline(): PortfolioTimelineResult {
    return {
        accountsSimulated: 2,
        assumptions: TEST_ASSUMPTIONS,
        breakEvenMonthValues: [2, 4, 6],
        days: [0, 126, 252],
        netP10: [0, -800, -500],
        netP50: [0, 150, 3200],
        netP90: [0, 900, 9100],
        payoutP10: [0, 0, 0],
        payoutP50: [0, 600, 5200],
        payoutP90: [0, 1500, 11_000],
        pEverCashflowPositive: 0.7,
        pFinalNetNegative: 0.2,
        spendP10: [0, 800, 1200],
        spendP50: [0, 450, 2000],
        spendP90: [0, 600, 1900],
        trials: 2000,
    };
}

function readyExposure(exposure: OverviewExposure) {
    if (exposure.kind !== OverviewSectionStatus.Ready) {
        throw new Error(`exposure not ready: ${exposure.kind}`);
    }
    return exposure.model;
}

function readyProjection(projection: OverviewProjection) {
    if (projection.kind !== OverviewSectionStatus.Ready) {
        throw new Error(`projection not ready: ${projection.kind}`);
    }
    return projection.model;
}

describe('overviewProjectionRequestsOf (PT-33, F-87)', () => {
    it('plans one portfolio-projection request per held plan with the active accounts on that plan', () => {
        const load = portfolioLoad(answered(multiSlotRows()));
        const requests = overviewProjectionRequestsOf(load, USER_ID);
        expect(requests).toHaveLength(1);
        const [request] = requests;
        expect(request?.kind).toBe(OverviewRequestKind.PortfolioProjection);
        expect(request?.planSerial).toBe(EVAL_PLAN.serial);
        expect(request?.accounts).toBe(2);
        expect(request?.spec.rulebook).toEqual(DEFAULT_RULEBOOK);
    });

    it('counts only active accounts, and plans nothing for a plan whose accounts are all suspended or busted', () => {
        const active = account(EVAL_PLAN, { label: 'Active' });
        const busted = account(EVAL_PLAN, {
            label: 'Lost',
            status: AccountStatus.Busted,
        });
        const suspended = account(OTHER_FIRM_EVAL_PLAN, {
            label: 'Suspended',
            status: AccountStatus.Suspended,
        });
        const heldRows = rowsOf({
            accounts: [active, busted, suspended].map(overviewAccount),
            events: [purchased(active)],
        });
        const load = portfolioLoad(answered(heldRows));
        const requests = overviewProjectionRequestsOf(load, USER_ID);
        expect(requests.map((request) => request.planSerial)).toEqual([
            EVAL_PLAN.serial,
        ]);
        expect(requests[0]?.accounts).toBe(1);
    });

    it('plans nothing while the ledger or the rulebook has not loaded', () => {
        const noEvents = portfolioLoad(
            queries({
                [PortfolioSource.Events]: { data: undefined, error: null },
            }),
        );
        expect(overviewProjectionRequestsOf(noEvents, USER_ID)).toEqual([]);
        const noRulebook = portfolioLoad(
            queries({
                [PortfolioSource.Rulebook]: { data: undefined, error: null },
            }),
        );
        expect(overviewProjectionRequestsOf(noRulebook, USER_ID)).toEqual([]);
    });

    it('carries the same engine policy as the documented-run request of the plan', () => {
        const load = portfolioLoad(answered(multiSlotRows()));
        const [documented] = overviewEngineRequestsOf(load, USER_ID);
        const [projection] = overviewProjectionRequestsOf(load, USER_ID);
        expect(projection?.spec.enginePolicy).toEqual(
            documented?.spec.enginePolicy,
        );
    });
});

function exposureRows() {
    const near = mffFundedAccount('Near floor', 125);
    const comfortable = mffFundedAccount('Comfortable', 1000);
    const groupId = 'group-mirror';
    return {
        comfortable,
        near,
        rows: rowsOf({
            accounts: [
                { ...near.row, copyGroupId: groupId },
                { ...comfortable.row, copyGroupId: groupId },
            ],
            copyGroups: [{ id: groupId, name: 'Mirror' }],
            snapshots: [near.snapshot, comfortable.snapshot],
        }),
    };
}

describe('buildOverview exposure (PT-33, F-86)', () => {
    it('shows first-trade risk, maximum daily loss and the share of the cushion at risk per account, from the library exposure', () => {
        const { rows } = exposureRows();
        const load = portfolioLoad(answered(rows));
        const states = accountStatesFromLoad(USER_ID, TODAY, load);
        const expected = exposureOf(
            DEFAULT_RULEBOOK,
            states.map((entry) => ({ ...entry, copyGroupId: null })),
        );
        expect(expected.accounts).toHaveLength(2);
        const model = exposureModelOf(rows);
        expect(model.accounts.map((row) => row.key)).toEqual(
            expected.accounts.map((row) => row.accountId),
        );
        for (const row of model.accounts) {
            const library = expected.accounts.find(
                (entry) => entry.accountId === row.key,
            );
            if (library === undefined) throw new Error('missing library row');
            expect(row.firstTradeRisk).toBe(
                formatCurrency(library.firstTradeRisk),
            );
            expect(row.maxDailyLoss).toBe(formatCurrency(library.maxDailyLoss));
            expect(row.cushion).toBe(formatCurrency(library.cushion));
            expect(row.shareOfCushionAtRisk).toBe(
                formatPercent(library.shareOfCushionAtRisk ?? 0),
            );
        }
        const nearRow = model.accounts.find(
            (row) => row.account === 'Near floor',
        );
        expect(nearRow?.cushion).toBe('$125');
        expect(nearRow?.firstTradeRisk).toBe('$125');
        expect(nearRow?.maxDailyLoss).toBe('$125');
        expect(nearRow?.shareOfCushionAtRisk).toBe('100%');
        const comfortableRow = model.accounts.find(
            (row) => row.account === 'Comfortable',
        );
        expect(comfortableRow?.firstTradeRisk).toBe('$250');
        expect(comfortableRow?.maxDailyLoss).toBe('$1,000');
        expect(comfortableRow?.shareOfCushionAtRisk).toBe('100%');
    });

    it('shows a copy group as one correlated bet with its worst-case daily loss and share of the combined cushion', () => {
        const { rows } = exposureRows();
        const model = exposureModelOf(rows);
        expect(model.groups).toHaveLength(1);
        const [group] = model.groups;
        expect(group?.group).toBe('Mirror');
        expect(group?.accounts).toBe('Near floor, Comfortable');
        expect(group?.maxDailyLoss).toBe('$1,125');
        expect(group?.totalCushion).toBe('$1,125');
        expect(group?.shareOfCushionAtRisk).toBe('100%');
        expect(group?.note).toContain('These 2 accounts win and lose together');
        expect(group?.note).toContain('2 accounts');
    });

    it('lists accounts it cannot compute with the reason instead of a zero, and leaves out accounts that are not active', () => {
        const funded = mffFundedAccount('Funded', 1000);
        const unsnapshotted = account(mffProEntry(), {
            fundedOn: '2026-08-01',
            label: 'Balance not known',
            purchasedOn: '2026-07-01',
            stage: AccountStage.Funded,
        });
        const unknown = account(EVAL_PLAN, {
            label: 'Unknown plan',
            planSerial: 'no-such-plan',
        });
        const busted = mffFundedAccount('Busted funded', 1000);
        const bustedRow: OverviewAccountRow = {
            ...busted.row,
            status: AccountStatus.Busted,
        };
        const rows = rowsOf({
            accounts: [
                funded.row,
                overviewAccount(unsnapshotted),
                overviewAccount(unknown),
                bustedRow,
            ],
            snapshots: [funded.snapshot, busted.snapshot],
        });
        const model = exposureModelOf(rows);
        expect(model.accounts.map((row) => row.account)).toEqual(['Funded']);
        expect(
            model.unavailable.map((row) => [row.account, row.reason]),
        ).toEqual([
            ['Balance not known', 'it has no balance yet'],
            [
                'Unknown plan',
                expect.stringContaining('no-such-plan') as unknown,
            ],
        ]);
    });

    it('is pending while the ledger has not loaded and failed with the missing source when a source failed', () => {
        const pending = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(
                pinnedRows(),
                queries({
                    [PortfolioSource.Events]: { data: undefined, error: null },
                }),
            ),
        ).exposure;
        expect(pending).toEqual({ kind: OverviewSectionStatus.Pending });
        const failedLoad = portfolioLoad(
            queries({
                [PortfolioSource.Events]: {
                    data: undefined,
                    error: new Error('events down'),
                },
            }),
        );
        const failed = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            {
                ...inputs(pinnedRows()),
                load: failedLoad,
            },
        ).exposure;
        expect(failed).toMatchObject({ kind: OverviewSectionStatus.Failed });
    });

    it('caps the account and group maximum daily loss at a personal daily loss limit of $300, as the advice and the copy groups page do (PT-113)', () => {
        const { comfortable, near } = exposureRows();
        const groupId = 'group-mirror';
        const rows = rowsOf({
            accounts: [
                { ...near.row, copyGroupId: groupId },
                {
                    ...comfortable.row,
                    copyGroupId: groupId,
                    personalRules: { dailyLossLimitCents: usdCents(30_000) },
                },
            ],
            copyGroups: [{ id: groupId, name: 'Mirror' }],
            snapshots: [near.snapshot, comfortable.snapshot],
        });
        const model = exposureModelOf(rows);
        const comfortableRow = model.accounts.find(
            (row) => row.account === 'Comfortable',
        );
        expect(comfortableRow?.maxDailyLoss).toBe('$300');
        expect(model.groups[0]?.maxDailyLoss).toBe('$425');
        expect(comfortableRow?.sortValues.maxDailyLoss).toBe(300);
        expect(model.groups[0]?.sortValues.maxDailyLoss).toBe(425);
    });

    it('names a copy group member it leaves out of the combined exposure (PT-113)', () => {
        const { comfortable, near } = exposureRows();
        const live = mffFundedAccount('Live member', 1000);
        const groupId = 'group-mirror';
        const rows = rowsOf({
            accounts: [
                { ...near.row, copyGroupId: groupId },
                { ...comfortable.row, copyGroupId: groupId },
                {
                    ...live.row,
                    copyGroupId: groupId,
                    stage: AccountStage.Live,
                },
            ],
            copyGroups: [{ id: groupId, name: 'Mirror' }],
            snapshots: [near.snapshot, comfortable.snapshot, live.snapshot],
        });
        const [group] = exposureModelOf(rows).groups;
        expect(group?.note).toContain('1 account not included: Live member.');
    });

    it('says how the maximum daily loss is counted, from the documented rungs', () => {
        const { rows } = exposureRows();
        const model = exposureModelOf(rows);
        expect(model.disclosures.join(' ')).toContain(
            'The most you can lose in a day when you follow your rulebook and every trade loses.',
        );
        expect(model.disclosures.join(' ')).toContain('cushion');
    });
});

describe('buildOverview fresh-start projection (PT-33, F-87)', () => {
    it('shows one row per plan with the P10, P50 and P90 final net, the loss probability and the break-even month, every figure from the engine answer', () => {
        const model = projectionModelOf(projectionFigures());
        expect(model.status).toBe(ExpectedNetStatus.Ready);
        expect(model.rows).toHaveLength(1);
        const [row] = model.rows;
        expect(row?.key).toBe(EVAL_PLAN.serial);
        expect(row?.plan).toBe(planName(EVAL_PLAN));
        expect(row?.finalNet).toEqual({
            p10: '-$500',
            p50: '$3,200',
            p90: '$9,100',
        });
        expect(row?.finalSpendMedian).toBe('$2,000');
        expect(row?.finalPayoutMedian).toBe('$5,200');
        expect(row?.probabilityFinalNetNegative).toBe('20%');
        expect(row?.probabilityEverPositive).toBe('70%');
        expect(row?.breakEvenMonth).toBe('4 months');
        expect(row?.result).toEqual(projectionTimeline());
        expect(row?.accounts).toBe('2');
        expect(row?.sortValues).toEqual({
            accounts: 2,
            breakEvenMonth: 4,
            finalNetP10: -500,
            finalNetP50: 3200,
            finalNetP90: 9100,
            finalPayoutMedian: 5200,
            finalSpendMedian: 2000,
            probabilityEverPositive: 0.7,
            probabilityFinalNetNegative: 0.2,
        });
    });

    it('labels every assumption: fresh start from a new purchase, trials, engine-resolved retained cushion, payout request and policy, lifetime cap basis, trades per day and the horizon', () => {
        const model = projectionModelOf(projectionFigures());
        const [row] = model.rows;
        expect(row?.labels.startBasis).toBe('Starts with new accounts');
        expect(row?.labels.trials).toBe('500 simulations');
        expect(row?.labels.retainedCushion).toContain('$2,750');
        expect(row?.labels.retainedCushion).toContain('in the account');
        expect(row?.labels.payoutPolicy).toContain('Payouts of');
        expect(row?.labels.payoutPolicy).toContain('$1,250');
        expect(row?.labels.lifetimeCapBasis).toContain(
            'Rules for going live not checked',
        );
        expect(row?.labels.tradesPerDay).toBe(
            `Trades per day: ${String(DEFAULT_RULEBOOK.strategy.tradesPerDayMax)} in the eval, ${String(DEFAULT_RULEBOOK.funded.tradesPerDayMax)} when funded`,
        );
        expect(row?.labels.horizon).toBe('252 trading days');
    });

    it('states the trades per day of the rulebook as run, with no cap, even above the cash-flow tool cap', () => {
        const rows: PortfolioRows = {
            ...multiSlotRows(),
            rulebook: {
                ...DEFAULT_RULEBOOK,
                funded: { ...DEFAULT_RULEBOOK.funded, tradesPerDayMax: 15 },
                strategy: { ...DEFAULT_RULEBOOK.strategy, tradesPerDayMax: 12 },
            },
        };
        for (const answer of [projectionFigures(), undefined]) {
            const [row] = projectionModelOf(answer, rows).rows;
            expect(row?.labels.tradesPerDay).toBe(
                'Trades per day: 12 in the eval, 15 when funded',
            );
            expect(row?.labels.tradesPerDay).not.toContain('capped');
        }
    });

    it('says the timeline books no end-of-horizon credit, unlike expected monthly net, so the two are never confused', () => {
        const model = projectionModelOf(projectionFigures());
        const text = model.disclosures.join(' ');
        expect(text).toContain(
            'Figures for the accounts you have now are under “Next payout”.',
        );
        expect(text).toContain(
            'Figures for the accounts you have now are under “Next payout”.',
        );
        expect(model.rows[0]?.labels.creditBasis).toContain(
            'Counts only payouts you receive.',
        );
    });

    it('lists each field the timeline cannot honour with its text', () => {
        const model = projectionModelOf(
            projectionFigures({
                timelineGaps: [
                    DocumentedPolicyTimelineGap.IntradayPathStepsPerR,
                    DocumentedPolicyTimelineGap.RebuyLagDays,
                ],
            }),
        );
        const [row] = model.rows;
        expect(row?.notHonoured).toHaveLength(2);
        expect(row?.notHonoured[0]).toContain(
            'Drawdown during a trade is counted less precisely here.',
        );
        expect(row?.notHonoured[1]).toContain(
            'A lost account is replaced the same day here.',
        );
        const clean = projectionModelOf(projectionFigures());
        expect(clean.rows[0]?.notHonoured).toEqual([]);
    });

    it('says the timeline does not simulate a confirmed cumulative payout trigger when the worker figures name it (PT-36s, F-145)', () => {
        const withTrigger = projectionModelOf(
            projectionFigures({
                timelineGaps: [
                    DocumentedPolicyTimelineGap.CumulativePayoutTrigger,
                ],
            }),
        );
        expect(withTrigger.rows[0]?.notHonoured).toEqual([
            ENGINE_TEXT.t(
                `advisor.policy.timelineGap.${DocumentedPolicyTimelineGap.CumulativePayoutTrigger}`,
            ),
        ]);
        const plain = projectionModelOf(projectionFigures());
        expect(plain.rows[0]?.notHonoured).toEqual([]);
    });

    it('lists only the gaps the worker figures carry, never reading the firm policy itself (PT-36t, F-145)', () => {
        const cumulativeTrigger = new CumulativeAmountTrigger(
            dollars(100_000),
            CONFIRMED_FIRM_SOURCE,
        );
        const model = withFirmPolicy(
            new SyntheticFirmPolicy({ triggers: [cumulativeTrigger] }),
            () => projectionModelOf(projectionFigures()),
        );
        expect(model.rows[0]?.notHonoured).toEqual([]);
    });

    it('lists the cumulative trigger gap once, in the declared order, beside the worker gaps (PT-36s)', () => {
        const figures = projectionFigures({
            timelineGaps: [
                DocumentedPolicyTimelineGap.RebuyLagDays,
                DocumentedPolicyTimelineGap.CumulativePayoutTrigger,
            ],
        });
        expect(projectionModelOf(figures).rows[0]?.notHonoured).toEqual([
            ENGINE_TEXT.t(
                `advisor.policy.timelineGap.${DocumentedPolicyTimelineGap.CumulativePayoutTrigger}`,
            ),
            ENGINE_TEXT.t(
                `advisor.policy.timelineGap.${DocumentedPolicyTimelineGap.RebuyLagDays}`,
            ),
        ]);
    });

    it('says how many accounts were simulated when the plan caps the funded accounts below the active count', () => {
        const model = projectionModelOf(
            projectionFigures({ accountsRequested: 7, accountsSimulated: 5 }),
        );
        expect(model.rows[0]?.accounts).toBe('5 of 7 (limit of the plan)');
    });

    it('states the assumptions of each projection and none before it ran', () => {
        const [row] = projectionModelOf(projectionFigures()).rows;
        expect(row?.assumptions).toBe(TEST_ASSUMPTIONS_TEXT);
        expect(projectionModelOf(undefined).rows[0]?.assumptions).toBeNull();
    });

    it('is pending before the worker answers and a plan with no answer shows pending text, not zero', () => {
        const model = projectionModelOf(undefined);
        expect(model.status).toBe(ExpectedNetStatus.Pending);
        const [row] = model.rows;
        expect(row?.finalNet.p50).toBe(PENDING_FIGURE);
        expect(row?.result).toBeNull();
    });

    it('is failed with the worker failure text when the worker fails before answering', () => {
        const model = projectionModelOf(
            undefined,
            multiSlotRows(),
            'The background worker failed.',
        );
        expect(model.status).toBe(ExpectedNetStatus.Failed);
        expect(model.statusNote).toContain('The background worker failed.');
    });

    it('lists a refused sizing as a typed refusal row with the engine text and no figures', () => {
        const model = projectionModelOf(
            'one ES contract risks more than your risk',
        );
        expect(model.refused).toEqual([
            {
                key: expect.any(String) as unknown,
                plan: planName(EVAL_PLAN),
                reason: 'one ES contract risks more than your risk',
            },
        ]);
        expect(model.rows[0]?.finalNet.p50).toBe(NOT_APPLICABLE);
        expect(model.rows[0]?.sortValues.finalNetP50).toBeNull();
        expect(model.rows[0]?.result).toBeNull();
    });

    it('has no plans to project when no plan is held, and waits for the rulebook', () => {
        const none = projectionModelOf(undefined, rowsOf({}));
        expect(none.status).toBe(ExpectedNetStatus.NoPlans);
        const waitingLoad = portfolioLoad({
            ...answered(multiSlotRows()),
            [PortfolioSource.Rulebook]: { data: undefined, error: null },
        });
        const waiting = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            {
                ...inputs(multiSlotRows()),
                load: waitingLoad,
            },
        );
        expect(readyProjection(waiting.projection).status).toBe(
            ExpectedNetStatus.Pending,
        );
    });

    it('is pending while the ledger has not loaded and failed with the missing source when a source failed', () => {
        const pending = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(
                pinnedRows(),
                queries({
                    [PortfolioSource.Events]: { data: undefined, error: null },
                }),
            ),
        ).projection;
        expect(pending).toEqual({ kind: OverviewSectionStatus.Pending });
        const failedLoad = portfolioLoad(
            queries({
                [PortfolioSource.Events]: {
                    data: undefined,
                    error: new Error('events down'),
                },
            }),
        );
        const failed = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            {
                ...inputs(pinnedRows()),
                load: failedLoad,
            },
        ).projection;
        expect(failed).toMatchObject({ kind: OverviewSectionStatus.Failed });
    });
});

const CONFIRMED_FIRM_SOURCE = {
    fetchedOn: '2026-09-01',
    quote: 'a synthetic firm quote',
    sourceKind: PolicySourceKind.LiveFetch,
    url: 'https://example.test/policy',
    verification: PolicyVerification.Confirmed,
} as const;

const NEEDS_PASTE_FIRM_SOURCE = {
    verification: PolicyVerification.NeedsPaste,
} as const;

const CONFIRMED_SOURCE_TEXT =
    '“a synthetic firm quote” https://example.test/policy, 1 Sep 2026';

const CONFLICTED_FIRM_SOURCE = {
    conflicting: CONFIRMED_FIRM_SOURCE,
    fetchedOn: '2026-09-01',
    quote: 'a synthetic conflicting quote',
    sourceKind: PolicySourceKind.LiveFetch,
    url: 'https://example.test/policy',
    verification: PolicyVerification.Conflict,
} as const;

class SyntheticFirmPolicy extends FirmAccountPolicy {
    constructor(
        private readonly options: {
            readonly pool?: SharedPoolPolicy;
            readonly triggers?: readonly LiveTransitionTrigger[];
        },
    ) {
        super();
    }

    override capPolicyFor(plan: Plan) {
        return this.options.pool ?? super.capPolicyFor(plan);
    }

    override liveTriggersFor(plan: Plan) {
        return this.options.triggers ?? super.liveTriggersFor(plan);
    }
}

function fundedAccounts(entry: PlanEntry, count: number): LedgerAccountRow[] {
    return Array.from({ length: count }, () =>
        account(entry, {
            fundedOn: '2026-09-02',
            stage: AccountStage.Funded,
        }),
    );
}

function pooledPolicy(overrides: Partial<SharedPoolPolicy> = {}) {
    return new SyntheticFirmPolicy({
        pool: {
            excludedPlans: [],
            household: false,
            kind: AccountCapPolicyKind.SharedPool,
            members: [EVAL_PLAN.serial, SAME_FIRM_SECOND_EVAL_PLAN.serial],
            poolSize: 5,
            reduction: null,
            subCaps: [],
            ...overrides,
        },
    });
}

function withFirmPolicy<T>(policy: FirmAccountPolicy, run: () => T): T {
    const firm = EVAL_PLAN.firm as { accountPolicy: FirmAccountPolicy };
    const original = firm.accountPolicy;
    firm.accountPolicy = policy;
    try {
        return run();
    } finally {
        firm.accountPolicy = original;
    }
}

describe('buildOverview pooled cap card', () => {
    it('lists a firm without a verified pool as cap scope unverified and says that it may allow fewer accounts', () => {
        const owned = fundedAccounts(EVAL_PLAN, 1);
        const cards = cardsOf({
            accounts: owned.map(overviewAccount),
            events: owned.map((row) => purchased(row)),
        });
        expect(cards.pooledCaps.scopeNote).toContain(
            'None of these firms confirms whether the limit counts per plan',
        );
        const freeSlots = Math.max(
            0,
            EVAL_PLAN.firm.maxFundedAccounts(EVAL_PLAN.plan) - 1,
        );
        expect(cards.pooledCaps.rows).toEqual([
            expect.objectContaining({
                freeSlots: String(freeSlots),
                key: EVAL_PLAN.serial,
                poolFreeSlots: NOT_APPLICABLE,
                scope: PooledCapScope.CapScopeUnverified,
                used: '1',
            }),
        ]);
    });

    it('shows the pool headroom of a verified firm, without the remark about unconfirmed limits', () => {
        const owned = [
            ...fundedAccounts(EVAL_PLAN, 4),
            ...fundedAccounts(SAME_FIRM_SECOND_EVAL_PLAN, 1),
        ];
        const cards = withFirmPolicy(pooledPolicy(), () =>
            cardsOf({
                accounts: owned.map(overviewAccount),
                events: owned.map((row) => purchased(row)),
            }),
        );
        expect(cards.pooledCaps.scopeNote).toBeNull();
        const pooled = new Map(
            cards.pooledCaps.rows.map((row) => [row.key, row]),
        );
        expect(pooled.get(EVAL_PLAN.serial)).toMatchObject({
            freeSlots: '0',
            poolFreeSlots: '0',
            scope: PooledCapScope.SharedPool,
            sortValues: { freeSlots: 0, poolFreeSlots: 0, used: 4 },
            used: '4',
        });
        expect(pooled.get(SAME_FIRM_SECOND_EVAL_PLAN.serial)).toMatchObject({
            freeSlots: '0',
            poolFreeSlots: '0',
            scope: PooledCapScope.SharedPool,
            used: '1',
        });
    });

    it('states which accounts a cap counts, whatever the pool verification', () => {
        const owned = fundedAccounts(EVAL_PLAN, 1);
        const unverified = cardsOf({
            accounts: owned.map(overviewAccount),
            events: owned.map((row) => purchased(row)),
        });
        const verified = withFirmPolicy(pooledPolicy(), () =>
            cardsOf({
                accounts: owned.map(overviewAccount),
                events: owned.map((row) => purchased(row)),
            }),
        );
        for (const cards of [unverified, verified]) {
            expect(cards.pooledCaps.countingNote).toBe(
                'Funded accounts that are active or suspended count. Live, ended and archived accounts do not.',
            );
        }
    });

    it('names a firm whose verified pool is shared across a household, as a disclosure only', () => {
        const owned = fundedAccounts(EVAL_PLAN, 1);
        const cards = withFirmPolicy(pooledPolicy({ household: true }), () =>
            cardsOf({
                accounts: owned.map(overviewAccount),
                events: owned.map((row) => purchased(row)),
            }),
        );
        expect(cards.pooledCaps.householdNote).toBe(
            `${EVAL_PLAN.firm.displayName} counts all accounts in one home together. Accounts of others in your home are not shown here.`,
        );
    });

    it('has no household note when no pool is shared across a household', () => {
        const owned = fundedAccounts(EVAL_PLAN, 1);
        const cards = cardsOf({
            accounts: owned.map(overviewAccount),
            events: owned.map((row) => purchased(row)),
        });
        expect(cards.pooledCaps.householdNote).toBeNull();
    });
});

describe('buildOverview live proximity card', () => {
    it('shows the payouts left before a verified per-account trigger and lists only funded accounts that are still open', () => {
        const [owner, busted] = fundedAccounts(EVAL_PLAN, 2).map(
            (row, index) =>
                index === 1 ? { ...row, status: AccountStatus.Busted } : row,
        );
        if (owner === undefined || busted === undefined)
            throw new Error('rows');
        const cards = withFirmPolicy(
            new SyntheticFirmPolicy({
                triggers: [
                    new PayoutCountPerAccountTrigger(3, CONFIRMED_FIRM_SOURCE),
                ],
            }),
            () =>
                cardsOf({
                    accounts: [owner, busted].map(overviewAccount),
                    events: [purchased(owner), purchased(busted)],
                    payouts: [
                        payout(owner, 50_000, { paidOn: '2026-09-05' }),
                        payout(owner, 50_000, { paidOn: '2026-09-10' }),
                    ],
                }),
        );
        expect(cards.liveProximity.accounts).toEqual([
            {
                account: owner.label,
                key: owner.id,
                paidPayouts: '2',
                plan: `${EVAL_PLAN.firm.displayName} ${EVAL_PLAN.plan.label}`,
                remaining: '1',
                requestedPayouts: '0',
                sortValues: {
                    paidPayouts: 2,
                    remaining: 1,
                    requestedPayouts: 0,
                    trigger: 3,
                },
                sourceText: CONFIRMED_SOURCE_TEXT,
                trigger: '3',
            },
        ]);
        expect(cards.liveProximity.firms).toEqual([]);
        expect(cards.liveProximity.unlistedNote).toBeNull();
    });

    it('never shows a number for an unverified firm: the firm row says unverified and no account row is listed', () => {
        const [owner] = fundedAccounts(EVAL_PLAN, 1);
        if (owner === undefined) throw new Error('rows');
        const cards = cardsOf({
            accounts: [overviewAccount(owner)],
            events: [purchased(owner)],
            payouts: [payout(owner, 50_000, { paidOn: '2026-09-05' })],
        });
        expect(cards.liveProximity.accounts).toEqual([]);
        expect(cards.liveProximity.firms).toEqual([
            {
                firm: EVAL_PLAN.firm.displayName,
                isVerified: false,
                key: EVAL_FIRM_KEY,
                paidSinceLastLive: '1',
                remaining: 'Not known',
                requestedSinceLastLive: '0',
                since: 'Always',
                sinceOn: null,
                sortValues: {
                    paidSinceLastLive: 1,
                    remaining: null,
                    requestedSinceLastLive: 0,
                    trigger: null,
                },
                sourceText: 'Not known',
                trigger: 'Not known',
            },
        ]);
        expect(cards.liveProximity.unlistedNote).toBe(
            '1 account is at a firm that does not say when you go live.',
        );
    });

    it('lists no row and notes the account when its only count trigger is an unconfirmed per-account one', () => {
        const [owner] = fundedAccounts(EVAL_PLAN, 1);
        if (owner === undefined) throw new Error('rows');
        const cards = withFirmPolicy(
            new SyntheticFirmPolicy({
                triggers: [
                    new PayoutCountPerAccountTrigger(
                        3,
                        NEEDS_PASTE_FIRM_SOURCE,
                    ),
                ],
            }),
            () =>
                cardsOf({
                    accounts: [overviewAccount(owner)],
                    events: [purchased(owner)],
                }),
        );
        expect(cards.liveProximity.accounts).toEqual([]);
        expect(cards.liveProximity.firms).toEqual([]);
        expect(cards.liveProximity.singleDayFacts).toEqual([]);
        expect(cards.liveProximity.openFundedAccounts).toBe(1);
        expect(cards.liveProximity.unlistedNote).toBe(
            '1 account is at a firm that does not say when you go live.',
        );
    });

    it('notes an open funded ledger-only account whose distance to live is not measured', () => {
        const ledgerOnly = account(EVAL_PLAN, {
            accountSize: 150_000,
            label: 'Money only',
            planLabel: 'Rapid 150K',
            planSerial: null,
            purchasedOn: '2026-09-01',
            stage: AccountStage.Funded,
            tracking: AccountTracking.LedgerOnly,
        });
        const cards = cardsOf({ accounts: [overviewAccount(ledgerOnly)] });
        expect(cards.liveProximity.openFundedAccounts).toBe(0);
        expect(cards.liveProximity.accounts).toEqual([]);
        expect(cards.liveProximity.firms).toEqual([]);
        expect(cards.liveProximity.unlistedNote).toBe(
            '1 account without a plan is not counted.',
        );
    });

    it('notes an open funded account whose plan is no longer modeled, and ignores an ended or evaluation ledger-only one', () => {
        const unknown = account(EVAL_PLAN, {
            fundedOn: '2026-09-10',
            label: 'Unknown plan',
            planSerial: 'no-such-plan',
            stage: AccountStage.Funded,
        });
        const endedLedgerOnly = account(EVAL_PLAN, {
            accountSize: 150_000,
            label: 'Ended',
            planLabel: 'Rapid 150K',
            planSerial: null,
            stage: AccountStage.Funded,
            status: AccountStatus.Busted,
            tracking: AccountTracking.LedgerOnly,
        });
        const evalLedgerOnly = account(EVAL_PLAN, {
            accountSize: 150_000,
            label: 'Eval',
            planLabel: 'Rapid 150K',
            planSerial: null,
            stage: AccountStage.Eval,
            tracking: AccountTracking.LedgerOnly,
        });
        const cards = cardsOf({
            accounts: [unknown, endedLedgerOnly, evalLedgerOnly].map(
                overviewAccount,
            ),
        });
        expect(cards.liveProximity.unlistedNote).toBe(
            '1 account with an old plan is not counted.',
        );
    });

    it('joins the unverified-firm note and the unmodeled-account note', () => {
        const [owner] = fundedAccounts(EVAL_PLAN, 1);
        if (owner === undefined) throw new Error('rows');
        const ledgerOnly = account(OTHER_FIRM_EVAL_PLAN, {
            accountSize: 150_000,
            label: 'Money only',
            planLabel: 'Rapid 150K',
            planSerial: null,
            stage: AccountStage.Funded,
            tracking: AccountTracking.LedgerOnly,
        });
        const cards = cardsOf({
            accounts: [owner, ledgerOnly].map(overviewAccount),
            events: [purchased(owner)],
        });
        expect(cards.liveProximity.unlistedNote).toBe(
            '1 account is at a firm that does not say when you go live. 1 account without a plan is not counted.',
        );
    });

    it('treats a conflicted trigger as unverified', () => {
        const [owner] = fundedAccounts(EVAL_PLAN, 1);
        if (owner === undefined) throw new Error('rows');
        const cards = withFirmPolicy(
            new SyntheticFirmPolicy({
                triggers: [
                    new PayoutCountPerAccountTrigger(3, CONFLICTED_FIRM_SOURCE),
                    new PayoutCountTotalTrigger(10, CONFLICTED_FIRM_SOURCE),
                ],
            }),
            () =>
                cardsOf({
                    accounts: [overviewAccount(owner)],
                    events: [purchased(owner)],
                }),
        );
        expect(cards.liveProximity.accounts).toEqual([]);
        expect(cards.liveProximity.firms[0]).toMatchObject({
            isVerified: false,
            remaining: 'Not known',
            trigger: 'Not known',
        });
    });

    it('counts a verified firm total since the latest move live', () => {
        const [owner, other] = fundedAccounts(EVAL_PLAN, 2);
        if (owner === undefined || other === undefined) throw new Error('rows');
        const cards = withFirmPolicy(
            new SyntheticFirmPolicy({
                triggers: [
                    new PayoutCountTotalTrigger(10, CONFIRMED_FIRM_SOURCE),
                ],
            }),
            () =>
                cardsOf({
                    accounts: [owner, other].map(overviewAccount),
                    events: [
                        purchased(owner),
                        purchased(other),
                        event(owner, AccountEventKind.MovedLive, '2026-09-08'),
                    ],
                    payouts: [
                        payout(other, 50_000, { paidOn: '2026-09-05' }),
                        payout(other, 50_000, { paidOn: '2026-09-12' }),
                        payout(other, 50_000, { paidOn: '2026-09-15' }),
                    ],
                }),
        );
        expect(cards.liveProximity.firms).toEqual([
            {
                firm: EVAL_PLAN.firm.displayName,
                isVerified: true,
                key: EVAL_FIRM_KEY,
                paidSinceLastLive: '2',
                remaining: '8',
                requestedSinceLastLive: '0',
                since: '8 Sep 2026',
                sinceOn: '2026-09-08',
                sortValues: {
                    paidSinceLastLive: 2,
                    remaining: 8,
                    requestedSinceLastLive: 0,
                    trigger: 10,
                },
                sourceText: CONFIRMED_SOURCE_TEXT,
                trigger: '10',
            },
        ]);
        expect(cards.liveProximity.accounts).toEqual([]);
        expect(cards.liveProximity.unlistedNote).toBeNull();
    });

    it('shows the requested payouts beside the paid ones and counts them toward a firm total', () => {
        const owners = fundedAccounts(EVAL_PLAN, 8);
        const [first, second] = owners;
        if (first === undefined || second === undefined)
            throw new Error('rows');
        const cards = withFirmPolicy(
            new SyntheticFirmPolicy({
                triggers: [
                    new PayoutCountTotalTrigger(10, CONFIRMED_FIRM_SOURCE),
                ],
            }),
            () =>
                cardsOf({
                    accounts: owners.map(overviewAccount),
                    events: owners.map((row) => purchased(row)),
                    payouts: [
                        ...owners.map((row, index) =>
                            payout(row, 50_000, {
                                paidOn: `2026-09-${String(index + 1).padStart(2, '0')}`,
                            }),
                        ),
                        payout(first, 50_000, {
                            paidOn: null,
                            requestedOn: '2026-09-20',
                            status: PayoutStatus.Requested,
                        }),
                        payout(second, 50_000, {
                            paidOn: null,
                            requestedOn: '2026-09-21',
                            status: PayoutStatus.Requested,
                        }),
                    ],
                }),
        );
        expect(cards.liveProximity.firms).toEqual([
            expect.objectContaining({
                paidSinceLastLive: '8',
                remaining: '0',
                requestedSinceLastLive: '2',
                trigger: '10',
            }),
        ]);
    });

    it('shows the account own requested payouts and counts them toward a per-account trigger', () => {
        const [owner] = fundedAccounts(EVAL_PLAN, 1);
        if (owner === undefined) throw new Error('rows');
        const cards = withFirmPolicy(
            new SyntheticFirmPolicy({
                triggers: [
                    new PayoutCountPerAccountTrigger(3, CONFIRMED_FIRM_SOURCE),
                ],
            }),
            () =>
                cardsOf({
                    accounts: [overviewAccount(owner)],
                    events: [purchased(owner)],
                    payouts: [
                        payout(owner, 50_000, { paidOn: '2026-09-05' }),
                        payout(owner, 50_000, {
                            paidOn: null,
                            requestedOn: '2026-09-20',
                            status: PayoutStatus.Requested,
                        }),
                    ],
                }),
        );
        expect(cards.liveProximity.accounts).toEqual([
            expect.objectContaining({
                paidPayouts: '1',
                remaining: '1',
                requestedPayouts: '1',
            }),
        ]);
    });

    it('counts the payouts the latest snapshot reports when they exceed the ledger paid count, as the alerts do', () => {
        const [owner] = fundedAccounts(EVAL_PLAN, 1);
        if (owner === undefined) throw new Error('rows');
        const cards = withFirmPolicy(
            new SyntheticFirmPolicy({
                triggers: [
                    new PayoutCountPerAccountTrigger(4, CONFIRMED_FIRM_SOURCE),
                ],
            }),
            () =>
                cardsOf({
                    accounts: [overviewAccount(owner)],
                    events: [purchased(owner)],
                    payouts: [payout(owner, 50_000, { paidOn: '2026-09-05' })],
                    snapshots: [snapshotRow(owner, { payoutsTaken: 3 })],
                }),
        );
        expect(cards.liveProximity.accounts).toEqual([
            expect.objectContaining({
                paidPayouts: '3',
                remaining: '1',
                requestedPayouts: '0',
            }),
        ]);
        expect(cards.liveProximity.disclosure).toContain(
            'Shown only when the firm says after how many payouts you go live. Payouts you asked for count too.',
        );
    });

    it('says not checked, never a zero count or a distance, for a firm total with an unreadable requested date', () => {
        const owners = fundedAccounts(EVAL_PLAN, 2);
        const [owner, sibling] = owners;
        if (owner === undefined || sibling === undefined) {
            throw new Error('rows');
        }
        const cards = withFirmPolicy(
            new SyntheticFirmPolicy({
                triggers: [
                    new PayoutCountTotalTrigger(10, CONFIRMED_FIRM_SOURCE),
                ],
            }),
            () =>
                cardsOf({
                    accounts: owners.map(overviewAccount),
                    events: owners.map((row) => purchased(row)),
                    payouts: [
                        payout(owner, 50_000, { paidOn: '2026-09-05' }),
                        payout(sibling, 50_000, { requestedOn: 'someday' }),
                    ],
                }),
        );
        expect(cards.liveProximity.firms).toEqual([
            expect.objectContaining({
                paidSinceLastLive: 'Not checked',
                remaining: 'Not checked',
                requestedSinceLastLive: 'Not checked',
                since: 'Not checked',
                trigger: '10',
            }),
        ]);
    });

    it('says not checked, never a zero count or a distance, for a per-account trigger when the account own payout date is unreadable', () => {
        const [owner] = fundedAccounts(EVAL_PLAN, 1);
        if (owner === undefined) throw new Error('rows');
        const cards = withFirmPolicy(
            new SyntheticFirmPolicy({
                triggers: [
                    new PayoutCountPerAccountTrigger(3, CONFIRMED_FIRM_SOURCE),
                ],
            }),
            () =>
                cardsOf({
                    accounts: [overviewAccount(owner)],
                    events: [purchased(owner)],
                    payouts: [
                        payout(owner, 50_000, { paidOn: '2026-09-05' }),
                        payout(owner, 50_000, { requestedOn: 'someday' }),
                    ],
                }),
        );
        expect(cards.liveProximity.accounts).toEqual([
            expect.objectContaining({
                paidPayouts: 'Not checked',
                remaining: 'Not checked',
                requestedPayouts: 'Not checked',
                trigger: '3',
            }),
        ]);
    });

    it('shows a verified single-day trigger as a fact with its quote and source', () => {
        const [owner] = fundedAccounts(EVAL_PLAN, 1);
        if (owner === undefined) throw new Error('rows');
        const trigger = new SingleDayProfitTrigger(
            dollars(10_000),
            true,
            false,
            CONFIRMED_FIRM_SOURCE,
        );
        const cards = withFirmPolicy(
            new SyntheticFirmPolicy({ triggers: [trigger] }),
            () =>
                cardsOf({
                    accounts: [overviewAccount(owner)],
                    events: [purchased(owner)],
                }),
        );
        expect(cards.liveProximity.firms).toEqual([]);
        expect(cards.liveProximity.accounts).toEqual([]);
        expect(cards.liveProximity.unlistedNote).toBeNull();
        expect(cards.liveProximity.singleDayFacts).toEqual([
            {
                fetchedOn: '2026-09-01',
                firm: EVAL_PLAN.firm.displayName,
                key: `${EVAL_PLAN.serial}-single-day`,
                plan: `${EVAL_PLAN.firm.displayName} ${EVAL_PLAN.plan.label}`,
                quote: 'a synthetic firm quote',
                source: 'https://example.test/policy',
                text: `${cents(1_000_000)} profit in one day moves the account to live`,
            },
        ]);
    });

    it('says nothing is unverified for a firm whose only verified trigger is a firm total: no account row, no note', () => {
        const owners = fundedAccounts(EVAL_PLAN, 2);
        const cards = withFirmPolicy(
            new SyntheticFirmPolicy({
                triggers: [
                    new PayoutCountTotalTrigger(10, CONFIRMED_FIRM_SOURCE),
                ],
            }),
            () =>
                cardsOf({
                    accounts: owners.map(overviewAccount),
                    events: owners.map((row) => purchased(row)),
                }),
        );
        expect(cards.liveProximity.accounts).toEqual([]);
        expect(cards.liveProximity.unlistedNote).toBeNull();
        expect(cards.liveProximity.firms).toHaveLength(1);
        expect(cards.liveProximity.firms[0]).toMatchObject({
            isVerified: true,
            remaining: '10',
            trigger: '10',
        });
    });

    it('shows no unverified firm row for a firm whose only verified trigger is per account', () => {
        const [owner] = fundedAccounts(EVAL_PLAN, 1);
        if (owner === undefined) throw new Error('rows');
        const cards = withFirmPolicy(
            new SyntheticFirmPolicy({
                triggers: [
                    new PayoutCountPerAccountTrigger(3, CONFIRMED_FIRM_SOURCE),
                ],
            }),
            () =>
                cardsOf({
                    accounts: [overviewAccount(owner)],
                    events: [purchased(owner)],
                }),
        );
        expect(cards.liveProximity.firms).toEqual([]);
        expect(cards.liveProximity.accounts).toHaveLength(1);
        expect(cards.liveProximity.unlistedNote).toBeNull();
    });

    it('does not call a firm unverified when its only verified trigger is a single-day profit', () => {
        const [owner] = fundedAccounts(EVAL_PLAN, 1);
        if (owner === undefined) throw new Error('rows');
        const singleDayTrigger = new SingleDayProfitTrigger(
            dollars(10_000),
            true,
            false,
            CONFIRMED_FIRM_SOURCE,
        );
        const cards = withFirmPolicy(
            new SyntheticFirmPolicy({
                triggers: [singleDayTrigger],
            }),
            () =>
                cardsOf({
                    accounts: [overviewAccount(owner)],
                    events: [purchased(owner)],
                }),
        );
        expect(cards.liveProximity.firms).toEqual([]);
        expect(cards.liveProximity.accounts).toEqual([]);
        expect(cards.liveProximity.unlistedNote).toBeNull();
        expect(cards.liveProximity.singleDayFacts).toHaveLength(1);
    });

    it('does not call a firm unverified for a verified discretionary trigger', () => {
        const [owner] = fundedAccounts(EVAL_PLAN, 1);
        if (owner === undefined) throw new Error('rows');
        const cards = withFirmPolicy(
            new SyntheticFirmPolicy({
                triggers: [new DiscretionaryTrigger(CONFIRMED_FIRM_SOURCE)],
            }),
            () =>
                cardsOf({
                    accounts: [overviewAccount(owner)],
                    events: [purchased(owner)],
                }),
        );
        expect(cards.liveProximity.firms).toEqual([]);
        expect(cards.liveProximity.accounts).toEqual([]);
        expect(cards.liveProximity.unlistedNote).toBeNull();
        expect(cards.liveProximity.openFundedAccounts).toBe(1);
    });

    it('says a verified cumulative payout trigger is not measured here instead of dropping it silently', () => {
        const [owner] = fundedAccounts(EVAL_PLAN, 1);
        if (owner === undefined) throw new Error('rows');
        const cumulativeTrigger = new CumulativeAmountTrigger(
            dollars(100_000),
            CONFIRMED_FIRM_SOURCE,
        );
        const cards = withFirmPolicy(
            new SyntheticFirmPolicy({ triggers: [cumulativeTrigger] }),
            () =>
                cardsOf({
                    accounts: [overviewAccount(owner)],
                    events: [purchased(owner)],
                }),
        );
        expect(cards.liveProximity.firms).toEqual([]);
        expect(cards.liveProximity.accounts).toEqual([]);
        expect(cards.liveProximity.unlistedNote).toBeNull();
        expect(cards.liveProximity.unmeasuredNote).toBe(
            `${EVAL_PLAN.firm.displayName} ${EVAL_PLAN.plan.label} also moves to live after ${cents(10_000_000)} of payouts. That is not counted here.`,
        );
    });

    it('still lists a trigger that is present but unconfirmed as unverified', () => {
        const [owner] = fundedAccounts(EVAL_PLAN, 1);
        if (owner === undefined) throw new Error('rows');
        const cards = withFirmPolicy(
            new SyntheticFirmPolicy({
                triggers: [
                    new PayoutCountPerAccountTrigger(
                        3,
                        NEEDS_PASTE_FIRM_SOURCE,
                    ),
                ],
            }),
            () =>
                cardsOf({
                    accounts: [overviewAccount(owner)],
                    events: [purchased(owner)],
                }),
        );
        expect(cards.liveProximity.accounts).toEqual([]);
        expect(cards.liveProximity.unlistedNote).toBe(
            '1 account is at a firm that does not say when you go live.',
        );
    });

    it('states what each number counts: paid and requested payouts, a firm total that restarts at the latest move live, and no household', () => {
        const cards = cardsOf({ accounts: [] });
        expect(cards.liveProximity.disclosure).toContain(
            'Shown only when the firm says after how many payouts you go live. Payouts you asked for count too.',
        );
        expect(cards.liveProximity.disclosure).toContain(
            'Shown only when the firm says after how many payouts you go live. Payouts you asked for count too.',
        );
        expect(cards.liveProximity.disclosure).toContain(
            'Shown only when the firm says after how many payouts you go live. Payouts you asked for count too.',
        );
        expect(cards.liveProximity.openFundedAccounts).toBe(0);
    });

    it('has no rows and no note when there is no funded account', () => {
        const cards = cardsOf({
            accounts: [overviewAccount(account(EVAL_PLAN))],
        });
        expect(cards.liveProximity.accounts).toEqual([]);
        expect(cards.liveProximity.unlistedNote).toBeNull();
    });
});

function accountFromStateFigures(
    overrides: Partial<AccountFromStateFigures> = {},
): AccountFromStateFigures {
    return {
        milestone: {
            debited: 1000,
            kind: MilestoneKind.Funded,
            received: 800,
            unmetGates: [],
            value: {
                kind: ValueChainStepOutcomeKind.Value,
                value: valueFigure(2500, 90),
            },
        },
        nextPayout: {
            accountLostBeforeFirstPayoutProbability: 0.04,
            accountLostBeforeFirstPayoutStandardError: 0.0044,
            alreadyEligible: false,
            expectedCalendarDaysToFirstPayout: {
                standardError: 0.5,
                value: 14,
            },
            expectedResetFeeBeforeFirstPayout: { standardError: 3, value: 12 },
            expectedSessionDaysToFirstPayout: { standardError: 0.4, value: 10 },
            firstPayoutCausedBreachProbability: 0.02,
            firstPayoutCausedBreachStandardError: 0.003,
            payingTrials: 1800,
            trials: 2000,
        },
        stage: SizingStage.Funded,
        startBasis: StartBasis.FromState,
        trials: 2000,
        valueNow: valueFigure(1800, 70),
        ...overrides,
    };
}

function activeEvalFixture() {
    const owner = account(EVAL_PLAN, {
        label: 'Eval-account',
        purchasedOn: '2026-09-01',
    });
    const start = EVAL_PLAN.plan.accountSize;
    return {
        owner,
        row: overviewAccount(owner),
        snapshot: snapshotRow(owner, {
            asOf: TODAY,
            balanceCents: usdCents(
                Math.round((start + 600) * CENTS_PER_DOLLAR),
            ),
            createdAt: new Date('2026-09-25T00:00:00Z'),
            dashboardFloorCents: null,
            highestEodBalanceCents: usdCents(
                Math.round((start + 600) * CENTS_PER_DOLLAR),
            ),
            highestIntradayBalanceCents: usdCents(
                Math.round((start + 600) * CENTS_PER_DOLLAR),
            ),
            tradingDays: 3,
        }),
    };
}

function baseNextPayout(): NonNullable<AccountFromStateFigures['nextPayout']> {
    const { nextPayout } = accountFromStateFigures();
    if (nextPayout === null) throw new Error('the fixture has no next payout');
    return nextPayout;
}

function fromStateInputs(
    rows: Partial<PortfolioRows>,
    answer: AccountFromStateFigures | string | undefined,
    failure: null | string = null,
): OverviewInputs {
    const load = portfolioLoad(answered(rowsOf(rows)));
    const outcomes = new Map<string, OverviewOutcome>();
    for (const request of overviewAccountRequestsOf(load, USER_ID, TODAY)) {
        if (answer === undefined) continue;
        const key = overviewRequestKey(request);
        outcomes.set(
            key,
            typeof answer === 'string'
                ? { key, kind: OverviewOutcomeKind.Failed, reason: answer }
                : {
                      key,
                      kind: OverviewOutcomeKind.Succeeded,
                      result: {
                          figures: answer,
                          kind: OverviewRequestKind.AccountFromState,
                      },
                  },
        );
    }
    return {
        ...inputs(rows),
        engine: { ...uniformSlotEngine(failure), outcomes },
    };
}

function readyFromStateView(
    rows: Partial<PortfolioRows>,
    answer: AccountFromStateFigures | string | undefined,
    failure: null | string = null,
) {
    const model = readyNextPayout(
        buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            fromStateInputs(rows, answer, failure),
        ).nextPayout,
    );
    const [row] = model.rows;
    if (row === undefined) throw new Error('expected a next payout row');
    return { model, row };
}

function readyNextPayout(nextPayout: OverviewNextPayout) {
    if (nextPayout.kind !== OverviewSectionStatus.Ready) {
        throw new Error(`next payout not ready: ${nextPayout.kind}`);
    }
    return nextPayout.model;
}

function singleAccountRequestsOf(
    row: OverviewAccountRow,
    snapshot: OverviewSnapshotRow,
) {
    const rows = rowsOf({ accounts: [row], snapshots: [snapshot] });
    return overviewAccountRequestsOf(
        portfolioLoad(answered(rows)),
        USER_ID,
        TODAY,
    );
}

function valueFigure(amount: number, standardError: number) {
    return {
        creditFree: { standardError, value: amount },
        creditInclusive: { standardError, value: amount + 150 },
        kind: ValueResultKind.Value as const,
        seed: 42,
        trials: 2000,
    };
}

function valueFigureWith(
    amount: number,
    standardError: number,
    liveTransfer: LiveTransferHazardAssumption | undefined,
) {
    return {
        ...valueFigure(amount, standardError),
        ...(liveTransfer !== undefined && { liveTransfer }),
    };
}

describe('overviewAccountRequestsOf (PT-37, F-87)', () => {
    it('plans one from-state request per active funded or eval account carrying its snapshot input and only the spec', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const evalAccount = activeEvalFixture();
        const rows = {
            accounts: [funded.row, evalAccount.row],
            snapshots: [funded.snapshot, evalAccount.snapshot],
        };
        const load = portfolioLoad(answered(rowsOf(rows)));
        const requests = overviewAccountRequestsOf(load, USER_ID, TODAY);
        expect(requests).toHaveLength(2);
        for (const request of requests) {
            expect(request.kind).toBe(OverviewRequestKind.AccountFromState);
            expect(request.spec.start).toBeUndefined();
            expect(request.spec.rulebook).toEqual(DEFAULT_RULEBOOK);
            expect(request.account?.asOf).toBe(TODAY);
            expect(structuredClone(request)).toEqual(request);
        }
        const stages = requests.map((request) => request.account?.stage);
        expect(stages).toContain(SizingStage.Funded);
        expect(stages).toContain(SizingStage.Eval);
        const fundedRequest = requests.find(
            (request) => request.account?.stage === SizingStage.Funded,
        );
        expect(fundedRequest?.account?.balance).toBeCloseTo(
            funded.threshold + 1800,
            6,
        );
        expect(fundedRequest?.planSerial).toBe(mffProEntry().serial);
    });

    it('carries the requested payouts of the account and of its firm siblings as the pending counts of each request (PT-36p, F-145)', () => {
        const first = mffFundedAccount('First', 1800);
        const second = mffFundedAccount('Second', 900);
        const requested = (owner: typeof first.owner, requestedOn: string) =>
            payout(owner, 50_000, {
                paidOn: null,
                requestedOn,
                status: PayoutStatus.Requested,
            });
        const rows = {
            accounts: [first.row, second.row],
            payouts: [
                requested(first.owner, '2026-09-20'),
                requested(first.owner, '2026-09-21'),
                requested(second.owner, '2026-09-22'),
            ],
            snapshots: [first.snapshot, second.snapshot],
        };
        const load = portfolioLoad(answered(rowsOf(rows)));
        const requests = overviewAccountRequestsOf(load, USER_ID, TODAY);
        const countsAt = (balance: number) =>
            requests.find((request) => request.account?.balance === balance)
                ?.pendingPayoutCounts;
        expect(countsAt(first.threshold + 1800)).toEqual({
            otherAccountsPendingPayoutCount: 1,
            pendingPayoutCount: 2,
        });
        expect(countsAt(second.threshold + 900)).toEqual({
            otherAccountsPendingPayoutCount: 2,
            pendingPayoutCount: 1,
        });
    });

    it('plans no request for an account whose firm has no payout count, instead of throwing or assuming no requests (PT-36p, F-145)', () => {
        const first = mffFundedAccount('First', 1800);
        const second = mffFundedAccount('Second', 900);
        const load = portfolioLoad(
            answered(
                rowsOf({
                    accounts: [first.row, second.row],
                    snapshots: [first.snapshot, second.snapshot],
                }),
            ),
        );
        const { ledger } = load;
        if (ledger.status !== OverviewSectionStatus.Ready) {
            throw new Error('the ledger section should be ready');
        }
        const unreadable = {
            ...load,
            ledger: {
                ...ledger,
                rows: {
                    ...ledger.rows,
                    payouts: [
                        payout(second.owner, 50_000, {
                            paidOn: '1900-01-01',
                            requestedOn: '1900-01-01',
                            status: PayoutStatus.Paid,
                        }),
                    ],
                },
            },
        };
        expect(() =>
            overviewAccountRequestsOf(unreadable, USER_ID, TODAY),
        ).not.toThrow();
        expect(overviewAccountRequestsOf(unreadable, USER_ID, TODAY)).toEqual(
            [],
        );
        expect(overviewAccountRequestsOf(load, USER_ID, TODAY)).toHaveLength(2);
    });

    it('carries the measured rebuy lag of the plan into the from-state policy, the same lag the documented run of that plan carries', () => {
        const entry = mffProEntry();
        const old = account(entry, {
            fundedOn: '2026-06-01',
            label: 'Old',
            purchasedOn: '2026-05-01',
            stage: AccountStage.Funded,
            status: AccountStatus.Busted,
        });
        const funded = mffFundedAccount('Replacing accounts', 1800);
        const replacement = {
            ...funded.owner,
            replacesAccountId: old.id,
        };
        const rows = rowsOf({
            accounts: [
                overviewAccount(old),
                {
                    ...funded.row,
                    replacesAccountId: old.id,
                },
            ],
            events: [
                purchased(old),
                event(old, AccountEventKind.EvalPassed, '2026-06-01'),
                event(old, AccountEventKind.Busted, '2026-07-02'),
                purchased(replacement),
                event(replacement, AccountEventKind.EvalPassed, '2026-08-01'),
            ],
            snapshots: [funded.snapshot],
        });
        const measured = rebuyLagDefault(
            replacementStats(PortfolioLedger.fromRows(USER_ID, rows)),
            entry.serial,
        );
        expect(measured.basis).toBe(RebuyLagBasis.Measured);
        const load = portfolioLoad(answered(rows));
        const [request] = overviewAccountRequestsOf(load, USER_ID, TODAY);
        expect(request?.spec.enginePolicy.rebuyLagBasis).toBe(
            RebuyLagBasis.Measured,
        );
        expect(request?.spec.enginePolicy.rebuyLagDays).toBe(measured.days);
        const documented = overviewEngineRequestsOf(load, USER_ID).find(
            (candidate) => candidate.kind === OverviewRequestKind.DocumentedRun,
        );
        expect(request?.spec.enginePolicy).toEqual(
            documented?.spec.enginePolicy,
        );
    });

    it('carries the personal max risk of the account on its from-state request, and no cap for an account that sets none (PT-68g, F-V16)', () => {
        const capped = mffFundedAccount('Capped', 1800);
        const plain = mffFundedAccount('Plain', 1800);
        const cappedRow: OverviewAccountRow = {
            ...capped.row,
            personalRules: { maxRiskPerTradeCents: usdCents(10_000) },
        };
        const [request] = singleAccountRequestsOf(cappedRow, capped.snapshot);
        const [plainRequest] = singleAccountRequestsOf(
            plain.row,
            plain.snapshot,
        );

        expect(request?.spec.enginePolicy.personalCaps?.maxRiskPerTrade).toBe(
            100,
        );
        expect(plainRequest?.spec.enginePolicy).not.toHaveProperty(
            'personalCaps',
        );
    });

    it('carries the same engine policy as the documented-run request of the same plan', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const load = portfolioLoad(
            answered(
                rowsOf({
                    accounts: [funded.row],
                    snapshots: [funded.snapshot],
                }),
            ),
        );
        const [request] = overviewAccountRequestsOf(load, USER_ID, TODAY);
        const documented = overviewEngineRequestsOf(load, USER_ID).find(
            (candidate) => candidate.kind === OverviewRequestKind.DocumentedRun,
        );
        expect(request?.spec).toEqual(documented?.spec);
    });

    it('plans nothing for an ended, archived, snapshotless or unreconstructable account', () => {
        const busted = mffFundedAccount('Lost', 1800);
        const archived = mffFundedAccount('Archived', 1800);
        const noSnapshot = mffFundedAccount('Balance not known', 1800);
        const noPeak = mffFundedAccount('No peak', 1800);
        const rows = {
            accounts: [
                { ...busted.row, status: AccountStatus.Busted },
                { ...archived.row, archivedAt: new Date('2026-09-01') },
                noSnapshot.row,
                noPeak.row,
            ],
            snapshots: [
                busted.snapshot,
                archived.snapshot,
                {
                    ...noPeak.snapshot,
                    highestEodBalanceCents: null,
                    highestIntradayBalanceCents: null,
                },
            ],
        };
        const load = portfolioLoad(answered(rowsOf(rows)));
        expect(overviewAccountRequestsOf(load, USER_ID, TODAY)).toEqual([]);
    });

    it('plans nothing for a ledger-only account or an account that is already live', () => {
        const live = mffFundedAccount('Live', 1800);
        const rows = {
            accounts: [{ ...live.row, stage: AccountStage.Live }],
            snapshots: [live.snapshot],
        };
        const load = portfolioLoad(answered(rowsOf(rows)));
        expect(overviewAccountRequestsOf(load, USER_ID, TODAY)).toEqual([]);
    });

    it('plans nothing while the accounts, the ledger or the rulebook has not loaded', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const base = {
            accounts: [funded.row],
            snapshots: [funded.snapshot],
        };
        const noEvents = portfolioLoad({
            ...answered(rowsOf(base)),
            [PortfolioSource.Events]: { data: undefined, error: null },
        });
        expect(overviewAccountRequestsOf(noEvents, USER_ID, TODAY)).toEqual([]);
        const noRulebook = portfolioLoad({
            ...answered(rowsOf(base)),
            [PortfolioSource.Rulebook]: { data: undefined, error: null },
        });
        expect(overviewAccountRequestsOf(noRulebook, USER_ID, TODAY)).toEqual(
            [],
        );
    });

    it('keys each request per account state: two accounts in different states are two requests, identical states are one', () => {
        const low = mffFundedAccount('Low', 1800);
        const high = mffFundedAccount('High', 1500);
        const twin = mffFundedAccount('Twin', 1800);
        const load = portfolioLoad(
            answered(
                rowsOf({
                    accounts: [low.row, high.row, twin.row],
                    snapshots: [low.snapshot, high.snapshot, twin.snapshot],
                }),
            ),
        );
        const requests = overviewAccountRequestsOf(load, USER_ID, TODAY);
        expect(requests).toHaveLength(2);
        expect(
            new Set(requests.map((request) => overviewRequestKey(request)))
                .size,
        ).toBe(2);
    });
});

describe('buildOverview next payout card (PT-37, F-87, F-88)', () => {
    it('is pending until the accounts and the ledger have loaded', () => {
        const load = portfolioLoad({
            ...answered(rowsOf({})),
            [PortfolioSource.Accounts]: { data: undefined, error: null },
        });
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            {
                ...inputs({}),
                load,
            },
        );
        expect(model.nextPayout).toEqual({
            kind: OverviewSectionStatus.Pending,
        });
    });

    it('lists each active modeled account with a pending view until the engine answers', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const { row } = readyFromStateView(
            { accounts: [funded.row], snapshots: [funded.snapshot] },
            undefined,
        );
        expect(row.label).toBe('Funded');
        expect(row.plan).toContain('Pro');
        expect(row.view).toEqual({ kind: AccountFromStateViewKind.Pending });
    });

    it('reads the from-state value as credit-free with the credit-inclusive figure separate, both with their standard errors, labelled from state with its trials', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const { row } = readyFromStateView(
            { accounts: [funded.row], snapshots: [funded.snapshot] },
            accountFromStateFigures(),
        );
        if (row.view.kind !== AccountFromStateViewKind.Ready) {
            throw new Error('expected a ready view');
        }
        const { model } = row.view;
        expect(model.value.creditFree).toBe('$1,800 ± $70');
        expect(model.value.creditInclusive).toBe('$1,950 ± $70');
        expect(model.trials).toBe('2,000 simulations');
        expect(model.startBasis).toContain('From the balance of');
        expect(model.startBasis).toContain(formatDisplayDate(TODAY));
        expect(model.startBasis.toLowerCase()).toContain('from the balance of');
        expect(model.creditBasis).toContain('Counts only what you receive.');
        expect(model.creditBasis).toContain(
            'also counts the payout that is still open at the end',
        );
    });

    it('shows the next payout projection with days, the chance of losing the account first and the breach at the first payout', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const { row } = readyFromStateView(
            { accounts: [funded.row], snapshots: [funded.snapshot] },
            accountFromStateFigures(),
        );
        if (row.view.kind !== AccountFromStateViewKind.Ready) {
            throw new Error('expected a ready view');
        }
        const { nextPayout } = row.view.model;
        expect(nextPayout?.calendarDays).toBe('14 days ± 0.5');
        expect(row.view.model.sortValues).toMatchObject({
            accountLostBeforePayout: 0.04,
            calendarDays: 14,
        });
        expect(nextPayout?.sessionDays).toBe('10 trading days ± 0.4');
        expect(nextPayout?.accountLostBeforePayout).toBe(
            `${formatPercent(0.04)} ± ${formatPercent(0.0044)}`,
        );
        expect(nextPayout?.breachAtFirstPayout).toBe(
            `${formatPercent(0.02)} ± ${formatPercent(0.003)}`,
        );
        expect(nextPayout?.resetFee).toBe('$12 ± $3');
        expect(nextPayout?.payingTrials).toBe(
            `1,800 of 2,000 simulations got a payout (${formatPercent(0.9)})`,
        );
    });

    it('says no trial reached a payout instead of showing zero days when none did', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const { row } = readyFromStateView(
            { accounts: [funded.row], snapshots: [funded.snapshot] },
            accountFromStateFigures({
                nextPayout: {
                    accountLostBeforeFirstPayoutProbability: 0.3,
                    accountLostBeforeFirstPayoutStandardError: 0.01,
                    alreadyEligible: false,
                    expectedCalendarDaysToFirstPayout: {
                        standardError: null,
                        value: 0,
                    },
                    expectedResetFeeBeforeFirstPayout: {
                        standardError: null,
                        value: 0,
                    },
                    expectedSessionDaysToFirstPayout: {
                        standardError: null,
                        value: 0,
                    },
                    firstPayoutCausedBreachProbability: null,
                    firstPayoutCausedBreachStandardError: null,
                    payingTrials: 0,
                    trials: 2000,
                },
            }),
        );
        if (row.view.kind !== AccountFromStateViewKind.Ready) {
            throw new Error('expected a ready view');
        }
        const { nextPayout } = row.view.model;
        expect(nextPayout?.calendarDays).toBe(
            ENGINE_TEXT.t('advisor.nextPayout.noTrialPaid'),
        );
        expect(nextPayout?.sessionDays).toBeNull();
        expect(nextPayout?.breachAtFirstPayout).toBeNull();
        expect(nextPayout?.calendarDays).not.toContain('0.0');
        expect(row.view.model.sortValues.calendarDays).toBeNull();
        expect(nextPayout?.payingTrials).toBeNull();
    });

    it('says the account is eligible now when the engine finds it already eligible', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const zero = { standardError: 0, value: 0 };
        const { row } = readyFromStateView(
            { accounts: [funded.row], snapshots: [funded.snapshot] },
            accountFromStateFigures({
                nextPayout: {
                    accountLostBeforeFirstPayoutProbability: 0,
                    accountLostBeforeFirstPayoutStandardError: 0,
                    alreadyEligible: true,
                    expectedCalendarDaysToFirstPayout: zero,
                    expectedResetFeeBeforeFirstPayout: zero,
                    expectedSessionDaysToFirstPayout: zero,
                    firstPayoutCausedBreachProbability: 0,
                    firstPayoutCausedBreachStandardError: 0,
                    payingTrials: 2000,
                    trials: 2000,
                },
            }),
        );
        if (row.view.kind !== AccountFromStateViewKind.Ready) {
            throw new Error('expected a ready view');
        }
        expect(row.view.model.nextPayout?.calendarDays).toBe(
            ENGINE_TEXT.t('advisor.nextPayout.eligibleNow'),
        );
        expect(row.view.model.sortValues.calendarDays).toBe(0);
        expect(row.view.model.nextPayout?.sessionDays).toBeNull();
        expect(row.view.model.nextPayout?.payingTrials).toBeNull();
    });

    it('reads eligible now from the projection, so a missing standard error never prints 0.0 calendar days (PT-68b, F-V18)', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const { row } = readyFromStateView(
            { accounts: [funded.row], snapshots: [funded.snapshot] },
            accountFromStateFigures({
                nextPayout: {
                    ...baseNextPayout(),
                    alreadyEligible: true,
                    expectedCalendarDaysToFirstPayout: {
                        standardError: null,
                        value: 0,
                    },
                    payingTrials: 2000,
                },
            }),
        );
        if (row.view.kind !== AccountFromStateViewKind.Ready) {
            throw new Error('expected a ready view');
        }
        expect(row.view.model.nextPayout?.calendarDays).toBe(
            ENGINE_TEXT.t('advisor.nextPayout.eligibleNow'),
        );
        expect(row.view.model.nextPayout?.sessionDays).toBeNull();
        expect(row.view.model.nextPayout?.payingTrials).toBeNull();
    });

    it('does not call an account eligible now only because every trial paid on day zero with no spread (PT-68b, F-V18)', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const zero = { standardError: 0, value: 0 };
        const { row } = readyFromStateView(
            { accounts: [funded.row], snapshots: [funded.snapshot] },
            accountFromStateFigures({
                nextPayout: {
                    ...baseNextPayout(),
                    alreadyEligible: false,
                    expectedCalendarDaysToFirstPayout: zero,
                    payingTrials: 2000,
                },
            }),
        );
        if (row.view.kind !== AccountFromStateViewKind.Ready) {
            throw new Error('expected a ready view');
        }
        expect(row.view.model.nextPayout?.calendarDays).not.toBe(
            ENGINE_TEXT.t('advisor.nextPayout.eligibleNow'),
        );
    });

    it('shows the milestone value with the cash received counted in it, the credit-free gain with its standard error, and the payout debited for a funded account', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const { row } = readyFromStateView(
            { accounts: [funded.row], snapshots: [funded.snapshot] },
            accountFromStateFigures(),
        );
        if (row.view.kind !== AccountFromStateViewKind.Ready) {
            throw new Error('expected a ready view');
        }
        const { milestone } = row.view.model;
        expect(milestone.kind).toBe(MilestoneKind.Funded);
        expect(milestone.value).toEqual({
            creditFree: '$2,500 ± $90',
            creditInclusive: '$2,650 ± $90',
            gain: `+$700 ± $${Math.round(Math.hypot(70, 90))}`,
            kind: MilestoneValueViewKind.Value,
        });
        expect(milestone.debited).toBe('$1,000');
        expect(milestone.received).toBe('$800');
        expect(milestone.label.toLowerCase()).toContain('payout');
        expect(milestone.label.toLowerCase()).toContain(
            'after the next payout',
        );
    });

    it('says the account cannot be valued after the next payout request, with the reason and no gain, while still showing the value now and the next payout', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const { row } = readyFromStateView(
            { accounts: [funded.row], snapshots: [funded.snapshot] },
            accountFromStateFigures({
                milestone: {
                    debited: 500,
                    kind: MilestoneKind.Funded,
                    received: 400,
                    unmetGates: [],
                    value: {
                        kind: ValueChainStepOutcomeKind.Unavailable,
                        reason: 'the funded account is already busted',
                    },
                },
            }),
        );
        if (row.view.kind !== AccountFromStateViewKind.Ready) {
            throw new Error('expected a ready view');
        }
        const { milestone, nextPayout, value } = row.view.model;
        expect(milestone.value).toEqual({
            kind: MilestoneValueViewKind.Unavailable,
            text: 'Not calculated after the next payout: the funded account is already busted',
        });
        expect(milestone.debited).toBe('$500');
        expect(value.creditFree).toBe('$1,800 ± $70');
        expect(nextPayout).not.toBeNull();
    });

    it('names the unmet eval gates at the milestone and has no next payout for an eval account', () => {
        const evalAccount = activeEvalFixture();
        const { row } = readyFromStateView(
            { accounts: [evalAccount.row], snapshots: [evalAccount.snapshot] },
            accountFromStateFigures({
                milestone: {
                    debited: null,
                    kind: MilestoneKind.Eval,
                    received: null,
                    unmetGates: [EvalMilestoneGap.ConsistencyNotMet],
                    value: {
                        kind: ValueChainStepOutcomeKind.Value,
                        value: {
                            creditFree: { standardError: 0, value: 700 },
                            creditInclusive: { standardError: 0, value: 700 },
                            kind: ValueResultKind.Value,
                            seed: 42,
                            trials: 2000,
                        },
                    },
                },
                nextPayout: null,
                stage: SizingStage.Eval,
            }),
        );
        if (row.view.kind !== AccountFromStateViewKind.Ready) {
            throw new Error('expected a ready view');
        }
        const { milestone } = row.view.model;
        expect(row.view.model.nextPayout).toBeNull();
        expect(milestone.debited).toBeNull();
        expect(milestone.received).toBeNull();
        expect(milestone.gates).toHaveLength(1);
        expect(milestone.gates[0]?.toLowerCase()).toContain('consistency');
        if (milestone.value.kind !== MilestoneValueViewKind.Value) {
            throw new Error('expected a milestone value');
        }
        expect(milestone.value.gain.startsWith('-')).toBe(true);
    });

    it('turns a refused sizing into a typed refused row with the engine text, and an engine failure into a failed one', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const rows = { accounts: [funded.row], snapshots: [funded.snapshot] };
        const refused = readyFromStateView(rows, 'the stop is too wide');
        expect(refused.row.view).toEqual({
            kind: AccountFromStateViewKind.Refused,
            reason: 'the stop is too wide',
        });
        const failed = readyFromStateView(rows, undefined, 'workers are down');
        expect(failed.row.view).toEqual({
            kind: AccountFromStateViewKind.Failed,
            reason: 'workers are down',
        });
    });

    it('never merges the from-state figures into the fresh-start projection: the projection model is the same with or without them, and says where the from-state figures are', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const rows = { accounts: [funded.row], snapshots: [funded.snapshot] };
        const without = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        ).projection;
        const withFromState = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            fromStateInputs(rows, accountFromStateFigures()),
        ).projection;
        expect(withFromState).toEqual(without);
        const model = readyProjection(withFromState);
        expect(
            model.disclosures.some((text) =>
                text.toLowerCase().includes('under “next payout”'),
            ),
        ).toBe(true);
    });

    it('keys the from-state request apart from every fresh-start request of the plan', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const load = portfolioLoad(
            answered(
                rowsOf({
                    accounts: [funded.row],
                    snapshots: [funded.snapshot],
                }),
            ),
        );
        const fresh = [
            ...overviewEngineRequestsOf(load, USER_ID),
            ...overviewProjectionRequestsOf(load, USER_ID),
        ].map((request) => overviewRequestKey(request));
        const [request] = overviewAccountRequestsOf(load, USER_ID, TODAY);
        expect(request).toBeDefined();
        if (request === undefined) return;
        expect(fresh).not.toContain(overviewRequestKey(request));
    });
});

function builtWithEngine(engine: OverviewEngine) {
    return buildOverview(
        OVERVIEW_TEXT,
        ACCOUNTS_TEXT,
        ENGINE_TEXT,
        TOOL_PAGES_TEXT,
        {
            ...inputs(multiSlotRows()),
            engine,
        },
    );
}

describe('a failed request group stays in its own cards (PT-37b)', () => {
    const NO_FAILURES: Readonly<Record<OverviewRequestGroup, null | string>> = {
        [OverviewRequestGroup.Accounts]: null,
        [OverviewRequestGroup.Policy]: null,
        [OverviewRequestGroup.Projection]: null,
        [OverviewRequestGroup.Values]: null,
    };

    function groupEngine(
        groupFailures: Partial<Record<OverviewRequestGroup, string>>,
    ): OverviewEngine {
        const failures = { ...NO_FAILURES, ...groupFailures };
        return {
            failure:
                failures[OverviewRequestGroup.Accounts] ??
                failures[OverviewRequestGroup.Policy] ??
                failures[OverviewRequestGroup.Projection] ??
                failures[OverviewRequestGroup.Values],
            groupFailures: failures,
            outcomes: new Map(),
        };
    }

    it('keeps the engine and projection cards pending while only the values group failed', () => {
        const built = builtWithEngine(
            groupEngine({
                [OverviewRequestGroup.Values]: 'values worker crashed',
            }),
        );
        const cards = readyCards(built.ledger);
        expect(cards.expectedNet.status).toBe(ExpectedNetStatus.Pending);
        expect(cards.expectedNet.rows[0]?.documented.creditFree).toBe(
            PENDING_FIGURE,
        );
        expect(cards.cost.disclosures.join(' ')).toContain(
            'The expected cost is being calculated.',
        );
        expect(cards.cost.disclosures.join(' ')).not.toContain(
            'values worker crashed',
        );
        expect(cards.outcomes.disclosures.join(' ')).toContain(
            'being calculated',
        );
        const projection = readyProjection(built.projection);
        expect(projection.status).toBe(ExpectedNetStatus.Pending);
        expect(projection.rows[0]?.finalNet.p50).toBe(PENDING_FIGURE);
    });

    it('names the group that failed in each card, never another group failure', () => {
        const built = builtWithEngine(
            groupEngine({
                [OverviewRequestGroup.Accounts]: 'accounts worker crashed',
                [OverviewRequestGroup.Policy]: 'policy worker crashed',
                [OverviewRequestGroup.Projection]: 'projection worker crashed',
            }),
        );
        const cards = readyCards(built.ledger);
        expect(cards.expectedNet.status).toBe(ExpectedNetStatus.Failed);
        expect(cards.expectedNet.statusNote).toContain('policy worker crashed');
        expect(cards.expectedNet.statusNote).not.toContain(
            'accounts worker crashed',
        );
        expect(cards.cost.disclosures.join(' ')).toContain(
            'policy worker crashed',
        );
        expect(cards.outcomes.disclosures.join(' ')).toContain(
            'policy worker crashed',
        );
        const projection = readyProjection(built.projection);
        expect(projection.status).toBe(ExpectedNetStatus.Failed);
        expect(projection.statusNote).toContain('projection worker crashed');
        expect(projection.statusNote).not.toContain('policy worker crashed');
    });

    it('treats an engine without group failures as one failure for every group', () => {
        const built = builtWithEngine({
            ...uniformSlotEngine('The background worker failed.'),
            outcomes: new Map(),
        });
        expect(readyCards(built.ledger).expectedNet.status).toBe(
            ExpectedNetStatus.Failed,
        );
        expect(readyProjection(built.projection).status).toBe(
            ExpectedNetStatus.Failed,
        );
    });
});

function decisionsCaveatOf(
    threshold: null | number,
    decisions: PortfolioQueries[PortfolioSource.Decisions],
) {
    const model = buildOverview(
        OVERVIEW_TEXT,
        ACCOUNTS_TEXT,
        ENGINE_TEXT,
        TOOL_PAGES_TEXT,
        inputs(
            {
                ...pinnedRows(),
                rulebook: rulebookWithRungThreshold(threshold),
            },
            { [PortfolioSource.Decisions]: decisions },
        ),
    );
    return model.alerts.kind === OverviewSectionStatus.Ready
        ? model.alerts.accountStatesCaveat
        : 'not ready';
}

function evalWithTwoSnapshots(
    label: string,
    drop: number,
    previousAsOf = '2026-09-25',
) {
    const owner = account(EVAL_PLAN, { label, purchasedOn: '2026-09-01' });
    const start = EVAL_PLAN.plan.accountSize;
    const snapshotAt = (asOf: string, balance: number, tradingDays: number) => {
        const peak = Math.max(balance, start + 600) * CENTS_PER_DOLLAR;
        const highest = usdCents(Math.round(peak));
        return snapshotRow(owner, {
            asOf,
            balanceCents: usdCents(Math.round(balance * CENTS_PER_DOLLAR)),
            createdAt: new Date(`${asOf}T00:00:00Z`),
            dashboardFloorCents: null,
            highestEodBalanceCents: highest,
            highestIntradayBalanceCents: highest,
            id: `snapshot-${asOf}-${owner.id}`,
            tradingDays,
        });
    };
    return {
        owner,
        row: overviewAccount(owner),
        snapshots: [
            snapshotAt(previousAsOf, start + 600, 3),
            snapshotAt(TODAY, start + 600 - drop, 4),
        ],
    };
}

function fundedMffRows() {
    const funded = mffFundedAccount('Funded', 1800);
    const rows = rowsOf({
        accounts: [funded.row],
        snapshots: [funded.snapshot],
    });
    return { funded, rows, serial: mffProEntry().serial };
}

const TRIGGER_SOURCE = {
    fetchedOn: '2026-09-01',
    quote: 'a synthetic test quote',
    sourceKind: PolicySourceKind.LiveFetch,
    url: 'https://example.test/policy',
    verification: PolicyVerification.Confirmed,
} as const;

function hazardAssumptionFor(plan: Plan): LiveTransferHazardAssumption {
    const assumption = liveTransferAssumptionOf(
        {
            instrument: undefined,
            liveTransferHazard: 0.3 as Fraction0to1,
            plan,
            stopPoints: undefined,
        },
        0.41,
    );
    if (assumption === undefined) throw new Error('expected an assumption');
    return assumption;
}

function kpiOf(model: ReturnType<typeof buildOverview>, kind: OverviewKpiKind) {
    const found = readyCards(model.ledger).kpis.find(
        (kpi) => kpi.kind === kind,
    );
    if (found === undefined) throw new Error(`no ${kind} KPI`);
    return found;
}

function pinnedModelWith(overrides: Partial<PortfolioQueries>) {
    return buildOverview(
        OVERVIEW_TEXT,
        ACCOUNTS_TEXT,
        ENGINE_TEXT,
        TOOL_PAGES_TEXT,
        inputs(pinnedRows(), overrides),
    );
}

function planValuesFigures(
    overrides: Partial<PlanValuesFigures> = {},
): PlanValuesFigures {
    return {
        freshFundedValue: valueFigure(10_000, 200),
        retryFee: 150,
        trials: 2000,
        valueFreshEval: valueFigure(800, 50),
        ...overrides,
    };
}

function readyConcentration(model: ReturnType<typeof buildOverview>) {
    if (model.concentration.kind !== OverviewSectionStatus.Ready) {
        throw new Error(`concentration not ready: ${model.concentration.kind}`);
    }
    return model.concentration.model;
}

function readyEvSources(model: ReturnType<typeof buildOverview>) {
    if (model.evSources.kind !== OverviewSectionStatus.Ready) {
        throw new Error(`ev sources not ready: ${model.evSources.kind}`);
    }
    return model.evSources.model;
}

function readySetup(model: ReturnType<typeof buildOverview>) {
    if (model.setup.kind !== OverviewSectionStatus.Ready) {
        throw new Error(`setup not ready: ${model.setup.kind}`);
    }
    return model.setup.model;
}

function rulebookWithRungThreshold(cents: null | number) {
    return {
        ...DEFAULT_RULEBOOK,
        alerts: {
            ...DEFAULT_RULEBOOK.alerts,
            payoutReadyRiskAboveRungCents:
                cents === null ? null : usdCents(cents),
        },
    };
}

function valueEngineFor(
    rows: Partial<PortfolioRows>,
    answers: {
        readonly documented?: Readonly<Record<string, DocumentedRunFigures>>;
        readonly funded?: AccountFromStateFigures;
        readonly values?: Readonly<Record<string, PlanValuesFigures>>;
    },
): OverviewEngine {
    const load = portfolioLoad(answered(rowsOf(rows)));
    const outcomes = new Map<string, OverviewOutcome>();
    for (const request of overviewEngineRequestsOf(load, USER_ID)) {
        const figures = answers.documented?.[request.planSerial];
        if (
            figures === undefined ||
            request.kind !== OverviewRequestKind.DocumentedRun
        ) {
            continue;
        }
        const key = overviewRequestKey(request);
        outcomes.set(key, {
            key,
            kind: OverviewOutcomeKind.Succeeded,
            result: { figures, kind: OverviewRequestKind.DocumentedRun },
        });
    }
    for (const request of overviewValueRequestsOf(load, USER_ID, TODAY)) {
        const figures = answers.values?.[request.planSerial];
        if (figures === undefined) continue;
        const key = overviewRequestKey(request);
        outcomes.set(key, {
            key,
            kind: OverviewOutcomeKind.Succeeded,
            result: { figures, kind: OverviewRequestKind.PlanValues },
        });
    }
    for (const request of overviewAccountRequestsOf(load, USER_ID, TODAY)) {
        if (answers.funded === undefined) continue;
        const key = overviewRequestKey(request);
        outcomes.set(key, {
            key,
            kind: OverviewOutcomeKind.Succeeded,
            result: {
                figures: answers.funded,
                kind: OverviewRequestKind.AccountFromState,
            },
        });
    }
    return { ...uniformSlotEngine(null), outcomes };
}

describe('overviewValueRequestsOf (PT-69, F-V28)', () => {
    it('plans one fresh plan values request per held plan', () => {
        const load = portfolioLoad(answered(multiSlotRows()));
        const requests = overviewValueRequestsOf(load, USER_ID, TODAY);
        expect(requests).toHaveLength(1);
        expect(requests[0]?.kind).toBe(OverviewRequestKind.PlanValues);
        expect(requests[0]?.planSerial).toBe(EVAL_PLAN.serial);
    });

    it('plans nothing while the ledger is loading or the rulebook is unreadable', () => {
        const pending = portfolioLoad(
            queries({
                [PortfolioSource.Events]: { data: undefined, error: null },
            }),
        );
        expect(overviewValueRequestsOf(pending, USER_ID, TODAY)).toEqual([]);
        const unreadable = portfolioLoad(
            queries({ [PortfolioSource.Rulebook]: unreadableRulebook() }),
        );
        expect(overviewValueRequestsOf(unreadable, USER_ID, TODAY)).toEqual([]);
    });
});

describe('buildOverview setup checklist (PT-69, F-V28)', () => {
    it('is pending while the ledger rows load and failed when one cannot load', () => {
        const pending = pinnedModelWith({
            [PortfolioSource.Events]: { data: undefined, error: null },
        });
        expect(pending.setup).toEqual({ kind: OverviewSectionStatus.Pending });
        const failed = pinnedModelWith({
            [PortfolioSource.Events]: {
                data: undefined,
                error: new Error('down'),
            },
        });
        expect(failed.setup.kind).toBe(OverviewSectionStatus.Failed);
    });

    it('says what is missing for a held account with no budget and no snapshot, and links each fix', () => {
        const rows = pinnedRows();
        const alpha = rows.accounts[0];
        if (alpha === undefined) throw new Error('expected an-account');
        const setup = readySetup(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
        );
        expect(setup.isComplete).toBe(false);
        expect(setup.totalSteps).toBe(5);
        expect(setup.steps.map((step) => [step.key, step.status])).toEqual([
            [SetupStep.BudgetSet, SetupRowStatus.Missing],
            [SetupStep.FirmRulesVerified, SetupRowStatus.Done],
            [SetupStep.StagesCaptured, SetupRowStatus.Missing],
            [SetupStep.ExpectedValueComputed, SetupRowStatus.NotChecked],
            [SetupStep.CostsEntered, SetupRowStatus.Done],
        ]);
        const byKey = new Map(setup.steps.map((step) => [step.key, step]));
        expect(byKey.get(SetupStep.BudgetSet)?.href).toBe(
            routes.propCalculator.accounts.ledger,
        );
        expect(byKey.get(SetupStep.FirmRulesVerified)?.href).toBe(
            routes.propCalculator.rules,
        );
        expect(byKey.get(SetupStep.FirmRulesVerified)?.detail).toContain(
            formatDisplayDate(firmDataProvenance(EVAL_PLAN.firm.id).verifiedOn),
        );
        expect(byKey.get(SetupStep.StagesCaptured)?.items).toEqual([]);
        expect(byKey.get(SetupStep.StagesCaptured)?.accounts).toEqual([
            expect.objectContaining({
                href: `${routes.propCalculator.accounts.detail(alpha.id)}?tab=balances`,
                key: alpha.id,
                label: 'Alpha',
                note: 'No balance yet',
            }),
        ]);
        expect(byKey.get(SetupStep.ExpectedValueComputed)?.href).toBe(
            `${routes.propCalculator.accounts.index}?tab=money#prop-overview-expected-net`,
        );
    });

    it('is complete once a deposit, a fresh snapshot, an expected value and the purchase fees are all in', () => {
        const rows = pinnedRows();
        const alpha = rows.accounts[0];
        if (alpha === undefined) throw new Error('expected an-account');
        const complete = {
            ...rows,
            snapshots: [snapshotRow(alpha, { asOf: TODAY })],
            transfers: [
                transfer(BankrollTransferKind.Deposit, 500_000, '2026-06-01'),
            ],
        };
        const engine = engineFor(complete, {
            [EVAL_PLAN.serial]: { documented: documentedFigures() },
        });
        const setup = readySetup(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                {
                    ...inputs(complete),
                    engine,
                },
            ),
        );
        expect(setup.steps.map((step) => step.status)).toEqual([
            SetupRowStatus.Done,
            SetupRowStatus.Done,
            SetupRowStatus.Done,
            SetupRowStatus.Done,
            SetupRowStatus.Done,
        ]);
        expect(setup.isComplete).toBe(true);
        expect(setup.doneCount).toBe(5);
    });

    it('marks a plan the engine refused as missing its expected value', () => {
        const rows = pinnedRows();
        const engine = engineFor(rows, {
            [EVAL_PLAN.serial]: { documented: 'the engine refused this plan' },
        });
        const setup = readySetup(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                {
                    ...inputs(rows),
                    engine,
                },
            ),
        );
        const step = setup.steps.find(
            (candidate) => candidate.key === SetupStep.ExpectedValueComputed,
        );
        expect(step?.status).toBe(SetupRowStatus.Missing);
        expect(step?.items.map((item) => item.label)).toEqual([
            planName(EVAL_PLAN),
        ]);
    });

    it('shows the expected value step as failed with the engine reason, not waiting, when the engine fails, and keeps the count at the steps done', () => {
        const failure = 'Web workers are not available in this browser.';
        const failedInputs = engineInputs(pinnedRows(), {}, failure);
        const setup = readySetup(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                failedInputs,
            ),
        );
        const step = setup.steps.find(
            (candidate) => candidate.key === SetupStep.ExpectedValueComputed,
        );
        expect(step?.statusLabel).toBe('Failed');
        expect(step?.detail).toBe(`This could not be calculated: ${failure}`);
        expect(setup.isCounting).toBe(false);
        expect(setup.doneCount).toBe(2);
        expect(setup.totalSteps).toBe(5);
    });

    it('keeps the expected value step waiting, not failed, while the engine has not answered', () => {
        const pendingInputs = inputs(pinnedRows());
        const setup = readySetup(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pendingInputs,
            ),
        );
        const step = setup.steps.find(
            (candidate) => candidate.key === SetupStep.ExpectedValueComputed,
        );
        expect(step?.statusLabel).toBe('Being calculated');
        expect(setup.isCounting).toBe(true);
    });

    it('asks a new user to add an account first instead of showing the account steps as done', () => {
        const setup = readySetup(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs({}),
            ),
        );
        expect(
            setup.steps
                .filter((step) => step.key !== SetupStep.BudgetSet)
                .every(
                    (step) =>
                        step.status === SetupRowStatus.NotApplicable &&
                        step.statusLabel === 'Add an account first.',
                ),
        ).toBe(true);
        expect(setup.isComplete).toBe(false);
    });
});

describe('setupChecklistCardOf (PT-69, F-V28)', () => {
    it('labels every status and carries the done count', () => {
        const rows = pinnedRows();
        const card = readySetup(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
        );
        const labels = new Map(
            card.steps.map((step) => [step.status, step.statusLabel]),
        );
        expect(labels.get(SetupRowStatus.Done)).toBe('Done');
        expect(labels.get(SetupRowStatus.Missing)).toBe('Missing');
        expect(labels.get(SetupRowStatus.NotChecked)).toBe('Being calculated');
        expect(card.doneCount).toBe(2);
    });

    it('counts the hub setup against the steps it can check and is complete when only the engine step is unchecked', () => {
        const rows = pinnedRows();
        const alpha = rows.accounts[0];
        if (alpha === undefined) throw new Error('expected an-account');
        const hubInputs = {
            accounts: rows.accounts,
            copyGroups: rows.copyGroups,
            decisions: rows.decisions,
            events: rows.events,
            fees: rows.fees,
            firmStatements: [],
            payouts: rows.payouts,
            rounds: [],
            rulebook: DEFAULT_RULEBOOK,
            snapshots: [snapshotRow(alpha, { asOf: TODAY })],
            today: TODAY,
            transfers: [
                transfer(BankrollTransferKind.Deposit, 500_000, '2026-06-01'),
            ],
            userId: USER_ID,
        };
        const complete = hubPortfolioOf(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            hubInputs,
        ).setup;
        expect(complete?.steps.map((step) => step.status)).toEqual([
            SetupRowStatus.Done,
            SetupRowStatus.Done,
            SetupRowStatus.Done,
            SetupRowStatus.Done,
        ]);
        expect(complete?.isComplete).toBe(true);
        expect(complete?.doneCount).toBe(4);
        expect(complete?.totalSteps).toBe(4);
        const incomplete = hubPortfolioOf(OVERVIEW_TEXT, ACCOUNTS_TEXT, {
            ...hubInputs,
            transfers: [],
        }).setup;
        expect(incomplete?.isComplete).toBe(false);
        expect(incomplete?.doneCount).toBe(3);
        expect(incomplete?.totalSteps).toBe(4);
    });

    it('is the same card the hub teaser builds from a checklist of its own', () => {
        const ledger = PortfolioLedger.fromRows(USER_ID, {
            accounts: [],
            events: [],
            fees: [],
            payouts: [],
            transfers: [],
        });
        const card = setupChecklistCardOf(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            setupChecklistOf({
                expectedValuePlanSerials: null,
                ledger,
                rulebook: DEFAULT_RULEBOOK,
                staleSnapshotNotes: new Map(),
            }),
            { expectedValueFailure: null, isCounting: false },
        );
        expect(card.steps).toHaveLength(5);
        expect(card.steps[0]?.key).toBe(SetupStep.BudgetSet);
        expect(card.isComplete).toBe(false);
    });
});

describe('buildOverview where EV comes from (PT-69, F-V28)', () => {
    it('is pending until the engine answers and shows nothing computed', () => {
        const { rows } = fundedMffRows();
        const card = readyEvSources(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
        );
        expect(card.plans).toHaveLength(1);
        expect(card.plans[0]?.modeledConversionEv).toBe(PENDING_FIGURE);
        expect(card.plans[0]?.freshFundedValue).toBe(PENDING_FIGURE);
    });

    it('splits conversion EV per attempt from value held in funded progress, on the credit-free basis with the one attempt cost', () => {
        const { rows, serial } = fundedMffRows();
        const engine = valueEngineFor(rows, {
            documented: { [serial]: documentedFigures() },
            funded: accountFromStateFigures({
                valueNow: valueFigure(12_500, 70),
            }),
            values: { [serial]: planValuesFigures() },
        });
        const card = readyEvSources(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                {
                    ...inputs(rows),
                    engine,
                },
            ),
        );
        const [plan] = card.plans;
        expect(plan?.plan).toBe(planName(mffProEntry()));
        expect(plan?.attemptCost).toBe('$120 ± $1');
        expect(plan?.passRate).toBe('30% ± 2%');
        expect(plan?.freshFundedValue).toBe('$10,000 ± $200');
        expect(plan?.modeledConversionEv).toBe(
            formatCurrency(0.3 * 10_000 - 120),
        );
        const [account] = card.accounts;
        expect(account?.account).toBe('Funded');
        expect(account?.valueNow).toBe('$12,500 ± $70');
        expect(account?.freshFundedValue).toBe('$10,000 ± $200');
        expect(account?.heldInFundedProgress).toBe(formatCurrency(2500));
        expect(card.heldLabel).toBe('what you lose if the account is lost');
        expect(plan?.sortValues).toEqual({
            attemptCost: 120,
            freshFundedValue: 10_000,
            modeledConversionEv: expect.closeTo(2880) as unknown,
            passRate: 0.3,
            realizedConversionEv: null,
        });
        expect(account?.sortValues).toEqual({
            freshFundedValue: 10_000,
            heldInFundedProgress: 2500,
            valueNow: 12_500,
        });
        expect(card.disclosures.join(' ')).toContain(
            'A minus means that a new funded account is worth more than yours is now.',
        );
        expect(card.disclosures.join(' ')).toContain(
            'The chance to pass the eval times the value of a new funded account, minus the cost. This counts the accounts you buy after a loss; “Expected per attempt” on Costs does not.',
        );
    });

    it('compares an account that has own limits with a new account under the same limits, and shares one value between accounts without', () => {
        const capped = mffFundedAccount('Capped', 1800);
        const plain = mffFundedAccount('Plain', 1800);
        const second = mffFundedAccount('Second', 1800);
        const rows = rowsOf({
            accounts: [
                {
                    ...capped.row,
                    personalRules: { maxRiskPerTradeCents: usdCents(10_000) },
                },
                plain.row,
                second.row,
            ],
            snapshots: [capped.snapshot, plain.snapshot, second.snapshot],
        });
        const requests = overviewValueRequestsOf(
            portfolioLoad(answered(rows)),
            USER_ID,
            TODAY,
        );
        expect(
            requests.map(
                ({ spec }) => spec.enginePolicy.personalCaps?.maxRiskPerTrade,
            ),
        ).toEqual([undefined, 100]);

        const { serial } = mffProEntry();
        const engine = valueEngineFor(rows, {
            funded: accountFromStateFigures({
                valueNow: valueFigure(12_500, 70),
            }),
            values: { [serial]: planValuesFigures() },
        });
        const outcomes = new Map(engine.outcomes);
        for (const request of requests) {
            if (request.spec.enginePolicy.personalCaps === undefined) continue;
            const key = overviewRequestKey(request);
            outcomes.set(key, {
                key,
                kind: OverviewOutcomeKind.Succeeded,
                result: {
                    figures: planValuesFigures({
                        freshFundedValue: valueFigure(12_000, 200),
                    }),
                    kind: OverviewRequestKind.PlanValues,
                },
            });
        }
        const card = readyEvSources(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                { ...inputs(rows), engine: { ...engine, outcomes } },
            ),
        );
        expect(
            new Map(
                card.accounts.map((row) => [
                    row.account,
                    row.sortValues.heldInFundedProgress,
                ]),
            ),
        ).toEqual(
            new Map([
                ['Capped', 500],
                ['Plain', 2500],
                ['Second', 2500],
            ]),
        );
    });

    it('names the live-transfer hazard of every value the card prices with it, and nothing for a firm without one', () => {
        const { rows, serial } = fundedMffRows();
        const assumption = hazardAssumptionFor(mffProEntry().plan);
        const engineOf = (
            liveTransfer: LiveTransferHazardAssumption | undefined,
        ) =>
            valueEngineFor(rows, {
                documented: { [serial]: documentedFigures() },
                funded: accountFromStateFigures({
                    valueNow: valueFigureWith(12_500, 70, liveTransfer),
                }),
                values: {
                    [serial]: planValuesFigures({
                        freshFundedValue: valueFigureWith(
                            10_000,
                            200,
                            liveTransfer,
                        ),
                        valueFreshEval: valueFigureWith(800, 50, liveTransfer),
                    }),
                },
            });
        const cardOf = (
            liveTransfer: LiveTransferHazardAssumption | undefined,
        ) =>
            readyEvSources(
                buildOverview(
                    OVERVIEW_TEXT,
                    ACCOUNTS_TEXT,
                    ENGINE_TEXT,
                    TOOL_PAGES_TEXT,
                    {
                        ...inputs(rows),
                        engine: engineOf(liveTransfer),
                    },
                ),
            );
        const plan = planName(mffProEntry());
        const text = assumptionText(ENGINE_TEXT, assumption);

        expect(cardOf(assumption).liveTransferNotes).toEqual([
            `${plan}, value of a new funded account. ${text}`,
            `${plan}, value of a new eval. ${text}`,
            `Funded, value now. ${text}`,
        ]);
        expect(cardOf(undefined).liveTransferNotes).toEqual([]);
    });

    it('names the confirmed cumulative trigger of every value the card prices with it, and nothing without one', () => {
        const { rows, serial } = fundedMffRows();
        const assumption = cumulativePayoutTriggerAssumption(
            { amount: dollars(100_000), source: TRIGGER_SOURCE },
            {
                instrument: undefined,
                plan: mffProEntry().plan,
                stopPoints: undefined,
            },
        );
        const withTrigger = (
            amount: number,
            standardError: number,
            cumulativePayoutTrigger:
                CumulativePayoutTriggerAssumption | undefined,
        ) => ({
            ...valueFigure(amount, standardError),
            ...(cumulativePayoutTrigger !== undefined && {
                cumulativePayoutTrigger,
            }),
        });
        const engineOf = (
            cumulativePayoutTrigger:
                CumulativePayoutTriggerAssumption | undefined,
        ) =>
            valueEngineFor(rows, {
                documented: { [serial]: documentedFigures() },
                funded: accountFromStateFigures({
                    valueNow: withTrigger(12_500, 70, cumulativePayoutTrigger),
                }),
                values: {
                    [serial]: planValuesFigures({
                        freshFundedValue: withTrigger(
                            10_000,
                            200,
                            cumulativePayoutTrigger,
                        ),
                        valueFreshEval: withTrigger(
                            800,
                            50,
                            cumulativePayoutTrigger,
                        ),
                    }),
                },
            });
        const cardOf = (
            cumulativePayoutTrigger:
                CumulativePayoutTriggerAssumption | undefined,
        ) => {
            const engine = engineOf(cumulativePayoutTrigger);
            return readyEvSources(
                buildOverview(
                    OVERVIEW_TEXT,
                    ACCOUNTS_TEXT,
                    ENGINE_TEXT,
                    TOOL_PAGES_TEXT,
                    {
                        ...inputs(rows),
                        engine,
                    },
                ),
            );
        };
        const plan = planName(mffProEntry());
        const text = assumptionText(ENGINE_TEXT, assumption);

        expect(cardOf(assumption).liveTransferNotes).toEqual([
            `${plan}, value of a new funded account. ${text}`,
            `${plan}, value of a new eval. ${text}`,
            `Funded, value now. ${text}`,
        ]);
        expect(cardOf(undefined).liveTransferNotes).toEqual([]);
    });

    it('lists no funded account row while the account values are pending', () => {
        const { rows, serial } = fundedMffRows();
        const engine = valueEngineFor(rows, {
            documented: { [serial]: documentedFigures() },
            values: { [serial]: planValuesFigures() },
        });
        const card = readyEvSources(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                {
                    ...inputs(rows),
                    engine,
                },
            ),
        );
        expect(card.accounts[0]?.valueNow).toBe(PENDING_FIGURE);
        expect(card.accounts[0]?.heldInFundedProgress).toBe(PENDING_FIGURE);
    });

    it('shows realized conversion EV from the ledger beside the modeled one', () => {
        const rows = realizedCohortRows(EVAL_PLAN, {
            busted: 2,
            paidDollars: 900,
            passed: 1,
        });
        const card = readyEvSources(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
        );
        expect(card.plans[0]?.realizedConversionEv).not.toBe(NOT_APPLICABLE);
    });

    it('fails when the ledger cannot load, and is pending while it loads', () => {
        const pending = pinnedModelWith({
            [PortfolioSource.Fees]: { data: undefined, error: null },
        });
        expect(pending.evSources).toEqual({
            kind: OverviewSectionStatus.Pending,
        });
        const failed = pinnedModelWith({
            [PortfolioSource.Fees]: {
                data: undefined,
                error: new Error('down'),
            },
        });
        expect(failed.evSources.kind).toBe(OverviewSectionStatus.Failed);
    });
});

describe('buildOverview profit concentration (PT-69, F-V26)', () => {
    it('counts funded accounts in profit and their withdrawable per firm, with the firm share', () => {
        const first = mffFundedAccount('First', 1800);
        const second = mffFundedAccount('Second', 1500);
        const rows = rowsOf({
            accounts: [first.row, second.row],
            snapshots: [first.snapshot, second.snapshot],
        });
        const card = readyConcentration(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
        );
        expect(card.rows).toHaveLength(1);
        const [row] = card.rows;
        expect(row?.firm).toBe(mffProEntry().firm.displayName);
        expect(row?.fundedAccounts).toBe('2');
        expect(row?.inProfit).toBe('2');
        expect(row?.sortValues).toMatchObject({
            inProfit: 2,
            recentPayouts: 0,
            sinceMovedLive: 0,
            withdrawableShare: 1,
        });
        expect(row?.withdrawable).toBe(
            formatUsdCents(usdCents(row?.sortValues.withdrawable ?? 0)),
        );
        expect(card.disclosures.join(' ')).toContain(
            'A firm can move you to live when you have much profit there. This shows where your money is.',
        );
        expect(card.thresholdNote).toContain('rulebook');
    });

    it('labels the figure as the room above the retained cushion, names the cushion and says what it ignores', () => {
        const first = mffFundedAccount('First', 1800);
        const rows = rowsOf({
            accounts: [first.row],
            snapshots: [first.snapshot],
        });
        const card = readyConcentration(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
        );
        const text = card.disclosures.join(' ');
        expect(text).toContain(
            'What you can take out above the cushion you keep',
        );
        expect(text).toContain(
            formatCurrency(DEFAULT_RULEBOOK.payout.retainedCushionCents / 100),
        );
        expect(text).toContain(
            'What you can take out above the cushion you keep',
        );
        expect(text).toContain(
            'What you can take out above the cushion you keep',
        );
        expect(text).not.toContain('take now');
    });

    it('lists the firms whose figures rest on an old balance, and the accounts without a balance apart', () => {
        const fresh = mffFundedAccount('Fresh', 1800);
        const stale = mffFundedAccount('Out of date', 1500, '2026-08-01');
        const noSnapshot = mffFundedAccount('Unread', 1500);
        const passed = mffFundedAccount('Passed', 1500, '2026-09-01');
        const rows = rowsOf({
            accounts: [
                fresh.row,
                stale.row,
                noSnapshot.row,
                { ...passed.row, fundedOn: TODAY },
            ],
            snapshots: [fresh.snapshot, stale.snapshot, passed.snapshot],
        });
        const card = readyConcentration(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
        );
        expect(card.caveats).toHaveLength(3);
        expect(card.caveats[0]).toContain(mffProEntry().firm.displayName);
        expect(card.caveats[0]).toContain('1 account has an old balance');
        expect(card.caveats[1]).toContain('1 account has no balance yet');
        expect(card.caveats[2]).toContain(
            '1 account needs a new balance and is not counted.',
        );
    });

    it('asks for a balance on the boards when the only account passed after its last balance', () => {
        const passed = mffFundedAccount('Passed', 1500, '2026-09-01');
        const { boards } = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(
                rowsOf({
                    accounts: [{ ...passed.row, fundedOn: TODAY }],
                    snapshots: [passed.snapshot],
                }),
            ),
        );
        if (boards.kind !== OverviewSectionStatus.Ready) {
            throw new Error(`boards not ready: ${boards.kind}`);
        }
        expect(boards.cushion.unavailable).toHaveLength(1);
        expect(isAwaitingOnlySnapshots(boards.cushion.unavailable)).toBe(true);
    });

    it('has no caveat when every account is fresh and readable', () => {
        const first = mffFundedAccount('First', 1800);
        const rows = rowsOf({
            accounts: [first.row],
            snapshots: [first.snapshot],
        });
        const card = readyConcentration(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
        );
        expect(card.caveats).toEqual([]);
    });

    it('says the limits are on once the rulebook sets one', () => {
        const first = mffFundedAccount('First', 1800);
        const rows = rowsOf({
            accounts: [first.row],
            rulebook: {
                ...DEFAULT_RULEBOOK,
                alerts: {
                    ...DEFAULT_RULEBOOK.alerts,
                    firmProfitConcentrationCount: 2,
                },
            },
            snapshots: [first.snapshot],
        });
        const card = readyConcentration(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
        );
        expect(card.thresholdNote).toContain('2 accounts in profit');
    });

    it('is pending while the alert rows load and failed when one cannot load', () => {
        const pending = pinnedModelWith({
            [PortfolioSource.Payouts]: { data: undefined, error: null },
        });
        expect(pending.concentration).toEqual({
            kind: OverviewSectionStatus.Pending,
        });
        const failed = pinnedModelWith({
            [PortfolioSource.Payouts]: {
                data: undefined,
                error: new Error('down'),
            },
        });
        expect(failed.concentration.kind).toBe(OverviewSectionStatus.Failed);
    });
});

describe('buildOverview worst day and followed recommendations KPIs (PT-69, F-V29, F-V20)', () => {
    it('puts both KPIs after net, the realized and expected monthly figures', () => {
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            pinnedFixture(),
        );
        const kinds = readyCards(model.ledger).kpis.map((kpi) => kpi.kind);
        for (const late of [
            OverviewKpiKind.WorstDay,
            OverviewKpiKind.FollowedRecommendations,
        ]) {
            for (const early of [
                OverviewKpiKind.Net,
                OverviewKpiKind.RealizedNetPerSlot,
                OverviewKpiKind.ExpectedNet,
            ]) {
                expect(kinds.indexOf(late)).toBeGreaterThan(
                    kinds.indexOf(early),
                );
            }
        }
    });

    it('prices an eval day loss through the retry-fee heuristic and shows its share of the available bankroll', () => {
        const losing = evalWithTwoSnapshots('Losing eval', 600);
        const rows = rowsOf({
            accounts: [losing.row],
            snapshots: [...losing.snapshots],
            transfers: [
                transfer(BankrollTransferKind.Deposit, 1_000_000, '2026-08-01'),
            ],
        });
        const kpi = kpiOf(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
            OverviewKpiKind.WorstDay,
        );
        const expected = usdCentsFromDollars(
            Math.min(600 / EVAL_PLAN.plan.drawdown.amount, 1) *
                EVAL_PLAN.plan.retryFee(),
        );
        expect(expected).toBeGreaterThan(0);
        expect(kpi.value).toBe(formatUsdCents(expected));
        expect(kpi.state).toBe(KpiState.Ready);
        expect(kpi.detail).toContain(formatDisplayDate(TODAY));
        expect(kpi.detail).toContain('of your bankroll');
        expect(kpi.note).toContain('estimate');
    });

    it('does not call a loss across several weeks a day loss and says why the account was not compared', () => {
        const losing = evalWithTwoSnapshots('Losing eval', 600, '2026-09-02');
        const rows = rowsOf({
            accounts: [losing.row],
            snapshots: [...losing.snapshots],
            transfers: [
                transfer(BankrollTransferKind.Deposit, 1_000_000, '2026-08-01'),
            ],
        });
        const kpi = kpiOf(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
            OverviewKpiKind.WorstDay,
        );
        expect(kpi.value).toBe(NOT_APPLICABLE);
        expect(kpi.note).toContain('not compared');
    });

    it('names the eval basis of the day loss in the detail', () => {
        const losing = evalWithTwoSnapshots('Losing eval', 600);
        const rows = rowsOf({
            accounts: [losing.row],
            snapshots: [...losing.snapshots],
            transfers: [
                transfer(BankrollTransferKind.Deposit, 1_000_000, '2026-08-01'),
            ],
        });
        const kpi = kpiOf(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
            OverviewKpiKind.WorstDay,
        );
        expect(kpi.detail).toContain('on evals');
    });

    it('shows no loss, not a missing figure, when every compared account gained', () => {
        const gaining = evalWithTwoSnapshots('Gaining eval', -300);
        const rows = rowsOf({
            accounts: [gaining.row],
            snapshots: [...gaining.snapshots],
        });
        const kpi = kpiOf(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
            OverviewKpiKind.WorstDay,
        );
        expect(kpi.value).toBe(formatUsdCents(usdCents(0)));
        expect(kpi.detail).toBe('No account lost money');
    });

    it('measures adherence as decisions within one rounding step of the accepted risk, with n, and leaves unrecorded decisions out', () => {
        const rows = rowsOf({
            ...pinnedRows(),
            decisions: [
                decisionRow({
                    acceptedRiskCents: usdCents(40_000),
                    actualRiskCents: usdCents(40_000),
                }),
                decisionRow({
                    acceptedRiskCents: usdCents(40_000),
                    actualRiskCents: usdCents(43_000),
                }),
                decisionRow({
                    acceptedRiskCents: usdCents(40_000),
                    actualRiskCents: usdCents(60_000),
                }),
                decisionRow({
                    acceptedRiskCents: usdCents(40_000),
                    actualRiskCents: null,
                }),
            ],
        });
        const kpi = kpiOf(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
            OverviewKpiKind.FollowedRecommendations,
        );
        expect(kpi.value).toBe(formatPercent(2 / 3));
        expect(kpi.detail).toBe('2 of 3 decisions');
        expect(kpi.note).toBe(
            'Followed means that your risk was within $50 of the risk you accepted. Less risk than that also counts as not followed. 1 decision without the risk you took is not counted.',
        );
        expect(kpi.state).toBe(KpiState.Ready);
    });

    it('is pending while the decisions load and says why when they cannot load', () => {
        const pendingModel = pinnedModelWith({
            [PortfolioSource.Decisions]: { data: undefined, error: null },
        });
        const pending = kpiOf(
            pendingModel,
            OverviewKpiKind.FollowedRecommendations,
        );
        expect(pending.value).toBe(PENDING_FIGURE);
        expect(pending.state).toBe(KpiState.Pending);
        const failedModel = pinnedModelWith({
            [PortfolioSource.Decisions]: {
                data: undefined,
                error: new Error('down'),
            },
        });
        const failed = kpiOf(
            failedModel,
            OverviewKpiKind.FollowedRecommendations,
        );
        expect(failed.value).toBe(NOT_APPLICABLE);
        expect(failed.detail).toContain('could not be loaded');
    });
});

describe('buildOverview protection, concentration and capacity alerts (PT-69, F-V19, F-V26, F-V27, F-V29)', () => {
    it('raises the large day loss alert when the rulebook sets a fraction the day exceeds', () => {
        const losing = evalWithTwoSnapshots('Losing eval', 1500);
        const rows = rowsOf({
            accounts: [losing.row],
            rulebook: {
                ...DEFAULT_RULEBOOK,
                alerts: {
                    ...DEFAULT_RULEBOOK.alerts,
                    dayLossBankrollFraction: 0.0001,
                },
            },
            snapshots: [...losing.snapshots],
            transfers: [
                transfer(BankrollTransferKind.Deposit, 1_000_000, '2026-08-01'),
            ],
        });
        const labels = readyAlerts(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ).alerts,
        ).map((alert) => alert.kindLabel);
        expect(labels).toContain(
            alertKindLabel(ACCOUNTS_TEXT, AlertKind.LargeDayLoss),
        );
    });

    it('raises the capacity alert when active accounts exceed the daily capacity', () => {
        const rows = rowsOf({
            ...multiSlotRows(),
            rulebook: {
                ...DEFAULT_RULEBOOK,
                bankroll: {
                    ...DEFAULT_RULEBOOK.bankroll,
                    dailyAccountCapacity: 1,
                },
            },
        });
        const labels = readyAlerts(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ).alerts,
        ).map((alert) => alert.kindLabel);
        expect(labels).toContain(
            alertKindLabel(ACCOUNTS_TEXT, AlertKind.CapacityExceeded),
        );
    });

    it('raises the concentration alert at the configured count of funded accounts in profit', () => {
        const first = mffFundedAccount('First', 1800);
        const second = mffFundedAccount('Second', 1500);
        const rows = rowsOf({
            accounts: [first.row, second.row],
            rulebook: {
                ...DEFAULT_RULEBOOK,
                alerts: {
                    ...DEFAULT_RULEBOOK.alerts,
                    firmProfitConcentrationCount: 2,
                },
            },
            snapshots: [first.snapshot, second.snapshot],
        });
        const labels = readyAlerts(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ).alerts,
        ).map((alert) => alert.kindLabel);
        expect(labels).toContain(
            alertKindLabel(ACCOUNTS_TEXT, AlertKind.ConcentratedFirmProfit),
        );
    });

    it('raises none of the four alerts on the default rulebook, whatever the portfolio', () => {
        const first = mffFundedAccount('First', 1800);
        const second = mffFundedAccount('Second', 1500);
        const losing = evalWithTwoSnapshots('Losing eval', 1500);
        const rows = rowsOf({
            accounts: [first.row, second.row, losing.row],
            snapshots: [first.snapshot, second.snapshot, ...losing.snapshots],
            transfers: [
                transfer(BankrollTransferKind.Deposit, 1_000_000, '2026-08-01'),
            ],
        });
        const { alerts } = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        );
        const labels = new Set(
            readyAlerts(alerts).map((alert) => alert.kindLabel),
        );
        for (const kind of [
            AlertKind.CapacityExceeded,
            AlertKind.ConcentratedFirmProfit,
            AlertKind.LargeDayLoss,
            AlertKind.PayoutReadyOpenRisk,
        ]) {
            expect(labels.has(alertKindLabel(ACCOUNTS_TEXT, kind))).toBe(false);
        }
    });

    it('forwards the decisions and the available bankroll that the new rules read', () => {
        const losing = evalWithTwoSnapshots('Losing eval', 1500);
        const rows = rowsOf({
            accounts: [losing.row],
            rulebook: {
                ...DEFAULT_RULEBOOK,
                alerts: {
                    ...DEFAULT_RULEBOOK.alerts,
                    dayLossBankrollFraction: 0.0001,
                },
            },
            snapshots: [...losing.snapshots],
        });
        const load = portfolioLoad(answered(rows));
        const withBankroll = alertsFor(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            load.alerts,
            TODAY,
            () => true,
            accountStatesFromLoad(USER_ID, TODAY, load),
            load.ledger,
            null,
            undefined,
            { availableBankrollCents: usdCents(1_000_000), decisions: [] },
        );
        expect(
            readyAlerts(withBankroll).map((alert) => alert.kindLabel),
        ).toContain(alertKindLabel(ACCOUNTS_TEXT, AlertKind.LargeDayLoss));
        const without = alertsFor(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            load.alerts,
            TODAY,
            () => true,
            accountStatesFromLoad(USER_ID, TODAY, load),
            load.ledger,
        );
        const unchecked = readyAlerts(without).find(
            (alert) =>
                alert.kindLabel ===
                alertKindLabel(ACCOUNTS_TEXT, AlertKind.LargeDayLoss),
        );
        expect(unchecked?.severity).toBe(AlertSeverity.Info);
        expect(unchecked?.message).toContain(
            '. Add a deposit to compare it with your limit of',
        );
    });
});

describe('buildOverview payout-ready withdrawable drop across two snapshots (PT-69c, F-V19)', () => {
    const lossRulebook = {
        ...DEFAULT_RULEBOOK,
        alerts: {
            ...DEFAULT_RULEBOOK.alerts,
            payoutReadyLossFraction: 0.2,
        },
    };

    function eligibleThenDrop() {
        const entry = mffProEntry();
        const size = entry.plan.accountSize;
        const owner = account(entry, {
            fundedOn: '2026-08-01',
            label: 'Eligible funded',
            purchasedOn: '2026-07-01',
            stage: AccountStage.Funded,
        });
        const snapshotAt = (asOf: string, balance: number, cycleBest: number) =>
            snapshotRow(owner, {
                asOf,
                balanceAtLastPayoutCents: usdCents(size * CENTS_PER_DOLLAR),
                balanceCents: usdCents(balance * CENTS_PER_DOLLAR),
                createdAt: new Date(`${asOf}T00:00:00Z`),
                cycleBestDayProfitCents: usdCents(cycleBest * CENTS_PER_DOLLAR),
                dashboardFloorCents: null,
                highestEodBalanceCents: usdCents(
                    (size + 20_000) * CENTS_PER_DOLLAR,
                ),
                highestIntradayBalanceCents: usdCents(
                    (size + 20_000) * CENTS_PER_DOLLAR,
                ),
                id: `snapshot-${asOf}-${owner.id}`,
                lastPayoutOn: '2026-08-20',
                payoutsTaken: 1,
                qualifyingDaysSinceLastPayout: 999,
                tradingDays: 40,
            });
        const previous = snapshotAt('2026-09-20', size + 20_000, 20_000);
        const latest = snapshotAt(TODAY, size + 1000, 1000);
        const rows = {
            accounts: [
                { ...overviewAccount(owner), firstFundedTradeOn: '2026-08-01' },
            ],
            events: [purchased(owner)],
            rulebook: lossRulebook,
            snapshots: [previous, latest],
        };
        const load = portfolioLoad(answered(rowsOf(rows)));
        const states = accountStatesFromLoad(USER_ID, TODAY, load);
        const [entryState] = states;
        if (
            entryState?.state.kind !== AccountStateKind.Reconstructed ||
            entryState.state.previous === null
        ) {
            throw new Error('expected two reconstructed snapshots');
        }
        const previousAccount = entryState.state.previous.reconstructed;
        const latestAccount = entryState.state.latest.reconstructed;
        if (
            previousAccount.kind !== TradingPhase.Funded ||
            latestAccount.kind !== TradingPhase.Funded
        ) {
            throw new Error('expected two funded reconstructions');
        }
        const droppedCents = Math.round(
            (fundedWithdrawableDollarsOf(lossRulebook, previousAccount) -
                fundedWithdrawableDollarsOf(lossRulebook, latestAccount)) *
                CENTS_PER_DOLLAR,
        );
        return { droppedCents, owner, rows };
    }

    const dropLabel = alertKindLabel(
        ACCOUNTS_TEXT,
        AlertKind.PayoutReadyWithdrawableDrop,
    );

    it('raises the critical drop alert from the previous and latest snapshots when nothing was paid in between', () => {
        const { rows } = eligibleThenDrop();
        const labels = readyAlerts(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ).alerts,
        ).map((alert) => alert.kindLabel);
        expect(labels).toContain(dropLabel);
    });

    it('raises no drop alert when the withdrawable fell because a payout was paid between the two snapshots', () => {
        const { droppedCents, owner, rows } = eligibleThenDrop();
        expect(droppedCents).toBeGreaterThan(0);
        const paidInBetween = payout(owner, droppedCents, {
            netCents: usdCents(droppedCents),
            paidOn: '2026-09-22',
            requestedOn: '2026-09-21',
        });
        const labels = readyAlerts(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs({ ...rows, payouts: [paidInBetween] }),
            ).alerts,
        ).map((alert) => alert.kindLabel);
        expect(labels).not.toContain(dropLabel);
    });
});

describe('the alert-extras assembly shared with the detail page (PT-69c, F-V29)', () => {
    const decisionsRulebook = {
        ...DEFAULT_RULEBOOK,
        alerts: {
            ...DEFAULT_RULEBOOK.alerts,
            payoutReadyRiskAboveRungCents: usdCents(5000),
        },
    };

    it('combines the present notes with a space and gives null when there are none', () => {
        expect(combinedNote(null, 'First.', null, 'Second.')).toBe(
            'First. Second.',
        );
        expect(combinedNote(null, null)).toBeNull();
        expect(combinedNote()).toBeNull();
    });

    it('computes the available bankroll from the loaded ledger and gives null while it loads', () => {
        const rows = rowsOf({
            transfers: [
                transfer(BankrollTransferKind.Deposit, 1_000_000, '2026-08-01'),
            ],
        });
        const ready = availableBankrollCentsFor(
            portfolioLoad(answered(rows)),
            TODAY,
            USER_ID,
        );
        const ledger = PortfolioLedger.fromRows(USER_ID, {
            accounts: rows.accounts,
            events: rows.events,
            fees: rows.fees,
            payouts: rows.payouts,
            transfers: rows.transfers,
        });
        const expected = bankrollOf(ledger, TODAY).availableCents;
        expect(ready).toBe(roundCents(expected));
        expect(ready).toBeGreaterThan(0);
        const pending = portfolioLoad({
            ...answered(rows),
            [PortfolioSource.Transfers]: { data: undefined, error: null },
        });
        expect(availableBankrollCentsFor(pending, TODAY, USER_ID)).toBeNull();
    });

    it('says why the risk-above-the-rung alert is unchecked only while its threshold is set', () => {
        const failed = portfolioLoad({
            ...answered(rowsOf({ rulebook: decisionsRulebook })),
            [PortfolioSource.Decisions]: {
                data: undefined,
                error: new Error('down'),
            },
        });
        expect(decisionsCaveatFor(OVERVIEW_TEXT, failed)).toContain(
            'could not be loaded',
        );
        const pending = portfolioLoad({
            ...answered(rowsOf({ rulebook: decisionsRulebook })),
            [PortfolioSource.Decisions]: { data: undefined, error: null },
        });
        expect(decisionsCaveatFor(OVERVIEW_TEXT, pending)).toContain(
            'The alert for too much risk before a payout appears once your decisions are loaded.',
        );
        const off = portfolioLoad({
            ...answered(rowsOf({})),
            [PortfolioSource.Decisions]: { data: undefined, error: null },
        });
        expect(decisionsCaveatFor(OVERVIEW_TEXT, off)).toBeNull();
    });

    it('assembles the bankroll, the loaded decisions and the caveat in one place', () => {
        const decision = decisionRow();
        const rows = rowsOf({
            decisions: [decision],
            transfers: [
                transfer(BankrollTransferKind.Deposit, 1_000_000, '2026-08-01'),
            ],
        });
        const extras = alertExtrasOf(
            OVERVIEW_TEXT,
            portfolioLoad(answered(rows)),
            TODAY,
            USER_ID,
        );
        expect(extras.decisions).toEqual([decision]);
        expect(extras.availableBankrollCents).toBeGreaterThan(0);
        expect(extras.decisionsCaveat).toBeNull();
    });
});

function paidAt(owner: LedgerAccountRow, count: number) {
    return Array.from({ length: count }, (_unused, index) =>
        payout(owner, 50_000, {
            paidOn: `2026-09-${String(index + 1).padStart(2, '0')}`,
        }),
    );
}

function readinessRowsOf(rows: Partial<PortfolioRows>) {
    const { boards } = buildOverview(
        OVERVIEW_TEXT,
        ACCOUNTS_TEXT,
        ENGINE_TEXT,
        TOOL_PAGES_TEXT,
        inputs(rows),
    );
    if (boards.kind !== OverviewSectionStatus.Ready) {
        throw new Error(`boards not ready: ${boards.kind}`);
    }
    return boards.readiness.rows;
}

function withMffTriggers<T>(
    triggers: readonly LiveTransitionTrigger[],
    run: () => T,
): T {
    const { firm } = mffProEntry();
    const mutable = firm as { accountPolicy: FirmAccountPolicy };
    const original = mutable.accountPolicy;
    mutable.accountPolicy = new SyntheticFirmPolicy({ triggers });
    try {
        return run();
    } finally {
        mutable.accountPolicy = original;
    }
}

describe('buildOverview payout readiness board and the live triggers (PT-36g, F-145)', () => {
    it('blocks the eligible funded row on the firm-wide count of paid payouts across the ledger, naming the trigger', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const sibling = account(mffProEntry(), {
            fundedOn: '2026-08-01',
            label: 'Sibling',
            purchasedOn: '2026-07-01',
            stage: AccountStage.Funded,
        });
        const rows = {
            accounts: [funded.row, overviewAccount(sibling)],
            payouts: paidAt(sibling, 9),
            snapshots: [funded.snapshot],
        };
        const [row] = withMffTriggers(
            [new PayoutCountTotalTrigger(10, CONFIRMED_FIRM_SOURCE)],
            () => readinessRowsOf(rows),
        );
        expect(row?.requested).toBe(NOT_APPLICABLE);
        expect(row?.unlock).toContain('(9 of 10 payouts');
        expect(row?.unlock).toContain(CONFIRMED_FIRM_SOURCE.url);
    });

    it('keeps the row eligible while the firm-wide count is lower', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const sibling = account(mffProEntry(), {
            fundedOn: '2026-08-01',
            label: 'Sibling',
            purchasedOn: '2026-07-01',
            stage: AccountStage.Funded,
        });
        const [row] = withMffTriggers(
            [new PayoutCountTotalTrigger(10, CONFIRMED_FIRM_SOURCE)],
            () =>
                readinessRowsOf({
                    accounts: [funded.row, overviewAccount(sibling)],
                    payouts: paidAt(sibling, 3),
                    snapshots: [funded.snapshot],
                }),
        );
        expect(row?.unlock).toBe('Ready now');
    });

    it('says in words on an eligible row that the live triggers were not checked when no firm trigger is verified', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const [row] = readinessRowsOf({
            accounts: [funded.row],
            snapshots: [funded.snapshot],
        });
        expect(row?.unlock).toBe('Ready now');
        expect(row?.note).toContain(
            'Check with the firm whether this payout moves the account to live.',
        );
    });

    it('does not say so once every verified trigger of the firm is enforced', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const [row] = withMffTriggers(
            [new PayoutCountTotalTrigger(10, CONFIRMED_FIRM_SOURCE)],
            () =>
                readinessRowsOf({
                    accounts: [funded.row],
                    snapshots: [funded.snapshot],
                }),
        );
        expect(row?.unlock).toBe('Ready now');
        expect(row?.note ?? '').not.toContain(
            'Check with the firm whether this payout moves the account to live.',
        );
    });

    it('leaves a suspended funded account out of the readiness board', () => {
        const funded = mffFundedAccount('Funded', 1800);
        const rows = readinessRowsOf({
            accounts: [{ ...funded.row, status: AccountStatus.Suspended }],
            snapshots: [funded.snapshot],
        });
        expect(rows).toEqual([]);
    });
});

function paidAlphaRows(): PortfolioRows {
    const alpha = account(EVAL_PLAN, {
        fundedOn: '2026-06-20',
        label: 'Alpha',
        purchasedOn: '2026-06-01',
        stage: AccountStage.Funded,
    });
    return rowsOf({
        accounts: [overviewAccount(alpha)],
        events: [
            purchased(alpha),
            event(alpha, AccountEventKind.EvalPassed, '2026-06-20'),
        ],
        fees: [fee(alpha, FeeKind.EvalPurchase, 15_000, '2026-06-01')],
        payouts: [
            payout(alpha, 600_000, {
                netCents: 600_000,
                paidOn: '2026-08-15',
                requestedOn: '2026-08-10',
            }),
        ],
    });
}

function statementOf(
    asOf: string,
    basis: ReportedPayoutBasis,
    reportedCents: number,
) {
    return firmStatement('unused', asOf, basis, reportedCents, {
        externalFirmId: null,
        firmId: EVAL_PLAN.firm.id,
    });
}

describe('buildOverview firm statement and round alerts (PT-96 step 1, F-V6)', () => {
    const MISMATCH = alertKindLabel(
        ACCOUNTS_TEXT,
        AlertKind.FirmPayoutTotalMismatch,
    );
    const ROUND_BUDGET = alertKindLabel(
        ACCOUNTS_TEXT,
        AlertKind.RoundBudgetReached,
    );

    it('raises a Warning when a firm statement is 500,000 cents below the ledger paid payouts', () => {
        const statement = statementOf(
            '2026-08-31',
            ReportedPayoutBasis.Net,
            100_000,
        );
        const alert = alertsWithStatements([statement]).find(
            (entry) => entry.kindLabel === MISMATCH,
        );
        expect(alert?.severity).toBe(AlertSeverity.Warning);
        expect(alert?.message).toContain(', your ledger has');
    });

    it('raises the went down warning when a statement is below the previous one of the same basis', () => {
        const earlier = statementOf(
            '2026-08-01',
            ReportedPayoutBasis.Net,
            600_000,
        );
        const later = statementOf(
            '2026-09-01',
            ReportedPayoutBasis.Net,
            550_000,
        );
        const down = alertsWithStatements([earlier, later]).find(
            (entry) =>
                entry.kindLabel === MISMATCH &&
                entry.message.includes('lower than before'),
        );
        expect(down?.severity).toBe(AlertSeverity.Warning);
    });

    it('raises no mismatch for a statement that matches the ledger', () => {
        const statement = statementOf(
            '2026-08-31',
            ReportedPayoutBasis.Net,
            600_000,
        );
        const alerts = alertsWithStatements([statement]);
        expect(alerts.some((entry) => entry.kindLabel === MISMATCH)).toBe(
            false,
        );
    });

    it('raises RoundBudgetReached for an open round whose members spent its budget, and not for one under budget', () => {
        const rows = twoRoundRows();
        const alerts = readyAlerts(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ).alerts,
        );
        const reached = alerts.filter(
            (entry) => entry.kindLabel === ROUND_BUDGET,
        );
        expect(reached).toHaveLength(1);
        expect(reached[0]?.message).toContain('“Spring”');
    });

    it('shows the alerts section pending while the firm statements load, never as no alert', () => {
        const pending = {
            [PortfolioSource.FirmStatements]: {
                data: undefined,
                error: null,
            },
        };
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(paidAlphaRows(), pending),
        );
        expect(model.alerts).toEqual({ kind: OverviewSectionStatus.Pending });
    });

    it('shows the alerts section failed, naming the rounds, when the rounds cannot load', () => {
        const load = portfolioLoad(
            queries({
                [PortfolioSource.Rounds]: {
                    data: undefined,
                    error: new Error('down'),
                },
            }),
        );
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            {
                externalFirms: [],
                load,
                today: TODAY,
                userId: USER_ID,
            },
        );
        expect(model.alerts).toEqual({
            kind: OverviewSectionStatus.Failed,
            message:
                'The alerts could not be checked: your rounds could not be loaded.',
        });
        expect(
            load.failures.map((issue) =>
                loadFailureTitle(OVERVIEW_TEXT, issue),
            ),
        ).toEqual(['Your rounds could not be loaded']);
    });

    it('counts the same firm statement alert on the hub as the overview lists', () => {
        const rows = paidAlphaRows();
        const statement = statementOf(
            '2026-08-31',
            ReportedPayoutBasis.Net,
            100_000,
        );
        const overviewAlerts = alertsWithStatements([statement]);
        const hub = hubPortfolioOf(OVERVIEW_TEXT, ACCOUNTS_TEXT, {
            accounts: rows.accounts,
            copyGroups: rows.copyGroups,
            decisions: rows.decisions,
            events: rows.events,
            fees: rows.fees,
            firmStatements: [statement],
            payouts: rows.payouts,
            rounds: [],
            rulebook: rows.rulebook,
            snapshots: rows.snapshots,
            today: TODAY,
            transfers: rows.transfers,
            userId: USER_ID,
        });
        expect(hub.alertCount).toBe(overviewAlerts.length);
        expect(
            overviewAlerts.some((entry) => entry.kindLabel === MISMATCH),
        ).toBe(true);
    });
});

describe('buildOverview money KPIs read one as-of cash summary (PT-96 step 4, F-V2, F-V3)', () => {
    const MONEY_KINDS = [
        OverviewKpiKind.Spend,
        OverviewKpiKind.PayoutsReceived,
        OverviewKpiKind.Net,
        OverviewKpiKind.Roi,
    ];

    it('changes none of the money KPIs for fee and payout rows dated after today', () => {
        const plain = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        const future = cardsOf(withFutureRows());
        for (const kind of MONEY_KINDS) {
            const before = plain.kpis.find((kpi) => kpi.kind === kind);
            const after = future.kpis.find((kpi) => kpi.kind === kind);
            expect(after?.value).toBe(before?.value);
        }
    });

    it('counts the rows dated after today in a note on each of the money KPIs', () => {
        const future = cardsOf(withFutureRows());
        for (const kind of MONEY_KINDS) {
            const kpi = future.kpis.find((entry) => entry.kind === kind);
            expect(kpi?.note).toContain(
                '2 rows have a date in the future and are not counted.',
            );
            expect(kpi?.note).toContain('a date in the future and');
        }
    });

    it('says nothing about future rows when none exist', () => {
        const plain = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        for (const kind of MONEY_KINDS) {
            const kpi = plain.kpis.find((entry) => entry.kind === kind);
            expect(kpi?.note ?? '').not.toContain('a date in the future and');
        }
    });

    it('keeps the violation share of net cash on the same as-of net as the KPI row', () => {
        const rows = withFutureRows();
        const [alpha] = rows.accounts;
        if (alpha === undefined) throw new Error('expected an-account');
        const violation = violationRow({
            accountId: alpha.id,
            costCents: usdCents(5500),
        });
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs({ ...rows, violations: [violation] }),
        );
        if (model.violations.kind !== OverviewSectionStatus.Ready) {
            throw new Error('violations not ready');
        }
        expect(model.violations.model.netCostShareOfNetCash).toBe(
            formatPercent(5500 / 55_000),
        );
    });
});

describe('buildOverview attempt throughput by firm (PT-96 step 6 and addendum d, F-V7)', () => {
    it('divides a firm attempts by every tracked month, not by its own active window', () => {
        const first = account(EVAL_PLAN, {
            label: 'First',
            purchasedOn: '2026-05-10',
        });
        const second = account(EVAL_PLAN, {
            label: 'Second',
            purchasedOn: '2026-05-20',
        });
        const other = account(OTHER_FIRM_EVAL_PLAN, {
            label: 'Other',
            purchasedOn: '2026-09-05',
        });
        const cards = cardsOf({
            accounts: [first, second, other].map(overviewAccount),
            events: [purchased(first), purchased(second), purchased(other)],
        });
        const row = cards.attemptThroughput.perFirm.find(
            (entry) => entry.key === EVAL_FIRM_KEY,
        );
        expect(row?.meanPerMonth).toBe('0.4');
        expect(row?.months.map((month) => month.attempts)).toEqual([
            '2',
            '0',
            '0',
            '0',
            '0',
        ]);
    });
});

describe('buildOverview firm returns coverage (PT-96 addendum d, F-V1, F-V5)', () => {
    it('says how many accounts of a firm are ledger only or have no modeled plan', () => {
        const modeled = account(EVAL_PLAN, {
            label: 'Modeled',
            purchasedOn: '2026-09-01',
        });
        const ledgerOnly = account(EVAL_PLAN, {
            label: 'Big',
            planLabel: 'Rapid 150K',
            planSerial: null,
            purchasedOn: '2026-09-01',
            tracking: AccountTracking.LedgerOnly,
        });
        const unresolved = account(EVAL_PLAN, {
            label: 'Unknown plan',
            planSerial: 'no-such-plan',
            purchasedOn: '2026-09-01',
        });
        const cards = cardsOf({
            accounts: [modeled, ledgerOnly, unresolved].map(overviewAccount),
            events: [purchased(modeled), purchased(unresolved)],
        });
        const row = cards.firmReturns.rows.find(
            (entry) => entry.key === EVAL_FIRM_KEY,
        );
        expect(row?.coverageNote).toBe(
            '1 account with an old plan and 1 account without a plan are not fully counted.',
        );
    });

    it('has no coverage note when every account of the firm is modeled', () => {
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        expect(
            cards.firmReturns.rows.every((row) => row.coverageNote === null),
        ).toBe(true);
    });
});

describe('buildOverview notices for unreadable tags (PT-96 addendum g, F-44)', () => {
    it('counts an account whose saved tags cannot be read', () => {
        const rows = pinnedRows();
        const [alpha, bravo] = rows.accounts;
        if (alpha === undefined || bravo === undefined) {
            throw new Error('the pinned fixture has two accounts');
        }
        const cards = cardsOf({
            ...rows,
            accounts: [{ ...alpha, hasCorruptTags: true }, bravo],
        });
        const notice = cards.notices.find(
            (entry) => entry.kind === OverviewNoticeKind.CorruptTags,
        );
        expect(notice?.message).toBe(
            'The tags of 1 account cannot be read: Alpha. Save the account with new tags to repair it.',
        );
    });

    it('has no tags notice when every tags value reads', () => {
        const cards = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        expect(
            cards.notices.some(
                (entry) => entry.kind === OverviewNoticeKind.CorruptTags,
            ),
        ).toBe(false);
    });
});

describe('buildOverview setup checklist on the hub and the overview (PT-96 step 13, F-V28)', () => {
    it('reads a ledger-only-only portfolio with budget and purchase fee done as complete on both', () => {
        const rows = ledgerOnlyOnlyRows();
        const overview = readySetup(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
        );
        const hub = hubSetupOf(rows);
        expect(overview.isComplete).toBe(true);
        expect(hub?.isComplete).toBe(true);
        expect(hub?.totalSteps).toBe(5);
        expect(hub?.doneCount).toBe(2);
    });

    it('reads a deposit-only portfolio as incomplete on both', () => {
        const rows = rowsOf({
            transfers: [
                transfer(BankrollTransferKind.Deposit, 100_000, '2026-08-01'),
            ],
        });
        const overview = readySetup(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
        );
        const hub = hubSetupOf(rows);
        expect(overview.isComplete).toBe(false);
        expect(hub?.isComplete).toBe(false);
    });

    it('keeps a missing step incomplete on the hub', () => {
        const rows = pinnedRows();
        const hub = hubSetupOf(rows);
        expect(
            hub?.steps.some((step) => step.status === SetupRowStatus.Missing),
        ).toBe(true);
        expect(hub?.isComplete).toBe(false);
    });
});

describe('buildOverview tilt vs variance keeps every violation (PT-96 step 11 and addendum f, F-V20)', () => {
    it('shows a February violation of an eval with no February cash as a row', () => {
        const eval1 = account(EVAL_PLAN, {
            label: 'January eval',
            purchasedOn: '2026-01-10',
        });
        const cards = cardsOf({
            accounts: [overviewAccount(eval1)],
            events: [purchased(eval1)],
            fees: [fee(eval1, FeeKind.EvalPurchase, 15_000, '2026-01-10')],
            violations: [
                violationRow({
                    accountId: eval1.id,
                    costCents: usdCents(20_000),
                    occurredOn: '2026-02-12',
                }),
            ],
        });
        const february = cards.tiltVariance.rows.find(
            (row) => row.month === '2026-02',
        );
        expect(february).toEqual(
            expect.objectContaining({
                netCash: cents(0),
                netWithoutViolations: cents(20_000),
                violationCost: cents(20_000),
            }),
        );
        expect(cards.tiltVariance.droppedNote).toBeNull();
    });

    it('counts the violations without a cost on their row and says the figures leave them out (PT-59b)', () => {
        const eval1 = account(EVAL_PLAN, { purchasedOn: '2026-01-10' });
        const violations = [20_000, null, null].map((costCents) =>
            violationRow({
                accountId: eval1.id,
                costCents: costCents === null ? null : usdCents(costCents),
                occurredOn: '2026-02-12',
            }),
        );
        const cards = cardsOf({
            accounts: [overviewAccount(eval1)],
            events: [purchased(eval1)],
            violations,
        });
        expect(cards.tiltVariance.rows).toEqual([
            expect.objectContaining({
                netWithoutViolations: cents(20_000),
                sortValues: {
                    netCash: 0,
                    netWithoutViolations: 20_000,
                    violationCost: 20_000,
                },
                violationCost: `${cents(20_000)}, 2 without an amount`,
            }),
        ]);
        expect(cards.tiltVariance.unpricedNote).toBe(
            '2 violations have no amount and are not counted.',
        );
    });

    it('states a violation of an unknown account that the split dropped', () => {
        const cards = cardsOf({
            ...pinnedRows(),
            violations: [
                violationRow({
                    accountId: 'no-such-account',
                    costCents: usdCents(1000),
                }),
            ],
        });
        expect(cards.tiltVariance.droppedNote).toBe(
            '1 violation has no account and is not counted.',
        );
    });
});

describe('buildOverview worst day KPI with the from-state eval value (PT-96 step 14 and addendum, F-V29)', () => {
    it('attaches the previous snapshot to the from-state request of a one-day eval loss', () => {
        const rows = lossDayRows();
        const [request] = overviewAccountRequestsOf(
            portfolioLoad(answered(rows)),
            USER_ID,
            TODAY,
        );
        expect(request?.previous).toBeDefined();
    });

    it('sends no previous snapshot for an eval account that gained', () => {
        const gaining = evalWithTwoSnapshots('Gaining eval', -300);
        const rows = rowsOf({
            accounts: [gaining.row],
            snapshots: [...gaining.snapshots],
        });
        const [request] = overviewAccountRequestsOf(
            portfolioLoad(answered(rows)),
            USER_ID,
            TODAY,
        );
        expect(request?.previous).toBeUndefined();
    });

    it('prices the eval day loss from the value change when both values are ready and names that basis', () => {
        const rows = lossDayRows();
        const engine = engineAnswering(
            rows,
            accountFromStateFigures({
                valueAtPrevious: {
                    kind: ValueChainStepOutcomeKind.Value,
                    value: valueFigure(2000, 70),
                },
                valueNow: valueFigure(1800, 70),
            }),
        );
        const model = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            {
                ...inputs(rows),
                engine,
            },
        );
        const kpi = kpiOf(model, OverviewKpiKind.WorstDay);
        expect(kpi.value).toBe(formatUsdCents(usdCentsFromDollars(200)));
        expect(kpi.note).toContain(
            'The loss on an eval is how much less it is worth than at the previous balance.',
        );
        expect(kpi.note).not.toContain('estimate');
        expect(kpi.detail).toContain('on evals');
    });

    it('falls back to the retry-fee heuristic with its note while the values are pending', () => {
        const rows = lossDayRows();
        const kpi = kpiOf(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs(rows),
            ),
            OverviewKpiKind.WorstDay,
        );
        expect(kpi.detail).toContain('on evals');
        expect(kpi.note).toContain('estimate');
    });

    it('passes the from-state loss map to the large day loss alert extras', () => {
        const rows = lossDayRows();
        const engine = engineAnswering(
            rows,
            accountFromStateFigures({
                valueAtPrevious: {
                    kind: ValueChainStepOutcomeKind.Value,
                    value: valueFigure(2000, 70),
                },
                valueNow: valueFigure(1800, 70),
            }),
        );
        const load = portfolioLoad(answered(rows));
        const extras = alertExtrasOf(
            OVERVIEW_TEXT,
            load,
            TODAY,
            USER_ID,
            engine,
        );
        expect(extras.evalValueLossDollars?.size).toBe(1);
        expect([...(extras.evalValueLossDollars?.values() ?? [])]).toEqual([
            200,
        ]);
    });
});

describe('buildOverview bankroll realized loss risk and card-local budget (PT-96 steps 2 and 3, F-V3, F-V13)', () => {
    it('shows the realized loss risk figures with the sample behind them', () => {
        const { lossRisk } = cardsOf(thresholdedLossRiskRows(0.3)).bankroll;
        if (lossRisk.kind !== BankrollLossRiskKind.Ready) {
            throw new Error('expected the loss risk to be ready');
        }
        expect(lossRisk.attemptPays).toContain('%');
        expect(lossRisk.batchLoss).toContain('%');
        expect(lossRisk.noPayout).toContain('%');
        expect(lossRisk.minimumBudget).toContain('$');
        expect(lossRisk.minimumBudgetNote).toBeNull();
        expect(lossRisk.sampleNote).toContain('6 attempts');
    });

    it('gives no chance of a loss when all ended attempts fill only one batch and no draw lost', () => {
        const rows = thresholdedLossRiskRows(0.3);
        const { lossRisk } = cardsOf({
            ...rows,
            payouts: rows.payouts.map((row) => ({
                ...row,
                grossCents: usdCents(1_000_000),
                netCents: usdCents(1_000_000),
            })),
        }).bankroll;
        if (lossRisk.kind !== BankrollLossRiskKind.Ready) {
            throw new Error('expected the loss risk to be ready');
        }
        expect(lossRisk.batchLoss).toBe('Not known yet');
    });

    it('says the realized minimum budget needs a loss threshold when none is set', () => {
        const { lossRisk } = cardsOf(thresholdedLossRiskRows(null)).bankroll;
        if (lossRisk.kind !== BankrollLossRiskKind.Ready) {
            throw new Error('expected the loss risk to be ready');
        }
        expect(lossRisk.minimumBudget).toBe(NOT_APPLICABLE);
        expect(lossRisk.minimumBudgetNote).toBe(
            'No budget can be given: you did not fill in which chance of a loss you accept. Fill in your rulebook which chance of a loss you accept.',
        );
    });

    it.each([
        {
            count: 4,
            reason: '4 attempts that ended or had time for a payout: too few.',
        },
        {
            count: 5,
            reason: 'All 5 attempts lost money.',
        },
        {
            count: 20,
            reason: 'All 20 attempts lost money.',
        },
    ])(
        'says the plain fact for $count losing attempts when no minimum is set',
        ({ count, reason }) => {
            const losers = Array.from({ length: count }, (_, index) =>
                account(EVAL_PLAN, {
                    label: `Loser ${String(index)}`,
                    purchasedOn: '2026-05-01',
                    status: AccountStatus.Busted,
                }),
            );
            const { lossRisk } = cardsOf({
                accounts: losers.map(overviewAccount),
                events: losers.flatMap((owner) => [
                    purchased(owner),
                    event(owner, AccountEventKind.Busted, '2026-05-20'),
                ]),
                fees: losers.map((owner) =>
                    fee(owner, FeeKind.EvalPurchase, 10_000, '2026-05-01'),
                ),
                rulebook: {
                    ...DEFAULT_RULEBOOK,
                    bankroll: {
                        ...DEFAULT_RULEBOOK.bankroll,
                        lossRiskThreshold: 0.2,
                    },
                },
            }).bankroll;
            expect(lossRisk).toEqual({
                kind: BankrollLossRiskKind.Unavailable,
                reason,
            });
        },
    );

    it('says there are no ended attempts yet while only an open one was bought', () => {
        const open = account(EVAL_PLAN, { purchasedOn: '2026-09-01' });
        const { lossRisk } = cardsOf({
            accounts: [overviewAccount(open)],
            events: [purchased(open)],
            fees: [fee(open, FeeKind.EvalPurchase, 10_000, '2026-09-01')],
        }).bankroll;
        expect(lossRisk).toEqual({
            kind: BankrollLossRiskKind.Unavailable,
            reason: 'No attempt has ended yet.',
        });
    });

    it.each([
        { count: 4, text: '0×, from 4' },
        { count: 5, text: '0× (between 0× and 0×), from 5' },
    ])(
        'gives the return of $count ended accounts a range only from five of them',
        ({ count, text }) => {
            const owners = Array.from({ length: count }, () =>
                account(EVAL_PLAN, {
                    purchasedOn: '2026-05-01',
                    status: AccountStatus.Busted,
                }),
            );
            const { statement } = cardsOf({
                accounts: owners.map(overviewAccount),
                events: owners.flatMap((owner) => [
                    purchased(owner),
                    event(owner, AccountEventKind.Busted, '2026-05-20'),
                ]),
                fees: owners.map((owner) =>
                    fee(owner, FeeKind.EvalPurchase, 10_000, '2026-05-01'),
                ),
            });
            expect(statement.purchaseCohorts[0]?.realizedMultiple).toBe(text);
        },
    );

    it.each([
        { count: 1, isShown: false },
        { count: 4, isShown: false },
        { count: 5, isShown: true },
    ])(
        'shows a pass rate over $count attempts only from the minimum ($isShown)',
        ({ count, isShown }) => {
            const owners = Array.from({ length: count }, () =>
                account(EVAL_PLAN, {
                    purchasedOn: '2026-05-01',
                    status: AccountStatus.Busted,
                }),
            );
            const cards = cardsOf({
                accounts: owners.map(overviewAccount),
                events: owners.flatMap((owner) => [
                    purchased(owner),
                    event(owner, AccountEventKind.Busted, '2026-05-20'),
                ]),
                fees: owners.map((owner) =>
                    fee(owner, FeeKind.EvalPurchase, 10_000, '2026-05-01'),
                ),
            });
            for (const text of [
                cards.outcomes.rows[0]?.passRate,
                cards.attemptEconomics.rows[0]?.passRate,
            ]) {
                expect(/^(?:0%|under)/.test(text ?? '')).toBe(isShown);
                expect(text === NOT_APPLICABLE).toBe(!isShown);
            }
        },
    );

    it('is unavailable with the reason with an empty ledger', () => {
        const { lossRisk } = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                inputs({}),
            ).ledger,
        ).bankroll;
        expect(lossRisk).toEqual({
            kind: BankrollLossRiskKind.Unavailable,
            reason: 'No attempt has ended yet.',
        });
    });

    it('rebuilds the scale line for a candidate monthly budget and caps it at the capacity fill', () => {
        const { scaleInputs } = cardsOf(scaleRows()).bankroll;
        const capped = scaleModelAtBudget(OVERVIEW_TEXT, scaleInputs, 50_000);
        if (capped.kind !== ScaleAtMultipleKind.Available) {
            throw new Error('expected an available scale line');
        }
        expect(capped.budget).toBe(cents(30_000));
        expect(capped.cappedNote).toBe(
            `You cannot trade more accounts than ${cents(30_000)} buys, so that amount is used.`,
        );
        const monthly = scaleModelAtBudget(OVERVIEW_TEXT, scaleInputs, 20_000);
        if (monthly.kind !== ScaleAtMultipleKind.Available) {
            throw new Error('expected an available scale line');
        }
        expect(monthly.budgetLabel).toBe('the budget you entered');
        expect(monthly.projected).toBe(cents(40_000));
        expect(monthly.projectionLabel).toBe('Expected back per month');
        expect(monthly.cappedNote).toBeNull();
    });

    it('keeps the fill basis when no candidate budget is entered', () => {
        const { scale, scaleInputs } = cardsOf(scaleRows()).bankroll;
        expect(scaleModelAtBudget(OVERVIEW_TEXT, scaleInputs, null)).toEqual(
            scale,
        );
    });

    it.each([
        ['200', 20_000],
        ['1200.50', 120_050],
        [' 75 ', 7500],
        ['', null],
        ['0', null],
        ['-5', null],
        ['abc', null],
        ['1e3', null],
    ])('reads the candidate budget text %j as %s cents', (text, expected) => {
        expect(enteredMonthlyBudgetCentsOf(text)).toBe(expected);
    });
});

describe('buildOverview cost card per attempt and fee rows left out (PT-96 steps 6 and 15, F-V7, F-V32)', () => {
    it('shows each plan cost per attempt, attempts and the attempts implied by its spend', () => {
        const list = feePrefillCents(EVAL_PLAN.plan, FeeKind.EvalPurchase);
        if (list === null) throw new Error('the plan has no list price');
        const spend = 3 * list + 8000;
        const row = cardsOf(discountedRows()).cost.perPlan.find(
            (entry) => entry.key === EVAL_PLAN.serial,
        );
        expect(row?.attempts).toBe('4');
        expect(row?.costPerAttempt).toBe(formatCurrency(spend / 400));
        expect(row?.impliedAttempts).toBe((spend / list).toFixed(1));
    });

    it('shows the same attempts and implied attempts by firm', () => {
        const list = feePrefillCents(EVAL_PLAN.plan, FeeKind.EvalPurchase);
        if (list === null) throw new Error('the plan has no list price');
        const row = cardsOf(discountedRows()).cost.byFirmAttemptCost.find(
            (entry) => entry.key === EVAL_FIRM_KEY,
        );
        expect(row?.attempts).toBe('4');
        expect(row?.impliedAttempts).toBe(
            ((3 * list + 8000) / list).toFixed(1),
        );
    });

    it('gives a firm no implied attempts when none of its accounts can be counted, never a zero', () => {
        const owner = account(EVAL_PLAN, {
            label: 'Money only',
            planLabel: 'Rapid 150K',
            planSerial: null,
            purchasedOn: '2026-05-01',
            tracking: AccountTracking.LedgerOnly,
        });
        const row = cardsOf({
            accounts: [overviewAccount(owner)],
            fees: [fee(owner, FeeKind.EvalPurchase, 12_000, '2026-05-01')],
        }).cost.byFirmAttemptCost.find((entry) => entry.key === EVAL_FIRM_KEY);
        expect(row?.impliedAttempts).toBe(OVERVIEW_TEXT.format.notApplicable);
        expect(row?.sortValues.impliedAttempts).toBeNull();
    });

    it('says in one line that the attempts next to the costs are the decided ones', () => {
        const { disclosures } = cardsOf(discountedRows()).cost;
        expect(
            disclosures.some((text) =>
                text.includes(
                    'The number of attempts counts only those you passed or lost, not evals that are still open.',
                ),
            ),
        ).toBe(true);
    });

    it('counts the fee rows of ledger-only and unmodeled accounts that the discount table could not price', () => {
        const ledgerOnly = account(EVAL_PLAN, {
            label: 'Big',
            planLabel: 'Rapid 150K',
            planSerial: null,
            purchasedOn: '2026-05-01',
            tracking: AccountTracking.LedgerOnly,
        });
        const cost = cardsOf({
            accounts: [overviewAccount(ledgerOnly)],
            fees: [
                fee(ledgerOnly, FeeKind.EvalPurchase, 12_000, '2026-05-01'),
                fee(ledgerOnly, FeeKind.Reset, 5000, '2026-06-01'),
            ],
        }).cost;
        expect(cost.discountsNote).toBe(
            '2 fees of accounts without a plan are not in this table.',
        );
    });

    it('has no discounts note when every fee row was priced', () => {
        expect(cardsOf(discountedRows()).cost.discountsNote).toBeNull();
    });
});

describe('buildOverview funded payout distribution and payout sizes (PT-96 step 7, F-V8)', () => {
    it('gives the realized payout-count probabilities beside the modeled distribution', () => {
        const row = engineCards(
            realizedCohortRows(EVAL_PLAN, {
                busted: 0,
                paidDollars: 100,
                passed: 4,
            }),
            { [EVAL_PLAN.serial]: { documented: documentedFigures() } },
        ).fundedPayouts.rows[0];
        expect(row?.realizedProbabilities).toEqual([
            0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        ]);
        expect(row?.modeledProbabilities).toEqual([
            0.6, 0.2, 0.1, 0.05, 0.03, 0.02, 0, 0, 0, 0, 0,
        ]);
    });

    it('has no realized probabilities for a plan whose funded accounts are all still open, and no modeled ones without an engine answer', () => {
        const row = cardsOf(pinnedRows()).fundedPayouts.rows[0];
        expect(row?.realizedProbabilities).toEqual([]);
        expect(row?.modeledProbabilities).toBeNull();
    });

    it('says young funded accounts are listed open, never that they are not counted as failures', () => {
        const { disclosures } = cardsOf(pinnedRows()).fundedPayouts;
        expect(
            disclosures.some((text) =>
                text.includes('counts once it has ended'),
            ),
        ).toBe(true);
        expect(
            disclosures.some((text) =>
                text.includes('not counted as failures'),
            ),
        ).toBe(false);
    });

    it('lists the paying young account as open, not as a payout count (old 0 open and 1 paying, new 1 open)', () => {
        const row = cardsOf(pinnedRows()).fundedPayouts.rows.find(
            (candidate) => candidate.key === EVAL_PLAN.serial,
        );
        expect(row?.openAccounts).toBe('1');
        expect(row?.counts[1]).toBe('0');
    });

    it('splits payouts by balance band with count, mean and median, and reports the real bucket width', () => {
        const low = account(EVAL_PLAN, {
            fundedOn: '2025-06-01',
            label: 'Low',
            purchasedOn: '2025-05-01',
            stage: AccountStage.Funded,
        });
        const high = account(EVAL_PLAN, {
            fundedOn: '2025-06-01',
            label: 'High',
            purchasedOn: '2025-05-01',
            stage: AccountStage.Funded,
        });
        const rows = rowsOf({
            accounts: [low, high].map(overviewAccount),
            events: [
                purchased(low),
                event(low, AccountEventKind.EvalPassed, '2025-06-01'),
                purchased(high),
                event(high, AccountEventKind.EvalPassed, '2025-06-01'),
            ],
            payouts: [
                payout(low, 10_000, {
                    netCents: 10_000,
                    paidOn: '2025-07-15',
                    requestedOn: '2025-07-10',
                }),
                payout(high, 80_000, {
                    netCents: 80_000,
                    paidOn: '2025-07-15',
                    requestedOn: '2025-07-10',
                }),
            ],
            snapshots: [
                snapshotRow(low, {
                    asOf: '2025-07-01',
                    balanceCents: usdCents(50_100_000),
                    dashboardFloorCents: usdCents(50_000_000),
                }),
                snapshotRow(high, {
                    asOf: '2025-07-01',
                    balanceCents: usdCents(60_000_000),
                    dashboardFloorCents: usdCents(50_000_000),
                }),
            ],
        });
        const { payoutSizes } = cardsOf(rows);
        expect(
            payoutSizes.byBalance.map((band) => [band.key, band.count]),
        ).toEqual([
            [PayoutBalanceBandKey.LowBalance, '1'],
            [PayoutBalanceBandKey.AboveCushion, '1'],
            [PayoutBalanceBandKey.NoSnapshot, '0'],
        ]);
        expect(payoutSizes.byBalance[0]?.mean).toBe(cents(10_000));
        expect(payoutSizes.byBalance[0]?.median).toBe(cents(10_000));
        expect(payoutSizes.byBalance[1]?.median).toBe(cents(80_000));
        expect(payoutSizes.sizesDollars).toEqual([100, 800]);
    });

    it('shows the average payout alone, with the number of payouts below it, until there are enough for a range that never goes below zero', () => {
        const owner = account(EVAL_PLAN, {
            fundedOn: '2026-05-10',
            purchasedOn: '2026-05-01',
        });
        const amounts = [90_000, 135_000, 180_000, 992_000];
        const paid = amounts.map((amountCents, index) =>
            payout(owner, amountCents, {
                netCents: amountCents,
                paidOn: `2026-06-1${String(index)}`,
            }),
        );
        const few = cardsOf({
            accounts: [overviewAccount(owner)],
            payouts: paid,
        }).payoutSizes;
        expect(few.mean).toBe('$3,493');
        expect(few.meanCaption).toBe('4 payouts');
        expect(few.disclosures.join(' ')).not.toContain('-$');
        const steady = cardsOf({
            accounts: [overviewAccount(owner)],
            payouts: [100, 110, 120, 130, 140].map((amount, index) =>
                payout(owner, amount * 1000, {
                    netCents: amount * 1000,
                    paidOn: `2026-06-1${String(index)}`,
                }),
            ),
        }).payoutSizes;
        expect(steady.mean).toBe('$1,200');
        expect(steady.disclosures.join(' ')).toContain('$1,004');
    });

    it('words the low-balance disclosure as the latest snapshot on or before the payout date', () => {
        const rows = pinnedRows();
        const [alpha] = rows.accounts;
        if (alpha === undefined) throw new Error('expected an-account');
        const { payoutSizes } = cardsOf({
            ...rows,
            snapshots: [snapshotRow(alpha)],
        });
        expect(
            payoutSizes.disclosures.some((text) =>
                text.includes(
                    'This uses the last balance before each payout, so it can be wrong when that balance is old.',
                ),
            ),
        ).toBe(true);
        expect(
            payoutSizes.disclosures.some((text) =>
                text.includes('latest recorded snapshot balance, not'),
            ),
        ).toBe(false);
    });
});

describe('buildOverview attempt economics with the realized funded value (PT-96 step 8, F-V9)', () => {
    it('shows realized funded value over attempt cost with the library label and the filled formula', () => {
        const rows = realizedCohortRows(EVAL_PLAN, {
            busted: 6,
            paidDollars: 500,
            passed: 2,
        });
        const [economics] = realizedAttemptEconomics(
            matureLedger(rows),
            TODAY,
            365,
        ).perPlan;
        const decomposition = economics?.decomposition?.value;
        if (decomposition === null || decomposition === undefined) {
            throw new Error('expected a realized decomposition');
        }
        const ratio = decomposition.fundedValueToAttemptCost.value;
        if (ratio === null) throw new Error('expected a ratio');
        const row = cardsOf(rows).attemptEconomics.rows[0];
        expect(row?.fundedValueToAttemptCost).toBe(
            fundedValueToAttemptCostLabel(ENGINE_TEXT, ratio.ratio),
        );
        expect(row?.sortValues).toMatchObject({
            attemptCost: economics?.attemptCost,
            attempts: 8,
            breakevenPassRate: decomposition.breakevenPassRate.value,
            fundedValueToAttemptCost: ratio.netToOne,
            realizedEvPerAttempt: economics?.realizedEvPerAttempt,
        });
        expect(row?.formula).toBe(
            `${formatPercent(decomposition.passProbability)} chance to pass the eval × ${formatCurrency(decomposition.fundedValue)} of payouts − ${formatCurrency(decomposition.attemptCost)} of cost = ${formatCurrency(decomposition.expectedNetPerAttempt)} per attempt`,
        );
    });

    it('gives every factor of the formula its sample size', () => {
        const row = cardsOf(
            realizedCohortRows(EVAL_PLAN, {
                busted: 6,
                paidDollars: 500,
                passed: 2,
            }),
        ).attemptEconomics.rows[0];
        expect(row?.passRate).toContain('from 8');
        expect(row?.payoutRate).toContain('from 2');
        expect(row?.payoutsPerPaidFunded).toBe('1, from 2');
        expect(row?.averagePayout).toContain('from 2');
        expect(row?.fundedValue).toContain('from 2');
        expect(row?.attempts).toBe('8');
    });

    it('shows n/a for the ratio and the formula when no funded cohort is fully observed', () => {
        const row = cardsOf(pinnedRows()).attemptEconomics.rows[0];
        expect(row?.fundedValueToAttemptCost).toBe(NOT_APPLICABLE);
        expect(row?.formula).toBe(NOT_APPLICABLE);
    });
});

describe('buildOverview copied accounts, funnel dollars and weaknesses (PT-96 steps 9 and 10, F-V10, F-V11)', () => {
    it('shows raw and independent counts on the outcomes card', () => {
        const row = cardsOf(copiedRows()).outcomes.rows[0];
        expect(row?.passRateCounts).toBe('3 attempts (1 without copies)');
        expect(row?.fundedSurvivalCounts).toBe('3 accounts (1 without copies)');
    });

    it('states the majority vote rule as help text on the outcomes and funnel cards', () => {
        const cards = cardsOf(copiedRows());
        const rule =
            'Accounts bought together in one copy group count once, as passed when more than half of them did.';
        expect(cards.outcomes.disclosures).toContain(rule);
        expect(cards.funnel.disclosures).toContain(rule);
    });

    it('shows raw and independent counts per funnel stage', () => {
        const row = cardsOf(copiedRows()).funnel.rows[0];
        expect(row?.purchased).toBe('3 (1)');
        expect(row?.passed).toBe('3 (1)');
        expect(row?.funded).toBe('3 (1)');
        expect(row?.firstPayout).toBe('3 (1)');
        expect(row?.movedLive).toBe('0');
    });

    it('shows fees, net payouts and net for the accounts that reached each stage', () => {
        const { stageDollars } = cardsOf(copiedRows()).funnel;
        expect(stageDollars).toHaveLength(1);
        expect(stageDollars[0]).toMatchObject({
            firm: EVAL_PLAN.firm.displayName,
            key: EVAL_FIRM_KEY,
            stages: {
                [FunnelCohortStage.MovedLive]: null,
                [FunnelCohortStage.Purchased]: {
                    fees: cents(45_000),
                    net: formatUsdCents(usdCents(-15_000)),
                    netPayouts: cents(30_000),
                },
            },
        });
    });

    it('shows a rate with no decided attempt as missing, whatever the threshold', () => {
        const open = account(EVAL_PLAN, {
            label: 'Open eval',
            purchasedOn: '2026-09-01',
        });
        const base = {
            accounts: [overviewAccount(open)],
            events: [purchased(open)],
        };
        const withThreshold = cardsOf({
            ...base,
            rulebook: sampleThresholdsRulebook(5),
        }).outcomes.rows[0];
        expect(withThreshold?.passRate).toBe('n/a');
        const withoutThreshold = cardsOf({
            ...base,
            rulebook: sampleThresholdsRulebook(null),
        }).outcomes.rows[0];
        expect(withoutThreshold?.passRate).toBe('n/a');
    });

    it('lists the untested stages of every plan with their dollar gaps and says they were not tested for noise', () => {
        const rows = mergedRows(
            realizedCohortRows(EVAL_PLAN, {
                busted: 6,
                paidDollars: 500,
                passed: 2,
            }),
            realizedCohortRows(OTHER_FIRM_EVAL_PLAN, {
                busted: 6,
                paidDollars: 500,
                passed: 2,
            }),
        );
        const { untestedWeaknesses } = engineCards(rows, {
            [EVAL_PLAN.serial]: { documented: documentedFigures() },
            [OTHER_FIRM_EVAL_PLAN.serial]: { documented: documentedFigures() },
        }).funnel;
        const plans = new Set(untestedWeaknesses.map((row) => row.plan));
        expect(plans).toEqual(
            new Set([planName(EVAL_PLAN), planName(OTHER_FIRM_EVAL_PLAN)]),
        );
        for (const row of untestedWeaknesses) {
            expect(row.text).toContain('per attempt');
            expect(row.text).toContain('per month');
        }
        const untestedStages = untestedWeaknesses.filter(
            (candidate) => !candidate.text.startsWith('Attempt cost'),
        );
        expect(untestedStages.length).toBeGreaterThan(0);
        for (const row of untestedStages) {
            expect(row.text).toContain(
                'per month compared with the simulation. This can be luck.',
            );
        }
        expect(
            untestedWeaknesses.some((row) =>
                row.text.startsWith('Payouts per account that pays out'),
            ),
        ).toBe(true);
    });

    it('says why the diagnostic could not run when a modeled figure is outside its valid range', () => {
        const rows = realizedCohortRows(EVAL_PLAN, {
            busted: 6,
            paidDollars: 500,
            passed: 2,
        });
        const { diagnosticIssues } = engineCards(rows, {
            [EVAL_PLAN.serial]: {
                documented: documentedFigures({
                    attemptPassProbability: {
                        standardError: 0.01,
                        value: 1.5,
                    },
                }),
            },
        }).funnel;
        expect(diagnosticIssues).toEqual([
            {
                key: EVAL_PLAN.serial,
                plan: planName(EVAL_PLAN),
                text: 'This could not be calculated: one of the figures cannot be right.',
            },
        ]);
    });

    it('lists a tested stage without a noise verdict as unknown, never as within noise', () => {
        const rows = realizedCohortRows(EVAL_PLAN, {
            busted: 6,
            paidDollars: 500,
            passed: 2,
        });
        const { untestedWeaknesses } = engineCards(rows, {
            [EVAL_PLAN.serial]: { documented: documentedFigures() },
        }).funnel;
        const attemptCost = untestedWeaknesses.find((row) =>
            row.text.startsWith('Cost per attempt'),
        );
        expect(attemptCost?.text).toContain('per month');
        expect(attemptCost?.text).toContain('This can be luck.');
    });
});

describe('buildOverview payout timing card (PT-96 step 12, F-V27)', () => {
    it('builds the payout timing rows from the ledger with the sample thresholds', () => {
        const first = account(EVAL_PLAN, {
            fundedOn: '2026-06-01',
            label: 'First',
            purchasedOn: '2026-05-01',
            stage: AccountStage.Funded,
        });
        const second = account(EVAL_PLAN, {
            fundedOn: '2026-06-01',
            label: 'Second',
            purchasedOn: '2026-05-01',
            stage: AccountStage.Funded,
        });
        const { payoutTiming } = cardsOf({
            accounts: [first, second].map(overviewAccount),
            events: [
                purchased(first),
                event(first, AccountEventKind.EvalPassed, '2026-06-01'),
                purchased(second),
                event(second, AccountEventKind.EvalPassed, '2026-06-01'),
            ],
            payouts: [
                paidOnDay(first, '2026-06-21'),
                paidOnDay(first, '2026-07-05'),
                paidOnDay(second, '2026-07-01'),
            ],
        });
        const [row] = payoutTiming.rows;
        expect(row?.plan).toBe(planName(EVAL_PLAN));
        expect(row?.toFirstPayout.mean).toBe('25 days');
        expect(row?.toFirstPayout.n).toBe(2);
        expect(row?.betweenPayouts.mean).toBe('14 days');
        expect(row?.betweenPayouts.n).toBe(1);
    });
});

describe('buildOverview repeatability basis labels (PT-96 step 5, F-V4)', () => {
    it('names the net basis of the statistics and the payouts basis of the target share', () => {
        const { repeatability } = readyCards(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ).ledger,
        );
        expect(repeatability.basisNote).toBe(
            'Net per month over full months only. Every month counts equally; the figure on Today divides all money by all funded account months. Only the goal compares your payouts.',
        );
    });
});

function alertsWithStatements(
    statements: PortfolioRows['firmStatements'],
): readonly OverviewAlert[] {
    const rows = { ...paidAlphaRows(), firmStatements: statements };
    return readyAlerts(
        buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(rows),
        ).alerts,
    );
}

function copiedRows(): PortfolioRows {
    const owners = Array.from({ length: 3 }, (_, index) =>
        account(EVAL_PLAN, {
            fundedOn: '2025-06-01',
            label: `Copy ${String(index)}`,
            purchasedOn: '2025-05-01',
            stage: AccountStage.Funded,
        }),
    );
    return rowsOf({
        accounts: owners.map((owner) => ({
            ...overviewAccount(owner),
            copyGroupId: 'group-x',
        })),
        events: owners.flatMap((owner) => [
            purchased(owner),
            event(owner, AccountEventKind.EvalPassed, '2025-06-01'),
        ]),
        fees: owners.map((owner) =>
            fee(owner, FeeKind.EvalPurchase, 15_000, '2025-05-01'),
        ),
        payouts: owners.map((owner) =>
            payout(owner, 10_000, {
                netCents: 10_000,
                paidOn: '2025-07-15',
                requestedOn: '2025-07-10',
            }),
        ),
    });
}

function discountedRows(): PortfolioRows {
    const owners = Array.from({ length: 4 }, (_, index) =>
        account(EVAL_PLAN, {
            label: `Bust ${String(index)}`,
            purchasedOn: '2026-05-01',
            status: AccountStatus.Busted,
        }),
    );
    const list = feePrefillCents(EVAL_PLAN.plan, FeeKind.EvalPurchase);
    if (list === null) throw new Error('the plan has no list price');
    return rowsOf({
        accounts: owners.map(overviewAccount),
        events: owners.flatMap((owner) => [
            purchased(owner),
            event(owner, AccountEventKind.Busted, '2026-05-20'),
        ]),
        fees: owners.map((owner, index) =>
            fee(
                owner,
                FeeKind.EvalPurchase,
                index < 3 ? list : 8000,
                '2026-05-01',
            ),
        ),
    });
}

function engineAnswering(
    rows: PortfolioRows,
    figures: AccountFromStateFigures,
): OverviewEngine {
    const load = portfolioLoad(answered(rows));
    const outcomes = new Map<string, OverviewOutcome>();
    for (const request of overviewAccountRequestsOf(load, USER_ID, TODAY)) {
        const key = overviewRequestKey(request);
        outcomes.set(key, {
            key,
            kind: OverviewOutcomeKind.Succeeded,
            result: {
                figures,
                kind: OverviewRequestKind.AccountFromState,
            },
        });
    }
    return { ...uniformSlotEngine(null), outcomes };
}

function hubSetupOf(rows: PortfolioRows) {
    return hubPortfolioOf(OVERVIEW_TEXT, ACCOUNTS_TEXT, {
        accounts: rows.accounts,
        copyGroups: rows.copyGroups,
        decisions: rows.decisions,
        events: rows.events,
        fees: rows.fees,
        firmStatements: [],
        payouts: rows.payouts,
        rounds: [],
        rulebook: rows.rulebook,
        snapshots: rows.snapshots,
        today: TODAY,
        transfers: rows.transfers,
        userId: USER_ID,
    }).setup;
}

function ledgerOnlyOnlyRows(): PortfolioRows {
    const big = account(EVAL_PLAN, {
        accountSize: 150_000,
        label: 'Big',
        planLabel: 'Rapid 150K',
        planSerial: null,
        purchasedOn: '2026-09-01',
        stage: AccountStage.Funded,
        tracking: AccountTracking.LedgerOnly,
    });
    return rowsOf({
        accounts: [overviewAccount(big)],
        fees: [fee(big, FeeKind.EvalPurchase, 30_000, '2026-09-01')],
        rulebook: {
            ...DEFAULT_RULEBOOK,
            bankroll: {
                ...DEFAULT_RULEBOOK.bankroll,
                dailyAccountCapacity: 3,
            },
        },
    });
}

function lossDayRows() {
    const losing = evalWithTwoSnapshots('Losing eval', 600);
    return rowsOf({
        accounts: [losing.row],
        snapshots: [...losing.snapshots],
        transfers: [
            transfer(BankrollTransferKind.Deposit, 1_000_000, '2026-08-01'),
        ],
    });
}

function matureLedger(rows: PortfolioRows): PortfolioLedger {
    return PortfolioLedger.fromRows(USER_ID, {
        accounts: rows.accounts,
        events: rows.events,
        fees: rows.fees,
        payouts: rows.payouts,
    });
}

function paidOnDay(owner: LedgerAccountRow, paidOn: string): OverviewPayoutRow {
    return payout(owner, 50_000, {
        netCents: 50_000,
        paidOn,
        requestedOn: paidOn,
    });
}

function sampleThresholdsRulebook(minEvalAttempts: null | number) {
    return {
        ...DEFAULT_RULEBOOK,
        samples: { ...DEFAULT_RULEBOOK.samples, minEvalAttempts },
    };
}

function scaleRows(): PortfolioRows {
    const alpha = account(EVAL_PLAN, {
        label: 'Alpha',
        purchasedOn: '2026-06-01',
        status: AccountStatus.Closed,
    });
    return rowsOf({
        accounts: [overviewAccount(alpha)],
        events: [
            purchased(alpha),
            event(alpha, AccountEventKind.ClosedInactivity, '2026-07-01'),
        ],
        fees: [fee(alpha, FeeKind.EvalPurchase, 10_000, '2026-06-01')],
        payouts: [
            payout(alpha, 20_000, {
                netCents: 20_000,
                paidOn: '2026-07-01',
                requestedOn: '2026-06-25',
            }),
        ],
        rulebook: {
            ...DEFAULT_RULEBOOK,
            bankroll: {
                ...DEFAULT_RULEBOOK.bankroll,
                dailyAccountCapacity: 3,
            },
        },
    });
}

function twoRoundRows(): PortfolioRows {
    const atBudget = round(
        EVAL_PLAN,
        'Spring',
        '2026-05-01',
        RoundStatus.Open,
        {
            budgetCents: usdCents(15_000),
        },
    );
    const underBudget = round(
        EVAL_PLAN,
        'Summer',
        '2026-05-01',
        RoundStatus.Open,
        { budgetCents: usdCents(20_000) },
    );
    const spring = account(EVAL_PLAN, {
        label: 'Spring member',
        purchasedOn: '2026-06-01',
        roundId: atBudget.id,
    });
    const summer = account(EVAL_PLAN, {
        label: 'Summer member',
        purchasedOn: '2026-06-01',
        roundId: underBudget.id,
    });
    const members = [spring, summer];
    return rowsOf({
        accounts: members.map(overviewAccount),
        events: members.map((member) => purchased(member)),
        fees: members.map((member) =>
            fee(member, FeeKind.EvalPurchase, 15_000, '2026-06-01'),
        ),
        rounds: [atBudget, underBudget],
    });
}

function withFutureRows(): PortfolioRows {
    const rows = pinnedRows();
    const [alpha] = rows.accounts;
    if (alpha === undefined) throw new Error('expected an-account');
    return {
        ...rows,
        fees: [
            ...rows.fees,
            fee(alpha, FeeKind.Subscription, 5000, '2026-10-15'),
        ],
        payouts: [
            ...rows.payouts,
            payout(alpha, 70_000, {
                netCents: 70_000,
                paidOn: '2026-10-20',
                requestedOn: '2026-10-10',
            }),
        ],
    };
}

describe('the engine cards while the rulebook is missing', () => {
    it('fails the expected net, the projection and the expected net KPI with the rulebook as the cause once the rulebook cannot be loaded', () => {
        const built = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(multiSlotRows(), {
                [PortfolioSource.Rulebook]: unreadableRulebook(),
            }),
        );
        const cards = readyCards(built.ledger);
        expect(cards.expectedNet.status).toBe(ExpectedNetStatus.Failed);
        expect(cards.expectedNet.statusNote).toBe(
            'Not calculated: your rulebook could not be loaded.',
        );
        const projection = readyProjection(built.projection);
        expect(projection.status).toBe(ExpectedNetStatus.Failed);
        expect(projection.statusNote).toBe(
            'Not calculated: your rulebook could not be loaded.',
        );
        const kpi = kpiOf(built, OverviewKpiKind.ExpectedNet);
        expect(kpi.state).toBe(KpiState.Failed);
        expect(kpi.value).toBe(NOT_APPLICABLE);
        expect(kpi.detail).toBe('Your rulebook could not be loaded');
    });

    it('keeps the engine cards and the expected net KPI pending while the rulebook is still loading', () => {
        const built = buildOverview(
            OVERVIEW_TEXT,
            ACCOUNTS_TEXT,
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            inputs(multiSlotRows(), {
                [PortfolioSource.Rulebook]: { data: undefined, error: null },
            }),
        );
        const cards = readyCards(built.ledger);
        expect(cards.expectedNet.status).toBe(ExpectedNetStatus.Pending);
        expect(cards.expectedNet.statusNote).toBe(
            'Calculated once your rulebook is loaded.',
        );
        expect(readyProjection(built.projection).status).toBe(
            ExpectedNetStatus.Pending,
        );
        expect(kpiOf(built, OverviewKpiKind.ExpectedNet).state).toBe(
            KpiState.Pending,
        );
    });
});

describe('the KPI state of a figure that could not be computed', () => {
    it('marks the expected net KPI failed when the engine fails for a held plan', () => {
        const failed = engineCards(
            multiSlotRows(),
            {},
            'The background worker failed.',
        ).kpis.find((kpi) => kpi.kind === OverviewKpiKind.ExpectedNet);
        expect(failed?.state).toBe(KpiState.Failed);
    });

    it('marks the followed recommendations KPI failed when the decisions cannot be loaded', () => {
        const failed = kpiOf(
            pinnedModelWith({
                [PortfolioSource.Decisions]: {
                    data: undefined,
                    error: new Error('down'),
                },
            }),
            OverviewKpiKind.FollowedRecommendations,
        );
        expect(failed.state).toBe(KpiState.Failed);
    });

    it('keeps a KPI with no figure for an ordinary reason ready, not failed', () => {
        const none = kpiOf(
            buildOverview(
                OVERVIEW_TEXT,
                ACCOUNTS_TEXT,
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                pinnedFixture(),
            ),
            OverviewKpiKind.FollowedRecommendations,
        );
        expect(none.value).toBe(NOT_APPLICABLE);
        expect(none.state).toBe(KpiState.Ready);
    });
});

describe('buildOverview in Dutch', () => {
    it('writes the ledger-only notice for one account and for two', () => {
        expect(ledgerOnlyNoticeOf(['Een'])).toBe(
            '1 account heeft geen plan: Een. Het telt mee in het geld, niet in de cijfers per plan.',
        );
        expect(ledgerOnlyNoticeOf(['Een', 'Twee'])).toBe(
            '2 accounts hebben geen plan: Een, Twee. Ze tellen mee in het geld, niet in de cijfers per plan.',
        );
    });

    it('writes the realized horizon, the copy group bet and the key figures as whole sentences', () => {
        const model = dutchOverviewOf(exposureRows().rows);
        const cards = readyCards(model.ledger);
        expect(cards.attemptEconomics.disclosures[1]).toBe(
            'Een funded account telt mee zodra het is beëindigd of 365 dagen oud is.',
        );
        if (model.exposure.kind !== OverviewSectionStatus.Ready) {
            throw new Error('the exposure is not ready');
        }
        expect(plainSpaces(model.exposure.model.groups[0]?.note ?? '')).toBe(
            'Deze 2 accounts winnen en verliezen samen, dus je kunt op één dag $ 1.125 van de buffer van $ 1.125 verliezen.',
        );
        expect(
            cards.kpis.find((kpi) => kpi.kind === OverviewKpiKind.ExpectedNet)
                ?.detail,
        ).toBe('Wordt berekend');
    });

    it('names the sources that did not load', () => {
        const model = buildOverview(
            DUTCH_OVERVIEW_TEXT,
            DUTCH_ACCOUNTS_TEXT,
            DUTCH_ENGINE_TEXT,
            textIn(Locale.Dutch, 'propToolPages'),
            inputs(
                {},
                {
                    [PortfolioSource.Events]: FAILED_QUERY,
                    [PortfolioSource.Fees]: FAILED_QUERY,
                },
            ),
        );
        expect(model.exposure).toEqual({
            kind: OverviewSectionStatus.Failed,
            message:
                'Wat je op een dag kunt verliezen kon niet worden berekend: je gebeurtenissen en kosten zijn niet geladen.',
        });
    });
});

const FAILED_QUERY = { data: undefined, error: new Error('down') };

function dutchOverviewOf(rows: Partial<PortfolioRows>) {
    return buildOverview(
        DUTCH_OVERVIEW_TEXT,
        DUTCH_ACCOUNTS_TEXT,
        DUTCH_ENGINE_TEXT,
        textIn(Locale.Dutch, 'propToolPages'),
        inputs(rows),
    );
}

function ledgerOnlyNoticeOf(labels: readonly string[]) {
    const seats = labels.map((label) => ledgerOnlySeat(label));
    return readyCards(
        dutchOverviewOf({
            accounts: seats.map(overviewAccount),
            fees: seats.map((owner) =>
                fee(owner, FeeKind.EvalPurchase, 10_000, '2026-09-01'),
            ),
        }).ledger,
    ).notices.find(
        (notice) => notice.kind === OverviewNoticeKind.LedgerOnlyAccounts,
    )?.message;
}

function ledgerOnlySeat(label: string) {
    return account(EVAL_PLAN, {
        label,
        planLabel: 'Rapid 150K',
        planSerial: null,
        purchasedOn: '2026-09-01',
        stage: AccountStage.Funded,
        tracking: AccountTracking.LedgerOnly,
    });
}

function plainSpaces(text: string): string {
    return text.replaceAll('\u{A0}', ' ');
}
