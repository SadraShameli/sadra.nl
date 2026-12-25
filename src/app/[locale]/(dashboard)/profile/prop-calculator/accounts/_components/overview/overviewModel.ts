import { z } from 'zod';

import type {
    PropAccountRow,
    PropAccountSnapshotRow,
} from '~/server/db/schemas/prop';

import {
    payoutBlockReasonText,
    payoutWaitText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutPlannerModel';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import {
    type AccountFromStateFigures,
    type DocumentedRunFigures,
    overviewDocumentedRequestOf,
    overviewPlanOptInsOf,
    overviewPlanValueRequestsFor,
    type OverviewProjectionPlanInput,
    overviewProjectionRequestsFor,
    type OverviewRequest,
    OverviewRequestGroup,
    overviewRequestKey,
    OverviewRequestKind,
    overviewRequestsFor,
    type PayoutSizeOptimumFigures,
    type PlanValuesFigures,
    type PortfolioProjectionFigures,
    withPreviousAccount,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import { alertSubjectView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import {
    accountStateUnavailableText,
    exposureUnavailableText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountStateReasonText';
import {
    accountFromStateRequestOf,
    readinessBoardInputsOf,
    readinessOverridesOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/personalRuleOptions';
import {
    AccountTab,
    accountTabRoute,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/accountTabs';
import {
    PENDING_FIGURE,
    UNAVAILABLE_FIGURE,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import {
    periodTerminated,
    sentenceOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { errorMessage } from '~/lib/errorMessage';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import {
    type AccountAlert,
    AccountEventKind,
    type AccountExposure,
    accountsPartText,
    AccountStage,
    accountStageLabel,
    type AccountStateAccountRow,
    type AccountStateEntry,
    AccountStateKind,
    type AccountStateSnapshotRow,
    accountStatesOf,
    AccountStateUnavailableKind,
    type AccountStateUnavailableReason,
    type AlertAccountRow,
    type AlertContext,
    type AlertCopyGroupRow,
    type AlertDecisionRow,
    AlertEvaluator,
    type AlertEventRow,
    type AlertInputs,
    AlertKind,
    alertKindLabel,
    alertMessage,
    type AlertPayoutRow,
    type AlertRoundRow,
    type AlertSeverity,
    type AlertSnapshotRow,
    AlertSubjectKind,
    type AttemptThroughput,
    attemptThroughput,
    AVERAGE_DAYS_PER_MONTH,
    bustSplitByFirm,
    type CohortMultiple,
    compareText,
    type CopyGroupExposure,
    type CostAnalytics,
    costAnalytics,
    createAlertContext,
    type CushionBoardRow as CushionBoardEntry,
    cushionBoardOf,
    dayLossBasisNotes,
    dayLossBreakdown,
    dayLossShareOfContext,
    decisionAdherenceOf,
    DEFAULT_ALERT_RULES,
    DEFAULT_MIN_RATE_SAMPLES,
    describePlanOptIn,
    diversification,
    type Exposure,
    type ExposureEntry,
    exposureOf,
    ExposureUnavailableKind,
    type ExternalFirmName,
    FeeKind,
    feeReconciliation,
    type FirmConcentration,
    type FirmDiscountCapture,
    type FirmFunnel,
    type FirmKey,
    firmKeyId,
    FirmKeyKind,
    firmKeyLabel,
    firmKeyOf,
    type FirmPayoutCount,
    firmPayoutCountOrNull,
    firmPayoutCounts,
    type FirmProfitConcentration,
    firmProfitConcentrationOfContext,
    firmReconciliation,
    type FirmReconciliationEntry,
    type FirmReturn,
    firmReturns,
    type FirmShare,
    type FirmVerificationDate,
    fundedPayoutDistribution,
    fundedSlotCountsOf,
    fundingTotals,
    funnelDiagnostic,
    FunnelDiagnosticReason,
    FunnelStage,
    type FunnelStageDiagnosis,
    type FunnelStageFigures,
    hasUnreadablePersonalRules,
    heldPlanGroupsOf,
    isActiveAccount,
    isEndedStatus,
    isHeldAccount,
    isModeledAccount,
    IsoDateError,
    latestTwoSnapshots,
    type LedgerAccount,
    type LedgerAccountRow,
    type LedgerEventRow,
    type LedgerFeeRow,
    type LedgerFirmStatementRow,
    type LedgerPayoutRow,
    type LedgerRoundRow,
    ledgerTimeline,
    type LedgerTransferRow,
    LiveProximityCountStatus,
    LiveProximityStatus,
    liveTransitionProximity,
    measuredRebuyLagFromStats,
    minRateSamples,
    type ModeledFundedCost,
    type MonthlyCash,
    monthlyCash,
    type MonthlyStatement,
    monthlyStatement,
    type MonthlyStatementTargets,
    NO_ACCOUNT_STATES,
    NO_FIRM_PAYOUT_COUNTS,
    paidAmountInterval,
    paidPayoutCash,
    PAYOUT_COUNT_CAP,
    payoutMultiple,
    type PayoutReadinessBoard,
    payoutReadinessBoardOf,
    PayoutReadinessNotApplicableKind,
    PayoutReadinessRowKind,
    type PayoutsByAccountSize,
    type PayoutsByFirm,
    type PayoutsByStage,
    payoutsDebitedBetween,
    type PayoutSizeSnapshotBalance,
    type PayoutSizeStats,
    payoutSizeStats,
    type PayoutSizeStatsOptions,
    PayoutStatus,
    payoutTiming,
    type PlanAttemptEconomics,
    planCapUsage,
    type PlanCapUsage,
    type PlanGroup,
    PlanOptIn,
    planOptInField,
    type PooledCapPlanRow,
    pooledCapUsage,
    pooledEndedCohortMultiple,
    PortfolioLedger,
    portfolioRoi,
    purchaseCohorts,
    realizedAttemptEconomics,
    type RealizedNetPerSlot,
    realizedNetPerSlot,
    realizedOutcomes,
    realizedPayoutRates,
    RebuyLagBasis,
    rebuyLagDefault,
    repeatability,
    type RepeatabilityStats,
    replacementStats,
    roundCents,
    type RuleViolationKind,
    ruleViolationKindLabel,
    sampleAdequacy,
    type SampledEstimate,
    SampleKind,
    type SampleLevel,
    type SetupChecklist,
    setupChecklistOf,
    type SetupMissingItem,
    SetupMissingKind,
    SetupStep,
    type SetupStepResult,
    SetupStepStatus,
    signedUsdCentsText,
    type SingleDayTriggerFact,
    snapshotInputFrom,
    spendAndPayouts,
    stageFunnel,
    StaleSnapshotRule,
    type StatementMonth,
    summarizeCash,
    type TimelineEntry,
    TimelineEntryKind,
    trackedAccountOf,
    UNKNOWN_PERSONAL_CUSHION_NOTE,
    type UsdCents,
    usdCents,
    usdCentsFromDollars,
    usdCentsText,
    usdCentsToDollars,
    type ViolationSource,
    violationSourceLabel,
} from '~/lib/prop-accounts';
import {
    bankrollOf,
    pooledAttemptCostCentsOf,
    REALIZED_LOSS_RISK_SEED,
    type RealizedLossRisk,
    realizedLossRisk,
    roundBudgetStatus,
    scaleAtMeasuredMultiple,
    type ScaleAtMultiple,
    ScaleAtMultipleKind,
    TO_FIRST_PAYOUT_FALLBACK_DAYS,
} from '~/lib/prop-accounts/bankroll';
import {
    type NetCashBucket,
    tiltVarianceSplitOf,
    type ViolationStats,
    violationStatsOf,
} from '~/lib/prop-accounts/conduct';
import { type AccountsText } from '~/lib/prop-accounts/core';
import {
    CENTS_PER_DOLLAR,
    CumulativeAmountTrigger,
    dollars,
    findFirm,
    type FirmId,
    fraction,
    type LiveCushionPercent,
    type LiveTransitionTrigger,
    LiveTriggerKind,
    PayoutCountPerAccountTrigger,
    PayoutCountTotalTrigger,
    PayoutRequestPolicy,
    type PlanOptIns,
    type PolicyQuote,
    PolicyVerification,
    serializePlanId,
    TRADING_DAYS_PER_MONTH,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    type BankrollParameters,
    DEFAULT_RULEBOOK,
    DOCUMENTED_POLICY_TIMELINE_GAPS,
    documentedRuleLabel,
    type EnginePolicy,
    labelledAssumptionLines,
    type LifetimePayoutCapBasis,
    LiveTriggerCoverage,
    nominalBalanceOf,
    payoutPolicySensitivity,
    type PayoutPolicySensitivityPlanEntry,
    type PayoutPolicySensitivityRankedEntry,
    ReconstructedLiveKind,
    rulebookDeviation,
    type RulebookParameters,
    type SampleThresholds,
    StartBasis,
} from '~/lib/prop-calculator/advisor';
import {
    conversionEvPerAttempt,
    EconomicsReason,
    economicsReasonText,
    filledEvFormulaText,
    fundedProgressValue,
    fundedValueToAttemptCostLabel,
    independentBatches,
} from '~/lib/prop-calculator/economics';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { payoutDebitDayOf } from '~/lib/prop-calculator/firms';
import {
    type PortfolioTimelineResult,
    projectionAssumptionsText,
} from '~/lib/prop-calculator/portfolioTimeline';
import {
    type Estimate,
    isBeyondNoise,
    NoiseVerdict,
    noiseVerdict,
    percentile,
    type UncertainValue,
} from '~/lib/prop-calculator/stats';
import {
    type eventListSchema,
    type ledgerListSchema,
    MAX_EVENT_LIST_YEARS,
} from '~/lib/schemas/propAccounts';
import { routes } from '~/lib/site/routes';

import {
    type AccountFromStateView,
    accountFromStateViewOf,
    evalValueLossDollarsOf,
    previousAccountOf,
} from './accountFromStateModel';
import { type AlertAction, alertActionOf } from './alertAction';
import {
    type EngineSlot,
    EngineSlotKind,
    engineSlotOf,
    failureReasonOf,
    groupFailureOf,
    type SlotEngine,
    uniformSlotEngine,
} from './engineSlot';
import { overviewSectionHref, OverviewSectionId } from './overviewSections';
import { type OverviewText } from './OverviewText';
import {
    type PayoutTimingCardModel,
    payoutTimingCardOf,
} from './payoutTimingModel';
import {
    estimateCurrency,
    estimatePercent,
    formatTrials,
} from './uncertainText';

export enum BankrollLossRiskKind {
    Ready = 'ready',
    Unavailable = 'unavailable',
}

export enum ExpectedNetStatus {
    Failed = 'failed',
    NoPlans = 'no-plans',
    Pending = 'pending',
    Ready = 'ready',
}

export enum FunnelCohortStage {
    FirstPayout = 'firstPayout',
    Funded = 'funded',
    MovedLive = 'movedLive',
    Passed = 'passed',
    Purchased = 'purchased',
}

export enum KpiState {
    Failed = 'failed',
    Pending = 'pending',
    Ready = 'ready',
}

export enum OverviewKpiKind {
    AveragePayout = 'average-payout',
    ExpectedNet = 'expected-net',
    FollowedRecommendations = 'followed-recommendations',
    Net = 'net',
    PayoutsReceived = 'payouts-received',
    RealizedNetPerSlot = 'realized-net-per-slot',
    Roi = 'roi',
    Spend = 'spend',
    TotalFunding = 'total-funding',
    WorstDay = 'worst-day',
}

export enum OverviewNoticeKind {
    CorruptTags = 'corrupt-tags',
    EventWindow = 'event-window',
    LedgerOnlyAccounts = 'ledger-only-accounts',
    ReadIssues = 'read-issues',
    RejectedEvents = 'rejected-events',
    TimelineMismatch = 'timeline-mismatch',
    UnallocatedNet = 'unallocated-net',
    UndatedPaidPayouts = 'undated-paid-payouts',
    UnmatchedRows = 'unmatched-rows',
    UnmeasuredSlots = 'unmeasured-slots',
    UnresolvedAccounts = 'unresolved-accounts',
}

export enum OverviewSectionStatus {
    Failed = 'failed',
    Pending = 'pending',
    Ready = 'ready',
}

export enum PayoutBalanceBandKey {
    AboveCushion = 'above-cushion',
    LowBalance = 'low-balance',
    NoSnapshot = 'no-snapshot',
}

export enum PooledCapScope {
    CapScopeUnverified = 'cap-scope-unverified',
    PerPlan = 'per-plan',
    SharedPool = 'shared-pool',
}

export enum PortfolioSource {
    Accounts = 'accounts',
    CopyGroups = 'copyGroups',
    Decisions = 'decisions',
    Events = 'events',
    Fees = 'fees',
    FirmStatements = 'firmStatements',
    Payouts = 'payouts',
    Rounds = 'rounds',
    Rulebook = 'rulebook',
    Snapshots = 'snapshots',
    Transfers = 'transfers',
    Violations = 'violations',
}

export enum SetupRowStatus {
    Done = 'done',
    Failed = 'failed',
    Missing = 'missing',
    NotApplicable = 'not-applicable',
    NotChecked = 'not-checked',
}

export interface AttemptEconomicsCardModel {
    readonly disclosures: readonly string[];
    readonly horizonDays: number;
    readonly rateNote: string;
    readonly rows: readonly AttemptEconomicsRow[];
}

export interface AttemptThroughputCardModel {
    readonly countingNote: string;
    readonly meanPerActiveFirmPerMonth: null | string;
    readonly meanPerMonth: string;
    readonly months: readonly AttemptThroughputMonthRow[];
    readonly perFirm: readonly FirmAttemptThroughputRow[];
}

export interface BankrollCardModel {
    readonly available: string;
    readonly deposits: string;
    readonly lossRisk: BankrollLossRiskModel;
    readonly moneyWeightedReturn: string;
    readonly reinvestedPayouts: string;
    readonly scale: ScaleAtMultipleModel;
    readonly scaleInputs: BankrollScaleInputs;
    readonly undatedPaidPayoutsCaveat: null | string;
    readonly withdrawals: string;
}

export interface BankrollScaleInputs {
    readonly capacityFillCents: null | number;
    readonly cohortMultiple: CohortMultiple | null;
    readonly planLimitCents: null | number;
    readonly sampleThresholds: SampleThresholds;
}

export interface CostCardModel {
    readonly byAccountSize: readonly SizeCostRow[];
    readonly byFirm: readonly FirmAmountRow[];
    readonly byFirmAttemptCost: readonly FirmAttemptCostRow[];
    readonly byKind: readonly FeeKindAmountRow[];
    readonly disclosures: readonly string[];
    readonly discountsByFirm: readonly FirmDiscountRow[];
    readonly discountsNote: null | string;
    readonly perPlan: readonly PlanCostRow[];
}

export interface CushionBoardCardModel {
    readonly disclosure: string;
    readonly rows: readonly CushionBoardRow[];
    readonly unavailable: readonly UnavailableAccountRow[];
}

export interface DiversificationCardModel {
    readonly funding: readonly FirmShareRow[];
    readonly payouts: readonly FirmShareRow[];
}

export interface EvSourcesCardModel {
    readonly accounts: readonly EvSourceAccountRow[];
    readonly disclosures: readonly string[];
    readonly heldLabel: string;
    readonly liveTransferNotes: readonly string[];
    readonly plans: readonly EvSourcePlanRow[];
}

export interface ExpectedNetCardModel {
    readonly disclosures: readonly string[];
    readonly refused: readonly ExpectedNetRefusal[];
    readonly rows: readonly ExpectedNetRow[];
    readonly status: ExpectedNetStatus;
    readonly statusNote: null | string;
}

export interface ExposureCardModel {
    readonly accounts: readonly ExposureAccountRow[];
    readonly disclosures: readonly string[];
    readonly groups: readonly ExposureGroupRow[];
    readonly unavailable: readonly UnavailableAccountRow[];
}

export interface FirmReturnsCardModel {
    readonly rows: readonly FirmReturnRow[];
}

export interface FirmShareRow extends FirmAmountRow {
    readonly share: string;
    readonly sortValues: SortValues<'amount' | 'share'>;
}

export interface FundedPayoutsCardModel {
    readonly disclosures: readonly string[];
    readonly horizonDays: number;
    readonly payoutCountCap: number;
    readonly rows: readonly FundedPayoutsRow[];
}

export interface FunnelCardModel {
    readonly biggestWeakness: string;
    readonly diagnosticIssues: readonly FunnelWeaknessRow[];
    readonly disclosures: readonly string[];
    readonly rows: readonly FunnelRow[];
    readonly stageDollars: readonly FunnelStageDollarsRow[];
    readonly unresolvedNote: null | string;
    readonly untestedWeaknesses: readonly FunnelWeaknessRow[];
    readonly weaknesses: readonly FunnelWeaknessRow[];
}

export interface HubPortfolio {
    readonly alertCount: number;
    readonly setup: null | SetupChecklistCardModel;
}

export interface HubPortfolioInputs {
    readonly accounts: readonly OverviewAccountRow[];
    readonly copyGroups: readonly AlertCopyGroupRow[];
    readonly decisions: readonly OverviewDecisionRow[];
    readonly events: readonly LedgerEventRow[] | undefined;
    readonly fees: readonly LedgerFeeRow[];
    readonly firmStatements: readonly LedgerFirmStatementRow[];
    readonly payouts: readonly OverviewPayoutRow[];
    readonly rounds: readonly LedgerRoundRow[];
    readonly rulebook: RulebookParameters;
    readonly snapshots: readonly OverviewSnapshotRow[];
    readonly today: string;
    readonly transfers: readonly LedgerTransferRow[];
    readonly userId: string;
}

export interface LiveProximityCardModel {
    readonly accounts: readonly LiveProximityAccountRow[];
    readonly disclosure: string;
    readonly firms: readonly LiveProximityFirmRow[];
    readonly openFundedAccounts: number;
    readonly singleDayFacts: readonly SingleDayFactRow[];
    readonly unlistedNote: null | string;
    readonly unmeasuredNote: null | string;
}

export interface NextPayoutCardModel {
    readonly disclosures: readonly string[];
    readonly rows: readonly NextPayoutCardRow[];
    readonly statusNote: null | string;
}

export interface NextPayoutCardRow {
    readonly accountId: string;
    readonly label: string;
    readonly plan: string;
    readonly view: AccountFromStateView;
}

export interface OutcomesCardModel {
    readonly disclosures: readonly string[];
    readonly rateNote: string;
    readonly rows: readonly OutcomesRow[];
}

export type OverviewAccountRow = AlertAccountRow &
    LedgerAccountRow &
    Pick<
        PropAccountRow,
        'dashboardConvention' | 'firstFundedTradeOn' | 'liveStartBalanceCents'
    > & {
        readonly hasCorruptTags?: boolean;
        readonly personalRules?: null | PropAccountRow['personalRules'];
    };

export interface OverviewAlert {
    readonly action: AlertAction;
    readonly disclosures: readonly string[];
    readonly href: null | ReturnType<
        typeof routes.propCalculator.accounts.detail
    >;
    readonly key: string;
    readonly kind: AlertKind;
    readonly kindLabel: string;
    readonly message: string;
    readonly severity: AlertSeverity;
    readonly subjectLabel: null | string;
}

export type OverviewAlerts =
    | OverviewSectionGap
    | {
          readonly accountStatesCaveat: null | string;
          readonly alerts: readonly OverviewAlert[];
          readonly kind: OverviewSectionStatus.Ready;
      };

export type OverviewDecisionRow = AlertDecisionRow;

export type OverviewEngine = SlotEngine;

export type OverviewExposure =
    | OverviewSectionGap
    | {
          readonly kind: OverviewSectionStatus.Ready;
          readonly model: ExposureCardModel;
      };

export interface OverviewInputs {
    readonly engine?: OverviewEngine;
    readonly externalFirms: readonly ExternalFirmName[];
    readonly load: PortfolioLoad;
    readonly today: string;
    readonly userId: string;
}

export interface OverviewKpi {
    readonly detail: null | string;
    readonly kind: OverviewKpiKind;
    readonly label: string;
    readonly note: null | string;
    readonly state: KpiState;
    readonly value: string;
}

export type OverviewLedger =
    | (OverviewLedgerCards & { readonly kind: OverviewSectionStatus.Ready })
    | OverviewSectionGap;

export interface OverviewLedgerCards {
    readonly attemptEconomics: AttemptEconomicsCardModel;
    readonly attemptThroughput: AttemptThroughputCardModel;
    readonly bankroll: BankrollCardModel;
    readonly cost: CostCardModel;
    readonly diversification: DiversificationCardModel;
    readonly expectedNet: ExpectedNetCardModel;
    readonly firmReturns: FirmReturnsCardModel;
    readonly fundedPayouts: FundedPayoutsCardModel;
    readonly funnel: FunnelCardModel;
    readonly kpis: readonly OverviewKpi[];
    readonly liveProximity: LiveProximityCardModel;
    readonly notices: readonly OverviewNotice[];
    readonly outcomes: OutcomesCardModel;
    readonly payoutSizes: PayoutSizesCardModel;
    readonly payoutTiming: PayoutTimingCardModel;
    readonly pooledCaps: PooledCapCardModel;
    readonly repeatability: RepeatabilityCardModel;
    readonly replacement: ReplacementCardModel;
    readonly statement: StatementCardModel;
    readonly tiltVariance: TiltVarianceCardModel;
    readonly timeline: TimelineCardModel;
}

export interface OverviewModel {
    readonly alerts: OverviewAlerts;
    readonly boards: OverviewBoards;
    readonly concentration: OverviewConcentration;
    readonly evSources: OverviewEvSources;
    readonly exposure: OverviewExposure;
    readonly hasAccounts: boolean;
    readonly ledger: OverviewLedger;
    readonly nextPayout: OverviewNextPayout;
    readonly projection: OverviewProjection;
    readonly setup: OverviewSetup;
    readonly violations: OverviewViolations;
}

export type OverviewNextPayout =
    | OverviewSectionGap
    | {
          readonly kind: OverviewSectionStatus.Ready;
          readonly model: NextPayoutCardModel;
      };

export interface OverviewNotice {
    readonly kind: OverviewNoticeKind;
    readonly message: string;
}

export type OverviewPayoutRow = AlertPayoutRow & LedgerPayoutRow;

export type OverviewProjection =
    | OverviewSectionGap
    | {
          readonly kind: OverviewSectionStatus.Ready;
          readonly model: ProjectionCardModel;
      };

export type OverviewSetup =
    | OverviewSectionGap
    | {
          readonly kind: OverviewSectionStatus.Ready;
          readonly model: SetupChecklistCardModel;
      };

export type OverviewSnapshotRow = AlertSnapshotRow &
    Pick<
        PropAccountSnapshotRow,
        | 'balanceAtLastPayoutCents'
        | 'balanceCents'
        | 'cycleBestDayProfitCents'
        | 'dashboardFloorCents'
        | 'evalBestDayProfitCents'
        | 'floorAtLastPayoutCents'
        | 'highestEodBalanceCents'
        | 'highestIntradayBalanceCents'
        | 'lastPayoutOn'
        | 'qualifyingDaysSinceLastPayout'
        | 'userId'
    >;

export interface OverviewViolationRow {
    readonly accountId: string;
    readonly costCents: null | UsdCents;
    readonly kind: RuleViolationKind;
    readonly occurredOn: string;
    readonly source: ViolationSource;
}

export type OverviewViolations =
    | OverviewSectionGap
    | {
          readonly kind: OverviewSectionStatus.Ready;
          readonly model: ViolationsCardModel;
      };

export interface PayoutSizesCardModel {
    readonly byAccountSize: readonly PayoutSizeGroupRow[];
    readonly byBalance: readonly PayoutSizeBalanceRow[];
    readonly byFirm: readonly PayoutSizeFirmRow[];
    readonly byStage: readonly PayoutSizeStageRow[];
    readonly count: number;
    readonly disclosures: readonly string[];
    readonly grossOnlyPayouts: number;
    readonly lowBalanceCount: number;
    readonly mean: string;
    readonly meanCaption: string;
    readonly median: string;
    readonly p10: string;
    readonly p90: string;
    readonly sizesDollars: readonly number[];
}

export interface PooledCapCardModel {
    readonly countingNote: string;
    readonly householdNote: null | string;
    readonly leftOutNote: null | string;
    readonly rows: readonly PooledCapRow[];
    readonly scopeNote: null | string;
}

export interface PortfolioLoad {
    readonly accounts: SectionLoad<readonly OverviewAccountRow[]>;
    readonly alerts: SectionLoad<AlertRows>;
    readonly bankrollParameters: BankrollParameters;
    readonly checks: SectionLoad<PortfolioCheckRows>;
    readonly decisions: SectionLoad<readonly OverviewDecisionRow[]>;
    readonly failures: readonly PortfolioLoadIssue[];
    readonly ledger: SectionLoad<LedgerRows>;
    readonly retainedCushionCents: null | UsdCents;
    readonly rulebook: null | RulebookParameters;
    readonly sampleThresholds: SampleThresholds;
    readonly stale: readonly PortfolioLoadIssue[];
    readonly statementTargets: MonthlyStatementTargets;
    readonly violations: SectionLoad<readonly OverviewViolationRow[]>;
}

export interface PortfolioLoadIssue {
    readonly error: string;
    readonly source: PortfolioSource;
}

export type PortfolioQueries = {
    readonly [Source in CheckPortfolioSource]?: PortfolioQuery<
        PortfolioRows[Source]
    >;
} & {
    readonly [Source in RequiredPortfolioSource]: PortfolioQuery<
        PortfolioRows[Source]
    >;
};

export interface PortfolioRows {
    readonly [PortfolioSource.Accounts]: readonly OverviewAccountRow[];
    readonly [PortfolioSource.CopyGroups]: readonly AlertCopyGroupRow[];
    readonly [PortfolioSource.Decisions]: readonly OverviewDecisionRow[];
    readonly [PortfolioSource.Events]: readonly LedgerEventRow[];
    readonly [PortfolioSource.Fees]: readonly LedgerFeeRow[];
    readonly [PortfolioSource.FirmStatements]: readonly LedgerFirmStatementRow[];
    readonly [PortfolioSource.Payouts]: readonly OverviewPayoutRow[];
    readonly [PortfolioSource.Rounds]: readonly LedgerRoundRow[];
    readonly [PortfolioSource.Rulebook]: RulebookParameters;
    readonly [PortfolioSource.Snapshots]: readonly OverviewSnapshotRow[];
    readonly [PortfolioSource.Transfers]: readonly LedgerTransferRow[];
    readonly [PortfolioSource.Violations]: readonly OverviewViolationRow[];
}

export interface ProfitConcentrationCardModel {
    readonly caveats: readonly string[];
    readonly disclosures: readonly string[];
    readonly rows: readonly ProfitConcentrationRow[];
    readonly thresholdNote: string;
}

export interface ProjectionCardModel {
    readonly disclosures: readonly string[];
    readonly refused: readonly ProjectionRefusal[];
    readonly rows: readonly ProjectionRow[];
    readonly status: ExpectedNetStatus;
    readonly statusNote: null | string;
}

export interface ProjectionRow {
    readonly accounts: string;
    readonly assumptions: null | string;
    readonly breakEvenMonth: string;
    readonly finalNet: ProjectionFinalNet;
    readonly finalPayoutMedian: string;
    readonly finalSpendMedian: string;
    readonly key: string;
    readonly labels: ProjectionLabels;
    readonly notHonoured: readonly string[];
    readonly plan: string;
    readonly probabilityEverPositive: string;
    readonly probabilityFinalNetNegative: string;
    readonly result: null | PortfolioTimelineResult;
    readonly sortValues: SortValues<
        | 'accounts'
        | 'breakEvenMonth'
        | 'finalNetP10'
        | 'finalNetP50'
        | 'finalNetP90'
        | 'finalPayoutMedian'
        | 'finalSpendMedian'
        | 'probabilityEverPositive'
        | 'probabilityFinalNetNegative'
    >;
}

export interface PurchaseCohortRow {
    readonly endedAccounts: string;
    readonly inProgressCount: string;
    readonly key: string;
    readonly month: string;
    readonly payouts: string;
    readonly realizedMultiple: string;
    readonly spend: string;
    readonly toDateMultiple: string;
}

export interface ReadinessBoardCardModel {
    readonly disclosure: string;
    readonly liveAccounts: readonly string[];
    readonly liveAccountsWithoutRules: readonly string[];
    readonly notFundedCount: number;
    readonly rows: readonly ReadinessRow[];
    readonly unavailable: readonly UnavailableAccountRow[];
}

export interface RepeatabilityCardModel {
    readonly basisNote: string;
    readonly overall: null | RepeatabilityStatsRow;
    readonly perSlot: null | RepeatabilityStatsRow;
}

export interface ReplacementCardModel {
    readonly rows: readonly ReplacementRow[];
}

export type ScaleAtMultipleModel =
    | {
          readonly budget: string;
          readonly budgetLabel: string;
          readonly cappedNote: null | string;
          readonly hasInterval: boolean;
          readonly intervalLower: string;
          readonly intervalUpper: string;
          readonly kind: ScaleAtMultipleKind.Available;
          readonly multiple: string;
          readonly n: number;
          readonly projected: string;
          readonly projectionLabel: string;
          readonly sampleLevel: null | SampleLevel;
      }
    | {
          readonly kind: ScaleAtMultipleKind.Unavailable;
          readonly reason: string;
      };

export interface SetupChecklistCardModel {
    readonly doneCount: number;
    readonly isComplete: boolean;
    readonly isCounting: boolean;
    readonly steps: readonly SetupStepRow[];
    readonly totalSteps: number;
}

export interface SetupEngineState {
    readonly expectedValueFailure: null | string;
    readonly isCounting: boolean;
}

export interface StatementCardModel {
    readonly caveat: string;
    readonly chart: readonly StatementChartPoint[];
    readonly months: readonly StatementRow[];
    readonly purchaseCohorts: readonly PurchaseCohortRow[];
    readonly targetDollars: null | number;
}

export interface StatementChartPoint {
    readonly month: string;
    readonly payouts: number;
    readonly spend: number;
}

export interface TiltVarianceCardModel {
    readonly disclosure: string;
    readonly droppedNote: null | string;
    readonly rows: readonly TiltVarianceCardRow[];
    readonly unpricedNote: null | string;
}

export interface TimelineCardModel {
    readonly entries: readonly TimelineRow[];
}

export interface ViolationsCardModel {
    readonly disclosures: readonly string[];
    readonly netCost: string;
    readonly netCostShareOfNetCash: null | string;
    readonly rows: readonly ViolationRow[];
}

interface AttemptEconomicsRow {
    readonly attemptCost: string;
    readonly attempts: string;
    readonly averagePayout: string;
    readonly breakevenPassRate: string;
    readonly formula: string;
    readonly fundedValue: string;
    readonly fundedValueToAttemptCost: string;
    readonly key: string;
    readonly marginAboveBreakeven: string;
    readonly modeledEvPerAttempt: string;
    readonly modeledFundedValue: string;
    readonly modeledPassRate: string;
    readonly modeledPayoutRate: string;
    readonly modeledPayoutsPerPaidFunded: string;
    readonly modeledUnavailableReason: null | string;
    readonly passRate: string;
    readonly payoutRate: string;
    readonly payoutsPerPaidFunded: string;
    readonly plan: string;
    readonly realizedEvPerAttempt: string;
    readonly sortValues: SortValues<
        | 'attemptCost'
        | 'attempts'
        | 'averagePayout'
        | 'breakevenPassRate'
        | 'fundedValue'
        | 'fundedValueToAttemptCost'
        | 'marginAboveBreakeven'
        | 'modeledEvPerAttempt'
        | 'modeledFundedValue'
        | 'modeledPassRate'
        | 'modeledPayoutRate'
        | 'modeledPayoutsPerPaidFunded'
        | 'passRate'
        | 'payoutRate'
        | 'payoutsPerPaidFunded'
        | 'realizedEvPerAttempt'
    >;
}

interface AttemptThroughputMonthRow {
    readonly attempts: string;
    readonly key: string;
    readonly month: string;
}

type BankrollLossRiskModel =
    | {
          readonly attemptPays: string;
          readonly attemptsAtBankroll: null | string;
          readonly batchLoss: string;
          readonly kind: BankrollLossRiskKind.Ready;
          readonly minimumBudget: string;
          readonly minimumBudgetNote: null | string;
          readonly noPayout: string;
          readonly sampleNote: string;
      }
    | {
          readonly kind: BankrollLossRiskKind.Unavailable;
          readonly reason: string;
      };

type CheckPortfolioSource =
    PortfolioSource.FirmStatements | PortfolioSource.Rounds;

interface CushionBoardRow {
    readonly account: string;
    readonly asOf: string;
    readonly basis: string;
    readonly cushion: string;
    readonly floor: string;
    readonly key: string;
    readonly lossesLeft: string;
}

interface EvSourceAccountRow {
    readonly account: string;
    readonly freshFundedValue: string;
    readonly heldInFundedProgress: string;
    readonly key: string;
    readonly plan: string;
    readonly sortValues: SortValues<
        'freshFundedValue' | 'heldInFundedProgress' | 'valueNow'
    >;
    readonly valueNow: string;
}

interface EvSourcePlanRow {
    readonly attemptCost: string;
    readonly freshFundedValue: string;
    readonly key: string;
    readonly modeledConversionEv: string;
    readonly passRate: string;
    readonly plan: string;
    readonly realizedConversionEv: string;
    readonly sortValues: SortValues<
        | 'attemptCost'
        | 'freshFundedValue'
        | 'modeledConversionEv'
        | 'passRate'
        | 'realizedConversionEv'
    >;
}

interface ExpectedNetFigure {
    readonly creditFree: string;
    readonly creditInclusive: string;
    readonly requestSize: string;
    readonly sortValues: SortValues<
        'creditFree' | 'creditInclusive' | 'requestSize' | 'totalCreditFree'
    >;
    readonly totalCreditFree: string;
}

interface ExpectedNetLabels {
    readonly creditBasis: string;
    readonly lifetimeCapBasis: string;
    readonly payoutPolicy: string;
    readonly retainedCushion: string;
    readonly startBasis: string;
    readonly trials: string;
}

interface ExpectedNetRefusal {
    readonly key: string;
    readonly plan: string;
    readonly reason: string;
    readonly run: string;
}

interface ExpectedNetRow {
    readonly activeSlots: string;
    readonly documented: ExpectedNetFigure;
    readonly key: string;
    readonly labels: ExpectedNetLabels;
    readonly liveTransferNotes: readonly string[];
    readonly optimum: ExpectedNetFigure;
    readonly plan: string;
    readonly policySensitiveNote: null | string;
    readonly rankDocumented: string;
    readonly rankOptimum: string;
    readonly sortValues: SortValues<
        'activeSlots' | 'rankDocumented' | 'rankOptimum'
    >;
}

interface ExposureAccountRow {
    readonly account: string;
    readonly cushion: string;
    readonly firstTradeRisk: string;
    readonly key: string;
    readonly maxDailyLoss: string;
    readonly shareOfCushionAtRisk: string;
    readonly sortValues: SortValues<
        | 'cushion'
        | 'firstTradeRisk'
        | 'losingTradesLeft'
        | 'maxDailyLoss'
        | 'shareOfCushionAtRisk'
    >;
}

interface ExposureGroupRow {
    readonly accounts: string;
    readonly group: string;
    readonly key: string;
    readonly maxDailyLoss: string;
    readonly note: string;
    readonly shareOfCushionAtRisk: string;
    readonly sortValues: SortValues<
        'maxDailyLoss' | 'shareOfCushionAtRisk' | 'totalCushion'
    >;
    readonly totalCushion: string;
}

interface FeeKindAmountRow {
    readonly amount: string;
    readonly key: FeeKind;
    readonly kind: string;
    readonly sortValues: SortValues<'amount'>;
}

interface FirmAmountRow {
    readonly amount: string;
    readonly firm: string;
    readonly key: string;
    readonly sortValues: SortValues<'amount'>;
}

interface FirmAttemptCostRow {
    readonly attempts: string;
    readonly attemptsSampleLevel: null | SampleLevel;
    readonly costPerAttempt: string;
    readonly firm: string;
    readonly impliedAttempts: string;
    readonly key: string;
    readonly retryFeeAttempts: string;
    readonly sortValues: SortValues<
        'attempts' | 'costPerAttempt' | 'impliedAttempts' | 'retryFeeAttempts'
    >;
}

interface FirmAttemptThroughputRow {
    readonly firm: string;
    readonly key: string;
    readonly meanPerMonth: string;
    readonly months: readonly AttemptThroughputMonthRow[];
    readonly sortValues: SortValues<'meanPerMonth'>;
}

interface FirmDiscountRow {
    readonly discount: string;
    readonly feesChecked: string;
    readonly firm: string;
    readonly key: string;
    readonly sortValues: SortValues<'discount' | 'feesChecked'>;
}

interface FirmReturnRow {
    readonly accounts: string;
    readonly accountsWithPayout: string;
    readonly attempts: string;
    readonly attemptsSampleLevel: null | SampleLevel;
    readonly coverageNote: null | string;
    readonly firm: string;
    readonly firstPayoutOn: string;
    readonly fundedAccounts: string;
    readonly fundedSampleLevel: null | SampleLevel;
    readonly key: string;
    readonly lastPayoutOn: string;
    readonly multiple: string;
    readonly net: string;
    readonly payouts: string;
    readonly sortValues: FirmReturnSortValues;
    readonly spend: string;
    readonly verdict: string;
}

interface FirmReturnSortValues {
    readonly accountsWithPayout: number;
    readonly attempts: number;
    readonly firstPayoutOn: null | string;
    readonly fundedAccounts: number;
    readonly lastPayoutOn: null | string;
    readonly multiple: null | number;
    readonly net: number;
    readonly payouts: number;
    readonly spend: number;
}

interface FundedPayoutsRow {
    readonly counts: readonly string[];
    readonly fundedValueFlag: null | string;
    readonly isModeledPending: boolean;
    readonly key: string;
    readonly modeledCounts: null | readonly string[];
    readonly modeledFundedValue: string;
    readonly modeledProbabilities: null | readonly number[];
    readonly modeledUnavailableReason: null | string;
    readonly openAccounts: string;
    readonly plan: string;
    readonly realizedFundedValue: string;
    readonly realizedProbabilities: readonly number[];
    readonly sortValues: SortValues<
        'modeledFundedValue' | 'realizedFundedValue'
    >;
}

interface FunnelRow {
    readonly fees: string;
    readonly firm: string;
    readonly firstPayout: string;
    readonly funded: string;
    readonly key: string;
    readonly movedLive: string;
    readonly net: string;
    readonly netPayouts: string;
    readonly passed: string;
    readonly payoutRate: string;
    readonly purchased: string;
    readonly sortValues: SortValues<
        | 'fees'
        | 'firstPayout'
        | 'funded'
        | 'movedLive'
        | 'net'
        | 'netPayouts'
        | 'passed'
        | 'payoutRate'
        | 'purchased'
        | 'structuralBusts'
        | 'unknownBusts'
        | 'withinPlanBusts'
    >;
    readonly structuralBusts: string;
    readonly unknownBusts: string;
    readonly withinPlanBusts: string;
}

interface FunnelStageDollars {
    readonly fees: string;
    readonly net: string;
    readonly netPayouts: string;
    readonly sortValues: SortValues<'fees' | 'net' | 'netPayouts'>;
}

interface FunnelStageDollarsRow {
    readonly firm: string;
    readonly key: string;
    readonly stages: Readonly<
        Record<FunnelCohortStage, FunnelStageDollars | null>
    >;
}

interface FunnelWeaknessAnalysis {
    readonly issues: readonly FunnelWeaknessRow[];
    readonly rows: readonly FunnelWeaknessRow[];
    readonly untested: readonly UntestedFunnelGap[];
    readonly untestedRows: readonly FunnelWeaknessRow[];
}

interface FunnelWeaknessRow {
    readonly key: string;
    readonly plan: string;
    readonly text: string;
}

interface LiveProximityAccountRow {
    readonly account: string;
    readonly key: string;
    readonly paidPayouts: string;
    readonly plan: string;
    readonly remaining: string;
    readonly requestedPayouts: string;
    readonly sortValues: SortValues<
        'paidPayouts' | 'remaining' | 'requestedPayouts' | 'trigger'
    >;
    readonly sourceText: string;
    readonly trigger: string;
}

interface LiveProximityFirmRow {
    readonly firm: string;
    readonly isVerified: boolean;
    readonly key: string;
    readonly paidSinceLastLive: string;
    readonly remaining: string;
    readonly requestedSinceLastLive: string;
    readonly since: string;
    readonly sinceOn: null | string;
    readonly sortValues: SortValues<
        'paidSinceLastLive' | 'remaining' | 'requestedSinceLastLive' | 'trigger'
    >;
    readonly sourceText: string;
    readonly trigger: string;
}

interface OutcomesRow {
    readonly fundedSurvival: string;
    readonly fundedSurvivalCounts: string;
    readonly key: string;
    readonly modeledFundedSurvival: string;
    readonly modeledPassRate: string;
    readonly modeledSessionsToFunded: string;
    readonly openFunded: string;
    readonly passRate: string;
    readonly passRateCounts: string;
    readonly plan: string;
    readonly sessionsToFunded: string;
    readonly sortValues: SortValues<
        | 'fundedSurvival'
        | 'modeledFundedSurvival'
        | 'modeledPassRate'
        | 'modeledSessionsToFunded'
        | 'openFunded'
        | 'passRate'
        | 'sessionsToFunded'
    >;
}

type OverviewBoards =
    | OverviewSectionGap
    | {
          readonly cushion: CushionBoardCardModel;
          readonly kind: OverviewSectionStatus.Ready;
          readonly readiness: ReadinessBoardCardModel;
      };

type OverviewConcentration =
    | OverviewSectionGap
    | {
          readonly kind: OverviewSectionStatus.Ready;
          readonly model: ProfitConcentrationCardModel;
      };

type OverviewEvSources =
    | OverviewSectionGap
    | {
          readonly kind: OverviewSectionStatus.Ready;
          readonly model: EvSourcesCardModel;
      };

interface PayoutSizeBalanceRow {
    readonly count: string;
    readonly key: PayoutBalanceBandKey;
    readonly label: string;
    readonly mean: string;
    readonly median: string;
}

interface PayoutSizeFirmRow {
    readonly count: string;
    readonly firm: string;
    readonly key: string;
    readonly mean: string;
    readonly sortValues: SortValues<'count' | 'mean'>;
}

interface PayoutSizeGroupRow {
    readonly accountSize: string;
    readonly count: string;
    readonly key: string;
    readonly mean: string;
    readonly sortValues: SortValues<'accountSize' | 'count' | 'mean'>;
}

interface PayoutSizeStageRow {
    readonly count: string;
    readonly key: AccountStage;
    readonly mean: string;
    readonly stage: string;
}

interface PlanCostRow {
    readonly acquisitionSpend: string;
    readonly attempts: string;
    readonly attemptsSampleLevel: null | SampleLevel;
    readonly costPerAttempt: string;
    readonly costPerFunded: string;
    readonly fundedAccounts: string;
    readonly fundedSampleLevel: null | SampleLevel;
    readonly impliedAttempts: string;
    readonly key: string;
    readonly modeled: string;
    readonly modeledUnavailableReason: null | string;
    readonly pendingEvalAccounts: string;
    readonly pendingSpend: string;
    readonly plan: string;
    readonly realizedMinusModeled: string;
    readonly sortValues: SortValues<
        | 'acquisitionSpend'
        | 'attempts'
        | 'costPerAttempt'
        | 'costPerFunded'
        | 'fundedAccounts'
        | 'impliedAttempts'
        | 'modeled'
        | 'pendingEvalAccounts'
        | 'pendingSpend'
        | 'realizedMinusModeled'
    >;
}

interface PlanFunnelFinding {
    readonly dollarChangePerMonth: number;
    readonly issue: FunnelWeaknessRow | null;
    readonly row: FunnelWeaknessRow | null;
    readonly untested: null | UntestedFunnelGap;
    readonly untestedRows: readonly FunnelWeaknessRow[];
}

interface PooledCapRow {
    readonly cap: string;
    readonly freeSlots: string;
    readonly key: string;
    readonly note: null | string;
    readonly plan: string;
    readonly poolFreeSlots: string;
    readonly scope: PooledCapScope;
    readonly sortValues: SortValues<
        'cap' | 'freeSlots' | 'poolFreeSlots' | 'used'
    >;
    readonly used: string;
}

interface PortfolioCheckRows {
    readonly firmStatements: readonly LedgerFirmStatementRow[];
    readonly rounds: readonly LedgerRoundRow[];
}

interface PortfolioQuery<Data> {
    readonly data: Data | undefined;
    readonly error: unknown;
}

interface ProfitConcentrationRow {
    readonly firm: string;
    readonly fundedAccounts: string;
    readonly inProfit: string;
    readonly key: string;
    readonly recentPayouts: string;
    readonly sinceMovedLive: string;
    readonly sortValues: SortValues<
        | 'inProfit'
        | 'recentPayouts'
        | 'sinceMovedLive'
        | 'withdrawable'
        | 'withdrawableShare'
    >;
    readonly withdrawable: string;
    readonly withdrawableShare: string;
}

interface ProjectionFinalNet {
    readonly p10: string;
    readonly p50: string;
    readonly p90: string;
}

interface ProjectionLabels {
    readonly creditBasis: string;
    readonly horizon: string;
    readonly lifetimeCapBasis: string;
    readonly payoutPolicy: string;
    readonly retainedCushion: string;
    readonly startBasis: string;
    readonly tradesPerDay: string;
    readonly trials: string;
}

interface ProjectionRefusal {
    readonly key: string;
    readonly plan: string;
    readonly reason: string;
}

interface ReadinessRow {
    readonly account: string;
    readonly asOf: string;
    readonly key: string;
    readonly netAfterSplit: string;
    readonly note: null | string;
    readonly requested: string;
    readonly sortValues: SortValues<'netAfterSplit' | 'requested'>;
    readonly unlock: string;
}

interface RepeatabilityStatsRow {
    readonly best: string;
    readonly count: string;
    readonly mean: string;
    readonly shareAtOrAboveTarget: null | string;
    readonly sharePositive: string;
    readonly standardDeviation: string;
    readonly worst: string;
}

interface ReplacementRow {
    readonly attempts: string;
    readonly attemptsPerFunded: string;
    readonly attemptsSampleLevel: null | SampleLevel;
    readonly key: string;
    readonly lag: string;
    readonly plan: string;
    readonly rebuyLag: string;
    readonly sortValues: SortValues<
        'attempts' | 'attemptsPerFunded' | 'lag' | 'rebuyLag' | 'unmeasured'
    >;
    readonly unmeasured: string;
}

type RequiredPortfolioSource = Exclude<PortfolioSource, CheckPortfolioSource>;

interface SetupAccountRow {
    readonly href: AppRoute;
    readonly key: string;
    readonly label: string;
    readonly note: null | string;
}

interface SetupItemRow {
    readonly href: AppRoute;
    readonly key: string;
    readonly label: string;
}

interface SetupStepRow {
    readonly accounts: readonly SetupAccountRow[];
    readonly actionLabel: string;
    readonly detail: null | string;
    readonly href: AppRoute;
    readonly items: readonly SetupItemRow[];
    readonly key: SetupStep;
    readonly label: string;
    readonly status: SetupRowStatus;
    readonly statusLabel: string;
}

interface SingleDayFactRow {
    readonly fetchedOn: string;
    readonly firm: string;
    readonly key: string;
    readonly plan: string;
    readonly quote: string;
    readonly source: string;
    readonly text: string;
}

interface SizeCostRow {
    readonly accountSize: string;
    readonly attempts: string;
    readonly attemptsSampleLevel: null | SampleLevel;
    readonly costPerAttempt: string;
    readonly key: string;
    readonly sortValues: SortValues<
        'accountSize' | 'attempts' | 'costPerAttempt' | 'spend'
    >;
    readonly spend: string;
}

type SortValues<Key extends string> = Readonly<Record<Key, null | number>>;

interface StatementRow {
    readonly cumulativeNet: string;
    readonly isPartial: boolean;
    readonly key: string;
    readonly meetsMultipleTarget: boolean | null;
    readonly meetsPayoutTarget: boolean | null;
    readonly month: string;
    readonly multiple: string;
    readonly net: string;
    readonly payoutCount: string;
    readonly payoutGrowth: string;
    readonly payouts: string;
    readonly spend: string;
    readonly trailingThreeMonthMultiple: string;
}

interface TiltVarianceCardRow {
    readonly firm: string;
    readonly hasUnpriced: boolean;
    readonly key: string;
    readonly month: string;
    readonly netCash: string;
    readonly netWithoutViolations: string;
    readonly sortValues: SortValues<
        'netCash' | 'netWithoutViolations' | 'violationCost'
    >;
    readonly violationCost: string;
}

interface TimelineRow {
    readonly account: string;
    readonly amount: null | string;
    readonly amountCents: null | number;
    readonly description: string;
    readonly key: string;
    readonly on: string;
}

interface UnavailableAccountRow {
    readonly account: string;
    readonly isAwaitingSnapshot: boolean;
    readonly key: string;
    readonly reason: string;
}

interface UntestedFunnelGap {
    readonly key: string;
    readonly plan: string;
    readonly stageLabel: string;
}

interface ViolationRow {
    readonly account: string;
    readonly cost: string;
    readonly costCents: null | number;
    readonly href: AppRoute;
    readonly key: string;
    readonly kind: string;
    readonly occurredOn: string;
    readonly source: string;
}

export const NO_OVERVIEW_ENGINE: OverviewEngine = uniformSlotEngine(null);

export const EVENT_LIST_INPUT: Readonly<z.input<typeof eventListSchema>> =
    Object.freeze({});

export const LEDGER_LIST_INPUT: Readonly<z.input<typeof ledgerListSchema>> =
    Object.freeze({});

export const FUNNEL_COHORT_STAGES: readonly FunnelCohortStage[] = [
    FunnelCohortStage.Purchased,
    FunnelCohortStage.Passed,
    FunnelCohortStage.Funded,
    FunnelCohortStage.FirstPayout,
    FunnelCohortStage.MovedLive,
];

export const DEFAULT_REALIZED_HORIZON_DAYS = 365;
const REALIZED_LOSS_RISK_DRAWS = 2000;

const EXPECTED_NET_SECTION_HREF = overviewSectionHref(
    OverviewSectionId.ExpectedNet,
);

const SETUP_STEP_HREF: Readonly<Record<SetupStep, AppRoute>> = {
    [SetupStep.BudgetSet]: routes.propCalculator.accounts.ledger,
    [SetupStep.CostsEntered]: routes.propCalculator.accounts.ledger,
    [SetupStep.ExpectedValueComputed]: EXPECTED_NET_SECTION_HREF,
    [SetupStep.FirmRulesVerified]: routes.propCalculator.rules,
    [SetupStep.StagesCaptured]: routes.propCalculator.accounts.review,
};

const SETUP_ROW_STATUS: Readonly<Record<SetupStepStatus, SetupRowStatus>> = {
    [SetupStepStatus.Done]: SetupRowStatus.Done,
    [SetupStepStatus.Missing]: SetupRowStatus.Missing,
    [SetupStepStatus.NotApplicable]: SetupRowStatus.NotApplicable,
    [SetupStepStatus.NotChecked]: SetupRowStatus.NotChecked,
};

const HUB_SETUP_ENGINE: SetupEngineState = {
    expectedValueFailure: null,
    isCounting: false,
};

const NO_ALERT_EXTRAS: AlertExtras = {};

const NO_EVAL_LOSSES: ReadonlyMap<string, number> = new Map();

const ENTERED_MONTHLY_BUDGET_SCHEMA = z
    .string()
    .trim()
    .regex(/^\d{1,9}(?:\.\d{1,2})?$/u)
    .transform((text) => Math.round(Number(text) * CENTS_PER_DOLLAR))
    .pipe(z.number().int().positive());

const PORTFOLIO_EVALUATOR = new AlertEvaluator(DEFAULT_ALERT_RULES);

const ALERT_SOURCES = [
    PortfolioSource.Accounts,
    PortfolioSource.CopyGroups,
    PortfolioSource.Payouts,
    PortfolioSource.Rulebook,
    PortfolioSource.Snapshots,
] as const;

const CHECK_SOURCES = [
    PortfolioSource.FirmStatements,
    PortfolioSource.Rounds,
] as const;

const LEDGER_SOURCES = [
    PortfolioSource.Accounts,
    PortfolioSource.Events,
    PortfolioSource.Fees,
    PortfolioSource.Payouts,
    PortfolioSource.Snapshots,
    PortfolioSource.Transfers,
] as const;

export type OverviewSectionGap =
    | { readonly kind: OverviewSectionStatus.Failed; readonly message: string }
    | { readonly kind: OverviewSectionStatus.Pending };

interface AccountFromStateEntry {
    readonly accountId: string;
    readonly isFunded: boolean;
    readonly label: string;
    readonly plan: string;
    readonly planSerial: string;
    readonly request: OverviewRequest;
}

interface AlertExtras {
    readonly availableBankrollCents?: null | UsdCents;
    readonly checksGap?: SectionLoadGap;
    readonly decisions?: readonly OverviewDecisionRow[];
    readonly decisionsCaveat?: null | string;
    readonly evalValueLossDollars?: ReadonlyMap<string, number>;
    readonly firmReconciliation?: readonly FirmReconciliationEntry[];
    readonly rounds?: readonly AlertRoundRow[];
}

type AlertRows = Pick<PortfolioRows, (typeof ALERT_SOURCES)[number]>;

interface EngineView {
    readonly failure: null | string;
    readonly plans: ReadonlyMap<string, PlanEngine>;
    readonly rulebookStatus: OverviewSectionStatus;
    readonly ruleLabel: string;
    readonly values: ReadonlyMap<string, EngineSlot<PlanValuesFigures>>;
}

interface FirmNames {
    of(firmKey: FirmKey): string;
}

interface HeldPolicyGroup extends PlanGroup {
    readonly optIns: PlanOptIns;
    readonly policyKey: string;
}

type LedgerComputation<Result> =
    | { readonly kind: OverviewSectionStatus.Failed; readonly message: string }
    | { readonly kind: OverviewSectionStatus.Ready; readonly value: Result };

type LedgerRows = Pick<PortfolioRows, (typeof LEDGER_SOURCES)[number]>;

interface MonthlyNetFigures {
    readonly expectedMonthlyNet: UncertainValue;
    readonly expectedMonthlyRealizedNet: UncertainValue;
}

interface PlanEngine {
    readonly documented: EngineSlot<DocumentedRunFigures>;
    readonly documentedRequest: OverviewRequest;
    readonly optimum: EngineSlot<PayoutSizeOptimumFigures>;
    readonly optimumRequest: OverviewRequest | undefined;
    readonly optIns: PlanOptIns;
    readonly planSerial: string;
}

interface PlanNames {
    of(planSerial: string): string;
}

interface PolicyNames {
    of(planSerial: string, optIns: PlanOptIns): string;
}

interface RulebookState {
    readonly parameters: null | RulebookParameters;
    readonly status: OverviewSectionStatus;
}

type SectionLoad<Rows> =
    | SectionLoadGap
    | { readonly rows: Rows; readonly status: OverviewSectionStatus.Ready };

type SectionLoadGap =
    | {
          readonly failed: readonly PortfolioSource[];
          readonly status: OverviewSectionStatus.Failed;
      }
    | { readonly status: OverviewSectionStatus.Pending };

export function accountEventKindLabel(
    { t }: AccountsText,
    kind: AccountEventKind,
): string {
    return t(`accountEventKind.${kind}`);
}

export function accountStatesForRows(
    userId: string,
    today: string,
    accounts: readonly OverviewAccountRow[],
    events: readonly LedgerEventRow[],
    payouts: readonly OverviewPayoutRow[],
    snapshots: readonly OverviewSnapshotRow[],
    liveCushionPercent: LiveCushionPercent,
): readonly AccountStateEntry[] {
    return accountStatesOf(userId, today, {
        accounts: accounts.map(accountStateAccountRowOf),
        events,
        liveCushionPercent,
        payouts,
        snapshots: snapshots.map(accountStateSnapshotRowOf),
    });
}

export function accountStatesFromLoad(
    userId: string,
    today: string,
    load: PortfolioLoad,
): readonly AccountStateEntry[] {
    if (
        load.alerts.status !== OverviewSectionStatus.Ready ||
        load.ledger.status !== OverviewSectionStatus.Ready
    ) {
        return NO_ACCOUNT_STATES;
    }
    const { accounts, payouts, rulebook, snapshots } = load.alerts.rows;
    return accountStatesForRows(
        userId,
        today,
        accounts,
        load.ledger.rows.events,
        payouts,
        snapshots,
        rulebook.live.cushionPercent,
    );
}

export function alertExtrasOf(
    text: OverviewText,
    load: PortfolioLoad,
    today: string,
    userId: string,
    engine?: OverviewEngine,
): AlertExtras {
    return alertExtrasWith(
        text,
        load,
        today,
        userId,
        engine,
        fromStateEntriesFor(
            load,
            userId,
            today,
            engine === undefined
                ? NO_ACCOUNT_STATES
                : accountStatesFromLoad(userId, today, load),
        ),
    );
}

export function alertsFor(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    section: PortfolioLoad['alerts'],
    today: string,
    isIncluded: (alert: AccountAlert) => boolean,
    accountStates: readonly AccountStateEntry[] = NO_ACCOUNT_STATES,
    accountStatesSource: null | PortfolioLoad['ledger'] = null,
    realizedLossRiskInput: null | RealizedLossRisk = null,
    eventsOverride?: readonly AlertEventRow[],
    extras: AlertExtras = NO_ALERT_EXTRAS,
): OverviewAlerts {
    switch (section.status) {
        case OverviewSectionStatus.Failed: {
            return {
                kind: OverviewSectionStatus.Failed,
                message: text.t('alerts.failed', {
                    sources: sourceList(text, section.failed),
                }),
            };
        }
        case OverviewSectionStatus.Pending: {
            return { kind: OverviewSectionStatus.Pending };
        }
        case OverviewSectionStatus.Ready: {
            if (extras.checksGap !== undefined) {
                return checksGapAlerts(text, extras.checksGap);
            }
            return {
                accountStatesCaveat: combinedNote(
                    accountStatesCaveatFor(text, accountStatesSource),
                    extras.decisionsCaveat ?? null,
                ),
                alerts: portfolioAlerts(
                    alertInputsOf(
                        section.rows,
                        today,
                        accountStates,
                        accountStatesSource,
                        realizedLossRiskInput,
                        eventsOverride,
                        extras,
                    ),
                )
                    .filter((alert) => isIncluded(alert))
                    .map((alert) =>
                        overviewAlert(text, accountsText, engineText, alert),
                    ),
                kind: OverviewSectionStatus.Ready,
            };
        }
    }
}

export function availableBankrollCentsFor(
    load: PortfolioLoad,
    today: string,
    userId: string,
): null | UsdCents {
    if (load.ledger.status !== OverviewSectionStatus.Ready) return null;
    const { rows } = load.ledger;
    const computed = ledgerOrDateFailure(() =>
        availableCentsOf(PortfolioLedger.fromRows(userId, rows), today),
    );
    return computed.kind === OverviewSectionStatus.Ready
        ? computed.value
        : null;
}

export function buildOverview(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    toolText: ToolPagesText,
    {
        engine = NO_OVERVIEW_ENGINE,
        externalFirms,
        load,
        today,
        userId,
    }: OverviewInputs,
): OverviewModel {
    const accountStates = accountStatesFromLoad(userId, today, load);
    const fromState = fromStateEntriesFor(load, userId, today, accountStates);
    const extras = alertExtrasWith(
        text,
        load,
        today,
        userId,
        engine,
        fromState,
    );
    const realizedRisk = realizedLossRiskFor(load, today, userId);
    const firms = firmNames(accountsText, externalFirms);
    const context =
        load.alerts.status === OverviewSectionStatus.Ready
            ? createAlertContext(
                  alertInputsOf(
                      load.alerts.rows,
                      today,
                      accountStates,
                      load.ledger,
                      realizedRisk,
                      undefined,
                      extras,
                  ),
              )
            : null;
    const exposure = exposureFor(
        text,
        accountsText,
        load,
        accountStates,
        userId,
        today,
    );
    const ledger = overviewLedger(
        text,
        accountsText,
        engineText,
        load.ledger,
        today,
        userId,
        firms,
        load.statementTargets,
        load.sampleThresholds,
        load.retainedCushionCents,
        load.bankrollParameters,
        load.violations,
        load.decisions,
        engine,
        rulebookStateOf(load),
        realizedRisk,
    );
    return {
        alerts: alertsFor(
            text,
            accountsText,
            engineText,
            load.alerts,
            today,
            () => true,
            accountStates,
            load.ledger,
            realizedRisk,
            undefined,
            extras,
        ),
        boards: withLossesLeft(
            text,
            boardsFor(
                text,
                accountsText,
                engineText,
                toolText,
                load,
                accountStates,
                userId,
                today,
            ),
            exposure,
        ),
        concentration: concentrationFor(
            text,
            accountsText,
            engineText,
            load,
            context,
            firms,
        ),
        evSources: evSourcesFor(
            text,
            accountsText,
            engineText,
            load,
            userId,
            today,
            accountStates,
            engine,
        ),
        exposure,
        hasAccounts:
            load.accounts.status === OverviewSectionStatus.Ready &&
            load.accounts.rows.length > 0,
        ledger:
            ledger.kind === OverviewSectionStatus.Ready
                ? {
                      ...ledger,
                      kpis: [
                          ...ledger.kpis,
                          worstDayKpi(text, accountsText, load, context),
                          followedRecommendationsKpi(text, accountsText, load),
                      ],
                  }
                : ledger,
        nextPayout: nextPayoutFor(text, engineText, load, fromState, engine),
        projection: projectionFor(
            text,
            accountsText,
            engineText,
            load,
            userId,
            engine,
        ),
        setup: setupFor(
            text,
            accountsText,
            engineText,
            load,
            userId,
            context,
            engine,
        ),
        violations: violationsFor(
            text,
            accountsText,
            load.violations,
            netCashCentsFor(load, userId, today),
            accountLabelsOf(load),
        ),
    };
}

export function combinedNote(
    ...notes: readonly (null | string)[]
): null | string {
    const present = notes.filter((note): note is string => note !== null);
    return present.length === 0 ? null : present.join(' ');
}

export function decisionsCaveatFor(
    text: OverviewText,
    load: PortfolioLoad,
): null | string {
    const threshold =
        load.rulebook?.alerts.payoutReadyRiskAboveRungCents ?? null;
    if (threshold === null) return null;
    switch (load.decisions.status) {
        case OverviewSectionStatus.Failed: {
            return text.t('alerts.decisionsFailed', {
                sources: sourceList(text, load.decisions.failed),
            });
        }
        case OverviewSectionStatus.Pending: {
            return text.t('alerts.decisionsPending');
        }
        case OverviewSectionStatus.Ready: {
            return null;
        }
    }
}

export function enteredMonthlyBudgetCentsOf(text: string): null | number {
    const parsed = ENTERED_MONTHLY_BUDGET_SCHEMA.safeParse(text);
    return parsed.success ? parsed.data : null;
}

export function feeKindLabel({ t }: AccountsText, kind: FeeKind): string {
    return t(`feeKind.${kind}`);
}

export function hubPortfolioOf(
    text: OverviewText,
    accountsText: AccountsText,
    inputs: HubPortfolioInputs,
): HubPortfolio {
    const { events, today, userId } = inputs;
    const accountStates =
        events === undefined
            ? NO_ACCOUNT_STATES
            : accountStatesForRows(
                  userId,
                  today,
                  inputs.accounts,
                  events,
                  inputs.payouts,
                  inputs.snapshots,
                  inputs.rulebook.live.cushionPercent,
              );
    const computed =
        events === undefined
            ? null
            : ledgerOrDateFailure(() => {
                  const ledger = PortfolioLedger.fromRows(userId, {
                      accounts: inputs.accounts,
                      events,
                      fees: inputs.fees,
                      firmStatements: inputs.firmStatements,
                      payouts: inputs.payouts,
                      rounds: inputs.rounds,
                      transfers: inputs.transfers,
                  });
                  const { lossRiskThreshold } = inputs.rulebook.bankroll;
                  return {
                      available: availableCentsOf(ledger, today),
                      ledger,
                      realizedLossRisk:
                          lossRiskThreshold === null
                              ? null
                              : realizedLossRiskOf(
                                    ledger,
                                    today,
                                    lossRiskThreshold,
                                    inputs.rulebook.samples,
                                ),
                  };
              });
    const ledgerFigures =
        computed?.kind === OverviewSectionStatus.Ready ? computed.value : null;
    const alerts = portfolioAlerts(
        alertInputsOf(
            {
                accounts: inputs.accounts,
                copyGroups: inputs.copyGroups,
                payouts: inputs.payouts,
                rulebook: inputs.rulebook,
                snapshots: inputs.snapshots,
            },
            today,
            accountStates,
            null,
            ledgerFigures?.realizedLossRisk ?? null,
            events,
            {
                availableBankrollCents: ledgerFigures?.available ?? null,
                decisions: inputs.decisions,
                ...(ledgerFigures !== null &&
                    reconciliationExtrasOfLedger(ledgerFigures.ledger)),
            },
        ),
    );
    return {
        alertCount: alerts.length,
        setup:
            ledgerFigures === null
                ? null
                : hubSetupCardOf(
                      text,
                      accountsText,
                      setupChecklistOf({
                          expectedValuePlanSerials: null,
                          ledger: ledgerFigures.ledger,
                          rulebook: inputs.rulebook,
                          staleSnapshotNotes: staleSnapshotNotesOf(
                              text,
                              alerts,
                              inputs.snapshots,
                          ),
                      }),
                  ),
    };
}

export function isAwaitingOnlySnapshots(
    unavailable: readonly UnavailableAccountRow[],
): boolean {
    return unavailable.every((row) => row.isAwaitingSnapshot);
}

export function ledgerOrDateFailure<Result>(
    compute: () => Result,
): LedgerComputation<Result> {
    try {
        return { kind: OverviewSectionStatus.Ready, value: compute() };
    } catch (error) {
        if (!(error instanceof IsoDateError)) throw error;
        return {
            kind: OverviewSectionStatus.Failed,
            message: periodTerminated(error.message),
        };
    }
}

export function loadFailureTitle(
    text: OverviewText,
    { source }: PortfolioLoadIssue,
): string {
    return text.t('view.loadFailedTitle', {
        source: text.t(`shared.source.${source}`),
    });
}

export function overviewAccountRequestsOf(
    load: PortfolioLoad,
    userId: string,
    today: string,
): readonly OverviewRequest[] {
    const { rulebook } = load;
    if (rulebook === null) return [];
    const computed = ledgerOrDateFailure(() =>
        accountFromStateEntriesOf(
            load,
            userId,
            today,
            accountStatesFromLoad(userId, today, load),
        ),
    );
    if (computed.kind !== OverviewSectionStatus.Ready) return [];
    return new Map(
        computed.value.map((entry) => [
            overviewRequestKey(entry.request),
            entry.request,
        ]),
    )
        .values()
        .toArray();
}

export function overviewEngineRequestsOf(
    load: PortfolioLoad,
    userId: string,
): readonly OverviewRequest[] {
    const { ledger: section, rulebook } = load;
    if (section.status !== OverviewSectionStatus.Ready) return [];
    const computed = ledgerOrDateFailure(() =>
        engineRequestsOfLedger(
            PortfolioLedger.fromRows(userId, section.rows),
            rulebook,
        ),
    );
    return computed.kind === OverviewSectionStatus.Ready ? computed.value : [];
}

export function overviewProjectionRequestsOf(
    load: PortfolioLoad,
    userId: string,
): readonly OverviewRequest[] {
    const { ledger: section, rulebook } = load;
    if (section.status !== OverviewSectionStatus.Ready) return [];
    const computed = ledgerOrDateFailure(() =>
        projectionRequestsOfLedger(
            PortfolioLedger.fromRows(userId, section.rows),
            rulebook,
        ),
    );
    return computed.kind === OverviewSectionStatus.Ready ? computed.value : [];
}

export function overviewValueRequestsOf(
    load: PortfolioLoad,
    userId: string,
): readonly OverviewRequest[] {
    const { ledger: section, rulebook } = load;
    if (section.status !== OverviewSectionStatus.Ready) return [];
    const computed = ledgerOrDateFailure(() =>
        valueRequestsOfLedger(
            PortfolioLedger.fromRows(userId, section.rows),
            rulebook,
        ),
    );
    return computed.kind === OverviewSectionStatus.Ready ? computed.value : [];
}

export function payoutStatusLabel(
    { t }: AccountsText,
    status: PayoutStatus,
): string {
    return t(`payoutStatus.${status}`);
}

export function portfolioAlerts(inputs: AlertInputs): readonly AccountAlert[] {
    return PORTFOLIO_EVALUATOR.evaluate(createAlertContext(inputs));
}

export function portfolioLoad(queries: PortfolioQueries): PortfolioLoad {
    const supplied = suppliedQueriesOf(queries);
    return {
        accounts: accountsLoad(queries),
        alerts: alertsLoad(queries),
        bankrollParameters: bankrollParametersOf(queries),
        checks: checksLoad(queries),
        decisions: decisionsLoad(queries),
        failures: supplied
            .filter(([, query]) => isFailed(query))
            .map(([source, query]) => ({
                error: readableError(query.error),
                source,
            })),
        ledger: ledgerLoad(queries),
        retainedCushionCents: retainedCushionCentsOf(queries),
        rulebook: queries[PortfolioSource.Rulebook].data ?? null,
        sampleThresholds: sampleThresholdsOf(queries),
        stale: supplied
            .filter(([, query]) => isStale(query))
            .map(([source, query]) => ({
                error: readableError(query.error),
                source,
            })),
        statementTargets: statementTargetsOf(queries),
        violations: violationsLoad(queries),
    };
}

export function scaleAtMultipleModel(
    text: OverviewText,
    scale: ScaleAtMultiple,
): ScaleAtMultipleModel {
    if (scale.kind === ScaleAtMultipleKind.Unavailable) {
        return {
            kind: ScaleAtMultipleKind.Unavailable,
            reason: text.t(`bankroll.scale.reason.${scale.reason}`),
        };
    }
    return {
        budget: usdCentsText(text.format, usdCents(scale.budgetCents)),
        budgetLabel: text.t(`bankroll.scale.basis.${scale.budgetBasis}`),
        cappedNote:
            scale.cappedBy === null
                ? null
                : text.t(`bankroll.scale.capped.${scale.cappedBy}`, {
                      budget: usdCentsText(
                          text.format,
                          usdCents(scale.budgetCents),
                      ),
                  }),
        hasInterval: scale.n >= DEFAULT_MIN_RATE_SAMPLES,
        intervalLower: formatMultiple(text, scale.interval.lower),
        intervalUpper: formatMultiple(text, scale.interval.upper),
        kind: ScaleAtMultipleKind.Available,
        multiple: formatMultiple(text, scale.multiple),
        n: scale.n,
        projected: usdCentsText(text.format, usdCents(scale.projectedCents)),
        projectionLabel: text.t(
            scale.projectedMonthlyCents === null
                ? 'bankroll.scale.projection.fill'
                : 'bankroll.scale.projection.monthly',
        ),
        sampleLevel: scale.sampleLevel,
    };
}

export function scaleModelAtBudget(
    text: OverviewText,
    inputs: BankrollScaleInputs,
    enteredMonthlyCents: null | number,
): ScaleAtMultipleModel {
    return scaleAtMultipleModel(
        text,
        scaleAtMeasuredMultiple(
            inputs.cohortMultiple,
            {
                capacityFillCents: inputs.capacityFillCents,
                enteredMonthlyCents,
                planLimitCents: inputs.planLimitCents,
            },
            inputs.sampleThresholds,
        ),
    );
}

export function setupChecklistCardOf(
    text: OverviewText,
    accountsText: AccountsText,
    checklist: SetupChecklist,
    engine: SetupEngineState,
): SetupChecklistCardModel {
    return {
        doneCount: checklist.doneCount,
        isComplete: checklist.isComplete,
        isCounting: engine.isCounting,
        steps: checklist.steps.map((result) => {
            const status = setupRowStatusOf(
                result,
                engine.expectedValueFailure,
            );
            return {
                accounts: result.missing.flatMap((item) =>
                    setupAccountRows(accountsText, item),
                ),
                actionLabel: text.t(`setup.action.${result.step}`),
                detail: setupStepDetail(
                    text,
                    accountsText,
                    result,
                    status === SetupRowStatus.Failed
                        ? engine.expectedValueFailure
                        : null,
                ),
                href: SETUP_STEP_HREF[result.step],
                items: result.missing.flatMap((item) =>
                    setupItemRows(text, item),
                ),
                key: result.step,
                label: text.t(
                    status === SetupRowStatus.Done
                        ? `setup.step.${result.step}`
                        : `setup.task.${result.step}`,
                ),
                status,
                statusLabel: text.t(`setup.status.${status}`),
            };
        }),
        totalSteps: checklist.steps.length,
    };
}

export function staleLoadNoticeOf(
    text: OverviewText,
    { error, source }: PortfolioLoadIssue,
): { readonly message: string; readonly title: string } {
    const values = { error, source: text.t(`shared.source.${source}`) };
    return {
        message: text.t('view.staleMessage', values),
        title: text.t('view.staleTitle', values),
    };
}

export function violationsFor(
    text: OverviewText,
    accountsText: AccountsText,
    section: PortfolioLoad['violations'],
    netCashCents: null | UsdCents,
    labels: ReadonlyMap<string, string> = new Map(),
): OverviewViolations {
    switch (section.status) {
        case OverviewSectionStatus.Failed: {
            return {
                kind: OverviewSectionStatus.Failed,
                message: text.t('gap.violationsFailed', {
                    sources: sourceList(text, section.failed),
                }),
            };
        }
        case OverviewSectionStatus.Pending: {
            return { kind: OverviewSectionStatus.Pending };
        }
        case OverviewSectionStatus.Ready: {
            return {
                kind: OverviewSectionStatus.Ready,
                model: violationsCardOf(
                    text,
                    accountsText,
                    section.rows,
                    netCashCents,
                    labels,
                ),
            };
        }
    }
}

function accountFromStateEntriesOf(
    load: PortfolioLoad,
    userId: string,
    today: string,
    accountStates: readonly AccountStateEntry[],
): readonly AccountFromStateEntry[] {
    const { alerts, ledger: section, rulebook } = load;
    if (
        rulebook === null ||
        alerts.status !== OverviewSectionStatus.Ready ||
        section.status !== OverviewSectionStatus.Ready
    ) {
        return [];
    }
    const ledger = PortfolioLedger.fromRows(userId, section.rows);
    const names = writtenPlanNames(ledger);
    const stats = replacementStats(ledger);
    const firmCounts = firmPayoutCounts(ledger, today);
    const firmCountsByDate = new Map<string, readonly FirmPayoutCount[]>([
        [today, firmCounts],
    ]);
    const firmCountsAt = (asOf: string): readonly FirmPayoutCount[] => {
        const known = firmCountsByDate.get(asOf);
        if (known !== undefined) return known;
        const counts = firmPayoutCounts(ledger, asOf);
        firmCountsByDate.set(asOf, counts);
        return counts;
    };
    const { accounts, payouts, snapshots } = alerts.rows;
    const entries: AccountFromStateEntry[] = [];
    for (const { accountId, state } of accountStates) {
        if (
            state.kind !== AccountStateKind.Reconstructed ||
            state.latest.reconstructed.kind === ReconstructedLiveKind.Live
        ) {
            continue;
        }
        const row = accounts.find((candidate) => candidate.id === accountId);
        if (
            row === undefined ||
            !isActiveAccount(row) ||
            hasUnreadablePersonalRules(row)
        ) {
            continue;
        }
        const tracked = trackedAccountOf(accountStateAccountRowOf(row));
        if (!isModeledAccount(tracked)) continue;
        const accountSnapshots = snapshots
            .filter(
                (snapshot) =>
                    snapshot.accountId === accountId &&
                    snapshot.userId === userId,
            )
            .map(accountStateSnapshotRowOf);
        const { latest } = latestTwoSnapshots(accountSnapshots);
        const { plan } = state;
        const firmCount = firmPayoutCountOrNull(firmCounts, plan.id.firm);
        if (firmCount === null) continue;
        const accountEvents = section.rows.events.filter(
            (event) => event.accountId === accountId && event.userId === userId,
        );
        const accountPayouts = payouts.filter(
            (payout) =>
                payout.accountId === accountId && payout.userId === userId,
        );
        const { input, pendingPayoutCounts, personalMaxRiskPerTrade } =
            snapshotInputFrom(
                plan,
                tracked,
                latest,
                accountEvents,
                accountPayouts,
                today,
                firmCount,
            );
        const planSerial = serializePlanId(plan.id);
        const measuredRebuyLag = measuredRebuyLagFromStats(stats, planSerial);
        const request = withPreviousAccount(
            accountFromStateRequestOf({
                account: input,
                measuredRebuyLag,
                pendingPayoutCounts,
                personalMaxRiskPerTrade,
                personalRules: row.personalRules,
                plan,
                rulebook,
            }),
            previousAccountOf({
                accountId,
                events: accountEvents,
                firmCountAt: (asOf) =>
                    firmPayoutCountOrNull(firmCountsAt(asOf), plan.id.firm),
                payouts: accountPayouts,
                plan,
                rulebook,
                snapshots: accountSnapshots,
                state,
                tracked,
            }),
        );
        if (request === undefined) continue;
        entries.push({
            accountId,
            isFunded: state.latest.reconstructed.kind === TradingPhase.Funded,
            label: row.label,
            plan: names.of(planSerial),
            planSerial,
            request,
        });
    }
    return entries;
}

function accountLabelsOf(load: PortfolioLoad): ReadonlyMap<string, string> {
    return new Map(
        load.accounts.status === OverviewSectionStatus.Ready
            ? load.accounts.rows.map((account) => [account.id, account.label])
            : [],
    );
}

function accountsLoad(
    queries: PortfolioQueries,
): SectionLoad<readonly OverviewAccountRow[]> {
    const accounts = queries[PortfolioSource.Accounts].data;
    return accounts === undefined
        ? loadGap(queries, [PortfolioSource.Accounts])
        : { rows: accounts, status: OverviewSectionStatus.Ready };
}

function accountStateAccountRowOf(
    row: OverviewAccountRow,
): AccountStateAccountRow {
    return {
        accountSize: row.accountSize,
        archivedAt: row.archivedAt,
        dashboardConvention: row.dashboardConvention,
        externalFirmId: row.externalFirmId,
        firmId: row.firmId,
        firstFundedTradeOn: row.firstFundedTradeOn,
        fundedOn: row.fundedOn,
        id: row.id,
        liveStartBalanceCents: row.liveStartBalanceCents,
        optIns: row.optIns,
        personalRules: row.personalRules ?? undefined,
        planLabel: row.planLabel,
        planSerial: row.planSerial,
        purchasedOn: row.purchasedOn,
        readIssues: row.readIssues,
        stage: row.stage,
        status: row.status,
        tracking: row.tracking,
        userId: row.userId,
    };
}

function accountStatesCaveatFor(
    text: OverviewText,
    accountStatesSource: null | PortfolioLoad['ledger'],
): null | string {
    if (accountStatesSource === null) return null;
    switch (accountStatesSource.status) {
        case OverviewSectionStatus.Failed: {
            return text.t('alerts.historyFailed', {
                sources: sourceList(text, accountStatesSource.failed),
            });
        }
        case OverviewSectionStatus.Pending: {
            return text.t('alerts.historyPending');
        }
        case OverviewSectionStatus.Ready: {
            return null;
        }
    }
}

function accountStateSnapshotRowOf(
    row: OverviewSnapshotRow,
): AccountStateSnapshotRow {
    return {
        accountId: row.accountId,
        asOf: row.asOf,
        balanceAtLastPayoutCents: row.balanceAtLastPayoutCents,
        balanceCents: row.balanceCents,
        createdAt: row.createdAt,
        cumulativePayoutCents: row.cumulativePayoutCents,
        cycleBestDayProfitCents: row.cycleBestDayProfitCents,
        dashboardFloorCents: row.dashboardFloorCents,
        evalBestDayProfitCents: row.evalBestDayProfitCents,
        floorAtLastPayoutCents: row.floorAtLastPayoutCents,
        highestEodBalanceCents: row.highestEodBalanceCents,
        highestIntradayBalanceCents: row.highestIntradayBalanceCents,
        id: row.id,
        lastPayoutOn: row.lastPayoutOn,
        lastTradedOn: row.lastTradedOn,
        payoutsTaken: row.payoutsTaken,
        qualifyingDaysSinceLastPayout: row.qualifyingDaysSinceLastPayout,
        tradingDays: row.tradingDays,
        userId: row.userId,
    };
}

function activePolicySlotsOf(
    ledger: PortfolioLedger,
): ReadonlyMap<string, number> {
    return new Map(
        heldPolicyGroupsOf(ledger).map((group) => [
            group.policyKey,
            fundedSlotCountsOf(group).active,
        ]),
    );
}

function alertExtrasWith(
    text: OverviewText,
    load: PortfolioLoad,
    today: string,
    userId: string,
    engine: OverviewEngine | undefined,
    fromState: LedgerComputation<readonly AccountFromStateEntry[]>,
): AlertExtras {
    return {
        availableBankrollCents: availableBankrollCentsFor(load, today, userId),
        ...(load.checks.status !== OverviewSectionStatus.Ready && {
            checksGap: load.checks,
        }),
        decisions:
            load.decisions.status === OverviewSectionStatus.Ready
                ? load.decisions.rows
                : [],
        decisionsCaveat: decisionsCaveatFor(text, load),
        ...(engine !== undefined && {
            evalValueLossDollars:
                fromState.kind === OverviewSectionStatus.Ready
                    ? evalValueLossDollarsOf(fromState.value, engine)
                    : NO_EVAL_LOSSES,
        }),
        ...reconciliationExtrasFor(load, userId),
    };
}

function alertInputsOf(
    rows: AlertRows,
    today: string,
    accountStates: readonly AccountStateEntry[],
    accountStatesSource: null | PortfolioLoad['ledger'],
    realizedLossRiskInput: null | RealizedLossRisk,
    eventsOverride: readonly AlertEventRow[] | undefined,
    extras: AlertExtras,
): AlertInputs {
    const { accounts, copyGroups, payouts, rulebook, snapshots } = rows;
    return {
        accounts,
        accountStates,
        availableBankrollCents: extras.availableBankrollCents ?? null,
        copyGroups,
        decisions: extras.decisions ?? [],
        evalValueLossDollars: extras.evalValueLossDollars ?? NO_EVAL_LOSSES,
        events: eventsOverride ?? eventsFrom(accountStatesSource),
        firmReconciliation: extras.firmReconciliation ?? [],
        payouts,
        personalPolicies: new Map(
            readinessOverridesOf(accounts, NO_FIRM_PAYOUT_COUNTS)
                .entries()
                .map(([accountId, override]) => [accountId, override.policy]),
        ),
        realizedLossRisk: realizedLossRiskInput,
        rounds: extras.rounds ?? [],
        rulebook,
        snapshots,
        today,
    };
}

function alertRoundOf(
    ledger: PortfolioLedger,
    round: LedgerRoundRow,
): AlertRoundRow {
    const members = ledger.membersOfRound(round.id);
    const { spend } = summarizeCash(
        members.flatMap((entry) => entry.fees),
        [],
    );
    return {
        budget: roundBudgetStatus(round.budgetCents, spend),
        id: round.id,
        label: round.label,
        status: round.status,
    };
}

function alertsLoad(queries: PortfolioQueries): SectionLoad<AlertRows> {
    const accounts = queries[PortfolioSource.Accounts].data;
    const copyGroups = queries[PortfolioSource.CopyGroups].data;
    const payouts = queries[PortfolioSource.Payouts].data;
    const rulebook = queries[PortfolioSource.Rulebook].data;
    const snapshots = queries[PortfolioSource.Snapshots].data;
    return accounts === undefined ||
        copyGroups === undefined ||
        payouts === undefined ||
        rulebook === undefined ||
        snapshots === undefined
        ? loadGap(queries, ALERT_SOURCES)
        : {
              rows: { accounts, copyGroups, payouts, rulebook, snapshots },
              status: OverviewSectionStatus.Ready,
          };
}

function attemptEconomicsCard(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    ledger: PortfolioLedger,
    names: PlanNames,
    today: string,
    sampleThresholds: SampleThresholds,
    engine: EngineView,
): AttemptEconomicsCardModel {
    const economics = realizedAttemptEconomics(
        ledger,
        today,
        realizedHorizonDaysOf(engine),
    );
    return {
        disclosures: [
            text.t('attempts.finishedNote'),
            realizedHorizonDisclosureOf(text, engine),
            accountsText.t('metricNote.marginAboveBreakeven'),
        ],
        horizonDays: economics.horizonDays,
        rateNote: rateNoteOf(text, sampleThresholds),
        rows: economics.perPlan.map((row) =>
            attemptEconomicsRow(
                text,
                accountsText,
                engineText,
                row,
                names,
                sampleThresholds,
                documentedSlotOf(engine, row.planSerial),
                modeledGapReasonOf(text, engine, row.planSerial),
            ),
        ),
    };
}

function attemptEconomicsRow(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    row: PlanAttemptEconomics,
    names: PlanNames,
    sampleThresholds: SampleThresholds,
    modeled: EngineSlot<DocumentedRunFigures> | undefined,
    modeledUnavailableReason: null | string,
): AttemptEconomicsRow {
    const isPassRateMeasured = isRateMeasured(
        row.passRate,
        SampleKind.EvalAttempts,
        sampleThresholds,
    );
    const decomposition = isPassRateMeasured
        ? (row.decomposition?.value ?? null)
        : null;
    const fundedValueToCost =
        decomposition?.fundedValueToAttemptCost.value ?? null;
    return {
        attemptCost: optionalWholeDollars(text, row.attemptCost),
        attempts: String(row.attempts),
        averagePayout: formatSampledCents(text, row.averagePayout),
        breakevenPassRate:
            decomposition === null
                ? text.format.notApplicable
                : text.format.optionalPercent(
                      decomposition.breakevenPassRate.value,
                  ),
        formula:
            decomposition === null
                ? text.format.notApplicable
                : filledEvFormulaText(
                      engineText,
                      {
                          ...decomposition,
                          liveTransferCashPerAttempt: dollars(0),
                      },
                      text.t('attempts.perAttempt', {
                          amount: text.format.currency(
                              decomposition.expectedNetPerAttempt,
                          ),
                      }),
                      null,
                  ),
        fundedValue: formatSampledCents(text, row.fundedValue),
        fundedValueToAttemptCost:
            fundedValueToCost === null
                ? text.format.notApplicable
                : fundedValueToAttemptCostLabel(
                      engineText,
                      fundedValueToCost.ratio,
                  ),
        key: row.planSerial,
        marginAboveBreakeven: marginAboveBreakevenLabel(
            text,
            isPassRateMeasured ? row.marginAboveBreakeven : null,
        ),
        modeledEvPerAttempt: engineSlotText(text, modeled, (figures) =>
            estimateCurrency(text.format, figures.expectedNetPerAttempt),
        ),
        modeledFundedValue: engineSlotText(text, modeled, (figures) =>
            estimateCurrency(
                text.format,
                figures.expectedPayoutPerFundedAccount,
            ),
        ),
        modeledPassRate: engineSlotText(text, modeled, (figures) =>
            estimatePercent(
                text.format,
                figures.attemptPassProbability,
                figures.trials,
            ),
        ),
        modeledPayoutRate: engineSlotText(text, modeled, (figures) =>
            estimatePercent(
                text.format,
                figures.anyPayoutGivenFundedProbability,
                figures.trials,
            ),
        ),
        modeledPayoutsPerPaidFunded: engineSlotText(
            text,
            modeled,
            (figures) => {
                const perPaid = payoutsPerPaidFundedOf(figures);
                return perPaid === null
                    ? text.format.notApplicable
                    : text.format.number(perPaid, 2);
            },
        ),
        modeledUnavailableReason,
        passRate: formatSampledRate(
            text,
            accountsText,
            row.passRate,
            SampleKind.EvalAttempts,
            sampleThresholds,
        ),
        payoutRate: formatSampledRate(
            text,
            accountsText,
            row.payoutRate,
            SampleKind.FundedAccounts,
            sampleThresholds,
        ),
        payoutsPerPaidFunded: formatSampledCount(
            text,
            row.payoutsPerPaidFundedEstimate,
        ),
        plan: names.of(row.planSerial),
        realizedEvPerAttempt:
            row.realizedEvPerAttempt === null
                ? text.format.notApplicable
                : usdCentsText(
                      text.format,
                      roundCents(row.realizedEvPerAttempt),
                  ),
        sortValues: {
            attemptCost: row.attemptCost,
            attempts: row.attempts,
            averagePayout: row.averagePayout?.value ?? null,
            breakevenPassRate: decomposition?.breakevenPassRate.value ?? null,
            fundedValue: row.fundedValue?.value ?? null,
            fundedValueToAttemptCost: fundedValueToCost?.netToOne ?? null,
            marginAboveBreakeven:
                isPassRateMeasured && row.marginAboveBreakeven !== null
                    ? Number(row.marginAboveBreakeven)
                    : null,
            modeledEvPerAttempt: engineSlotNumber(
                modeled,
                (figures) => figures.expectedNetPerAttempt.value,
            ),
            modeledFundedValue: engineSlotNumber(
                modeled,
                (figures) => figures.expectedPayoutPerFundedAccount.value,
            ),
            modeledPassRate: engineSlotNumber(
                modeled,
                (figures) => figures.attemptPassProbability.value,
            ),
            modeledPayoutRate: engineSlotNumber(
                modeled,
                (figures) => figures.anyPayoutGivenFundedProbability.value,
            ),
            modeledPayoutsPerPaidFunded: engineSlotNumber(
                modeled,
                payoutsPerPaidFundedOf,
            ),
            passRate: measuredRateOf(
                row.passRate,
                SampleKind.EvalAttempts,
                sampleThresholds,
            ),
            payoutRate: measuredRateOf(
                row.payoutRate,
                SampleKind.FundedAccounts,
                sampleThresholds,
            ),
            payoutsPerPaidFunded:
                row.payoutsPerPaidFundedEstimate?.value ?? null,
            realizedEvPerAttempt: row.realizedEvPerAttempt,
        },
    };
}

function attemptThroughputCard(
    text: OverviewText,
    ledger: PortfolioLedger,
    firms: FirmNames,
    today: string,
): AttemptThroughputCardModel {
    const throughput = attemptThroughput(ledger, today);
    return {
        countingNote: text.t('attempts.countingNote'),
        meanPerActiveFirmPerMonth: formatOptionalMeanAttempts(
            text,
            throughput.meanPerActiveFirmPerMonth,
        ),
        meanPerMonth: text.format.number(throughput.meanPerMonth, 2),
        months: attemptThroughputMonthRows(throughput.months),
        perFirm: throughput.perFirm.map((row) =>
            firmAttemptThroughputRow(text, row, firms),
        ),
    };
}

function attemptThroughputMonthRows(
    months: AttemptThroughput['months'],
): readonly AttemptThroughputMonthRow[] {
    return months.map((month) => ({
        attempts: String(month.attempts),
        key: month.month,
        month: month.month,
    }));
}

function availableCentsOf(ledger: PortfolioLedger, today: string): UsdCents {
    return roundCents(bankrollOf(ledger, today).availableCents);
}

function averagePayoutNote(
    text: OverviewText,
    { count, mean }: Pick<PayoutSizeStats, 'count' | 'mean'>,
): null | string {
    if (mean === null) return null;
    const interval = paidAmountInterval(mean);
    return combinedNote(
        mean.n < count ? text.t('payoutSizes.copiesMerged') : null,
        interval === null
            ? null
            : text.t('payoutSizes.meanRange', {
                  lower: wholeDollarsText(text, interval.lower),
                  upper: wholeDollarsText(text, interval.upper),
              }),
    );
}

function averagePayoutOf(figures: DocumentedRunFigures): null | number {
    const perFunded = figures.payoutsPerFundedAccount.value;
    return perFunded > 0
        ? figures.expectedPayoutPerFundedAccount.value / perFunded
        : null;
}

function bankrollCard(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    ledger: PortfolioLedger,
    today: string,
    sampleThresholds: SampleThresholds,
    bankrollParameters: BankrollParameters,
    capUsage: PlanCapUsage,
    realizedRisk: null | RealizedLossRisk,
): BankrollCardModel {
    const bankroll = bankrollOf(ledger, today);
    const { dailyAccountCapacity } = bankrollParameters;
    const cheapestAttemptCents =
        dailyAccountCapacity === null || dailyAccountCapacity <= 0
            ? null
            : cheapestAttemptCostCentsOf(ledger, today);
    const capacityFillCents = capacityFillBudgetCentsOf(
        cheapestAttemptCents,
        dailyAccountCapacity,
    );
    const scaleInputs: BankrollScaleInputs = {
        capacityFillCents,
        cohortMultiple: pooledEndedCohortMultiple(ledger),
        planLimitCents:
            capacityFillCents === null
                ? null
                : planLimitBudgetCentsOf(cheapestAttemptCents, capUsage),
        sampleThresholds,
    };
    return {
        available: usdCentsText(text.format, usdCents(bankroll.availableCents)),
        deposits: usdCentsText(text.format, usdCents(bankroll.depositsCents)),
        lossRisk: bankrollLossRiskModelOf(
            text,
            accountsText,
            engineText,
            realizedRisk,
            pooledAttemptCostCentsOf(ledger) !== null,
        ),
        moneyWeightedReturn:
            bankroll.moneyWeightedReturn === null
                ? text.format.notApplicable
                : text.format.percent(bankroll.moneyWeightedReturn),
        reinvestedPayouts: usdCentsText(
            text.format,
            usdCents(bankroll.reinvestedPayoutsCents),
        ),
        scale: scaleModelAtBudget(text, scaleInputs, null),
        scaleInputs,
        undatedPaidPayoutsCaveat: undatedPaidPayoutsCaveatOf(
            text,
            bankroll.undatedPaidPayouts,
        ),
        withdrawals: usdCentsText(
            text.format,
            usdCents(bankroll.withdrawalsCents),
        ),
    };
}

function bankrollLossRiskModelOf(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    risk: null | RealizedLossRisk,
    hasAttempts: boolean,
): BankrollLossRiskModel {
    if (!hasAttempts || risk?.sampleCount === 0) {
        return {
            kind: BankrollLossRiskKind.Unavailable,
            reason: text.t('bankroll.lossRisk.noEndedAttempts'),
        };
    }
    if (risk === null) {
        return {
            kind: BankrollLossRiskKind.Unavailable,
            reason: text.t('bankroll.lossRisk.noAttemptCost'),
        };
    }
    if (risk.sampleNote !== null) {
        return {
            kind: BankrollLossRiskKind.Unavailable,
            reason: text.t('bankroll.lossRisk.sampleNote', {
                note: accountsPartText(accountsText, risk.sampleNote.message),
            }),
        };
    }
    const { batchLossProbability, minimumBudget } = risk;
    return {
        attemptPays:
            risk.attemptPaysRate === null
                ? text.format.notApplicable
                : formatSampledRateWithoutLevel(text, risk.attemptPaysRate),
        attemptsAtBankroll:
            risk.attempts === null
                ? null
                : text.t('shared.attempts', { count: risk.attempts }),
        batchLoss:
            batchLossProbability === null
                ? text.format.notApplicable
                : estimatePercent(
                      text.format,
                      batchLossProbability,
                      independentBatches(risk.sampleCount, risk.attempts ?? 1),
                  ),
        kind: BankrollLossRiskKind.Ready,
        minimumBudget:
            minimumBudget.value === null
                ? text.format.notApplicable
                : text.format.currency(minimumBudget.value),
        minimumBudgetNote:
            minimumBudget.value === null
                ? minimumBudgetNoteOf(text, engineText, minimumBudget.reason)
                : null,
        noPayout:
            risk.noPayoutProbability === null
                ? text.format.notApplicable
                : text.format.simulatedShare(
                      risk.noPayoutProbability,
                      independentBatches(risk.sampleCount, risk.attempts ?? 1),
                  ),
        sampleNote: text.t('bankroll.lossRisk.sample', {
            count: risk.sampleCount,
            days: text.format.number(risk.toFirstPayoutDays, 1),
        }),
    };
}

function bankrollParametersOf(queries: PortfolioQueries): BankrollParameters {
    const rulebook = queries[PortfolioSource.Rulebook].data;
    return (
        rulebook?.bankroll ?? {
            accountsPerSession: null,
            dailyAccountCapacity: null,
            defaultRoundBudgetCents: null,
            lossRiskThreshold: null,
            objectiveSwitchCents: null,
            roundGapDays: 14,
            sessionHoursPerDay: null,
        }
    );
}

function biggestWeaknessLine(
    text: OverviewText,
    analysis: FunnelWeaknessAnalysis,
    engine: EngineView,
): string {
    if (readyDocumentedFigures(engine) === null) {
        return text.t('funnel.pending');
    }
    const [first] = analysis.rows;
    if (first === undefined) {
        const stages = analysis.untested
            .map((gap) => `${gap.stageLabel} (${gap.plan})`)
            .join('; ');
        return stages === ''
            ? text.t('funnel.noWeakness')
            : text.t('funnel.noWeaknessUntested', { stages });
    }
    const samePlan = analysis.untested.filter((gap) => gap.key === first.key);
    const stages = samePlan.map((gap) => gap.stageLabel).join('; ');
    const largest = { gap: first.text, plan: first.plan };
    return stages === ''
        ? text.t('funnel.weakness.largest', largest)
        : text.t('funnel.weakness.largestUntested', { ...largest, stages });
}

function boardAccountLabels(
    accounts: readonly OverviewAccountRow[],
): ReadonlyMap<string, OverviewAccountRow> {
    return new Map(accounts.map((account) => [account.id, account]));
}

function boardFailures(load: PortfolioLoad): readonly PortfolioSource[] {
    return [
        ...new Set([
            ...(load.alerts.status === OverviewSectionStatus.Failed
                ? load.alerts.failed
                : []),
            ...(load.ledger.status === OverviewSectionStatus.Failed
                ? load.ledger.failed
                : []),
        ]),
    ];
}

function boardsFor(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    toolText: ToolPagesText,
    load: PortfolioLoad,
    accountStates: readonly AccountStateEntry[],
    userId: string,
    today: string,
): OverviewBoards {
    const failed = boardFailures(load);
    if (failed.length > 0) {
        return {
            kind: OverviewSectionStatus.Failed,
            message: text.t('gap.boardsFailed', {
                sources: sourceList(text, failed),
            }),
        };
    }
    if (
        load.alerts.status !== OverviewSectionStatus.Ready ||
        load.ledger.status !== OverviewSectionStatus.Ready
    ) {
        return { kind: OverviewSectionStatus.Pending };
    }
    const { accounts, rulebook } = load.alerts.rows;
    const { rows: ledgerRows } = load.ledger;
    const byId = boardAccountLabels(accounts);
    const activeIds = new Set(
        accounts
            .filter((account) => isActiveAccount(account))
            .map((account) => account.id),
    );
    const activeStates = accountStates.filter((entry) =>
        activeIds.has(entry.accountId),
    );
    const readinessInputs = readinessBoardInputsOf(
        accounts,
        activeStates,
        ledgerFirmCountsOf(ledgerRows, userId, today),
    );
    const readiness = payoutReadinessBoardOf(
        rulebook,
        readinessInputs.states,
        readinessInputs.overrides,
    );
    return {
        cushion: cushionBoardCard(
            text,
            accountsText,
            cushionBoardOf(rulebook, activeStates),
            byId,
        ),
        kind: OverviewSectionStatus.Ready,
        readiness: readinessBoardCard(
            text,
            accountsText,
            engineText,
            toolText,
            readiness,
            byId,
            ledgerRows.payouts,
            today,
        ),
    };
}

function breakEvenMonthOf(timeline: PortfolioTimelineResult): null | number {
    const months = timeline.breakEvenMonthValues;
    return months.length === 0 ? null : percentile(months, 50);
}

function bustSplitDisclosureFor(
    text: OverviewText,
    violations: PortfolioLoad['violations'],
    decisions: PortfolioLoad['decisions'],
): string {
    const failedSources = [
        ...(violations.status === OverviewSectionStatus.Failed
            ? violations.failed
            : []),
        ...(decisions.status === OverviewSectionStatus.Failed
            ? decisions.failed
            : []),
    ];
    if (failedSources.length > 0) {
        return text.t('funnel.bustSplit.failed', {
            sources: sourceList(text, failedSources),
        });
    }
    return text.t(
        violations.status === OverviewSectionStatus.Pending ||
            decisions.status === OverviewSectionStatus.Pending
            ? 'funnel.bustSplit.pending'
            : 'funnel.bustSplit.ready',
    );
}

function calendarHorizonDaysOf(tradingDays: number): number {
    return Math.round(
        (tradingDays * AVERAGE_DAYS_PER_MONTH) / TRADING_DAYS_PER_MONTH,
    );
}

function capacityFillBudgetCentsOf(
    cheapestAttemptCents: null | number,
    dailyAccountCapacity: null | number,
): null | number {
    return cheapestAttemptCents === null ||
        dailyAccountCapacity === null ||
        dailyAccountCapacity <= 0
        ? null
        : Math.round(dailyAccountCapacity * cheapestAttemptCents);
}

function capNote(
    text: OverviewText,
    used: number,
    cap: number,
    suspended: number,
): null | string {
    if (used > cap)
        return text.t('caps.overCap', { count: String(used - cap) });
    if (suspended === 0) return null;
    return text.t('caps.suspended', { count: suspended });
}

function capScopeNoteOf(
    text: OverviewText,
    unverifiedFirms: readonly string[],
    firmCount: number,
): null | string {
    if (unverifiedFirms.length === 0) return null;
    return unverifiedFirms.length >= firmCount
        ? text.t('caps.scopeUnknownForAll')
        : text.t('caps.scopeUnknown', { firms: unverifiedFirms.join(', ') });
}

function cheapestAttemptCostCentsOf(
    ledger: PortfolioLedger,
    today: string,
): null | number {
    const costs = realizedAttemptEconomics(
        ledger,
        today,
        DEFAULT_REALIZED_HORIZON_DAYS,
    )
        .perPlan.map((row) => row.attemptCost)
        .filter((cost): cost is number => cost !== null && cost > 0);
    return costs.length === 0 ? null : Math.min(...costs);
}

function checkedCount(
    text: OverviewText,
    status: LiveProximityCountStatus,
    count: number,
): string {
    return status === LiveProximityCountStatus.NotChecked
        ? text.t('liveProximity.notChecked')
        : String(count);
}

function checkedCountOf(
    status: LiveProximityCountStatus,
    count: null | number,
): null | number {
    return status === LiveProximityCountStatus.NotChecked ? null : count;
}

function checksGapAlerts(
    text: OverviewText,
    gap: SectionLoadGap,
): OverviewAlerts {
    switch (gap.status) {
        case OverviewSectionStatus.Failed: {
            return {
                kind: OverviewSectionStatus.Failed,
                message: text.t('alerts.failed', {
                    sources: sourceList(text, gap.failed),
                }),
            };
        }
        case OverviewSectionStatus.Pending: {
            return { kind: OverviewSectionStatus.Pending };
        }
    }
}

function checksLoad(
    queries: PortfolioQueries,
): SectionLoad<PortfolioCheckRows> {
    const statements = queries[PortfolioSource.FirmStatements];
    const rounds = queries[PortfolioSource.Rounds];
    const supplied = CHECK_SOURCES.filter(
        (source) => queries[source] !== undefined,
    );
    if (
        (statements !== undefined && statements.data === undefined) ||
        (rounds !== undefined && rounds.data === undefined)
    ) {
        return loadGap(queries, supplied);
    }
    return {
        rows: {
            firmStatements: statements?.data ?? [],
            rounds: rounds?.data ?? [],
        },
        status: OverviewSectionStatus.Ready,
    };
}

function concentrationBasisDisclosure(
    text: OverviewText,
    engineText: EngineText,
    retainedCushionDollars: null | number,
): string {
    return text.t('concentration.basis', {
        cushion:
            retainedCushionDollars === null
                ? 'none'
                : text.format.currency(retainedCushionDollars),
    });
}

function concentrationCard(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    concentration: FirmProfitConcentration,
    rulebook: RulebookParameters,
    firms: FirmNames,
): ProfitConcentrationCardModel {
    return {
        caveats: concentration.firms.flatMap((firm) =>
            concentrationCaveatOf(text, accountsText, firm, firms),
        ),
        disclosures: [
            concentrationBasisDisclosure(
                text,
                engineText,
                concentration.retainedCushionDollars,
            ),
            text.t('concentration.whereProfitSits'),
            text.t('concentration.modeledFirmsOnly'),
        ],
        rows: concentration.firms.map((firm) => {
            const firmKey: FirmKey = {
                firmId: firm.firmId,
                kind: FirmKeyKind.Modeled,
            };
            const { payoutsSinceLastMovedLive: since, recentPayouts } = firm;
            return {
                firm: firms.of(firmKey),
                fundedAccounts: String(firm.fundedAccounts),
                inProfit: String(firm.inProfitAccounts),
                key: firmKeyId(firmKey),
                recentPayouts: text.t('concentration.recentPayouts', {
                    amount: usdCentsText(
                        text.format,
                        usdCents(recentPayouts.cents),
                    ),
                    count: recentPayouts.count,
                    days: String(concentration.recentDays),
                }),
                sinceMovedLive: text.t('concentration.sinceLive', {
                    amount: usdCentsText(text.format, usdCents(since.cents)),
                    count: since.count,
                    date:
                        since.since === null
                            ? 'never'
                            : text.format.date(since.since),
                }),
                sortValues: {
                    inProfit: firm.inProfitAccounts,
                    recentPayouts: recentPayouts.cents,
                    sinceMovedLive: since.cents,
                    withdrawable: firm.withdrawableCents,
                    withdrawableShare: firm.withdrawableShare,
                },
                withdrawable: usdCentsText(text.format, firm.withdrawableCents),
                withdrawableShare: text.format.optionalPercent(
                    firm.withdrawableShare,
                ),
            };
        }),
        thresholdNote: concentrationThresholdNote(text, rulebook),
    };
}

function concentrationCaveatOf(
    text: OverviewText,
    accountsText: AccountsText,
    firm: FirmConcentration,
    firms: FirmNames,
): readonly string[] {
    const values = {
        firm: firms.of({ firmId: firm.firmId, kind: FirmKeyKind.Modeled }),
        stale: firm.staleAccounts,
        unreadable: firm.unreadableAccounts,
    };
    const outdated =
        firm.staleAccounts === 0
            ? firm.unreadableAccounts === 0
                ? null
                : text.t('concentration.caveat.unreadable', values)
            : text.t(
                  firm.unreadableAccounts === 0
                      ? 'concentration.caveat.stale'
                      : 'concentration.caveat.both',
                  values,
              );
    return [
        ...(outdated === null ? [] : [outdated]),
        ...(firm.accountsWithoutBalance === 0
            ? []
            : [
                  text.t('concentration.caveat.noBalance', {
                      count: firm.accountsWithoutBalance,
                      firm: values.firm,
                  }),
              ]),
        ...(firm.restartedAccounts === 0
            ? []
            : [
                  text.t('concentration.caveat.newBalance', {
                      count: firm.restartedAccounts,
                      firm: values.firm,
                  }),
              ]),
        ...(firm.unknownPersonalCushions === 0
            ? []
            : [
                  text.t('concentration.caveat.unknownCushion', {
                      firm: values.firm,
                      note: accountsPartText(
                          accountsText,
                          UNKNOWN_PERSONAL_CUSHION_NOTE,
                      ),
                  }),
              ]),
    ];
}

function concentrationFor(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    load: PortfolioLoad,
    context: AlertContext | null,
    firms: FirmNames,
): OverviewConcentration {
    switch (load.alerts.status) {
        case OverviewSectionStatus.Failed: {
            return {
                kind: OverviewSectionStatus.Failed,
                message: text.t('gap.concentrationFailed', {
                    sources: sourceList(text, load.alerts.failed),
                }),
            };
        }
        case OverviewSectionStatus.Pending: {
            return { kind: OverviewSectionStatus.Pending };
        }
        case OverviewSectionStatus.Ready: {
            return context === null
                ? { kind: OverviewSectionStatus.Pending }
                : {
                      kind: OverviewSectionStatus.Ready,
                      model: concentrationCard(
                          text,
                          accountsText,
                          engineText,
                          firmProfitConcentrationOfContext(context),
                          load.alerts.rows.rulebook,
                          firms,
                      ),
                  };
        }
    }
}

function concentrationThresholdNote(
    text: OverviewText,
    rulebook: RulebookParameters,
): string {
    const {
        firmProfitConcentrationCount: count,
        firmProfitConcentrationShare: share,
    } = rulebook.alerts;
    if (share === null) {
        return count === null
            ? text.t('concentration.limits.off')
            : text.t('concentration.limits.count', { count: String(count) });
    }
    return count === null
        ? text.t('concentration.limits.share', {
              share: text.format.percent(share),
          })
        : text.t('concentration.limits.both', {
              count: String(count),
              share: text.format.percent(share),
          });
}

function confirmedTriggerSource(
    triggers: readonly LiveTransitionTrigger[],
    kind: LiveTriggerKind,
): null | PolicyQuote {
    for (const trigger of triggers) {
        const { source } = trigger;
        if (
            trigger.kind === kind &&
            source?.verification === PolicyVerification.Confirmed
        ) {
            return source;
        }
    }
    return null;
}

function conversionEvText(
    text: OverviewText,
    documented: EngineSlot<DocumentedRunFigures> | undefined,
    values: EngineSlot<PlanValuesFigures> | undefined,
): string {
    if (documented === undefined || values === undefined) {
        return text.format.notApplicable;
    }
    if (
        documented.kind === EngineSlotKind.Ready &&
        values.kind === EngineSlotKind.Ready
    ) {
        const conversion = modeledConversionEvOf(documented, values);
        return conversion === null
            ? UNAVAILABLE_FIGURE
            : text.format.currency(conversion);
    }
    return documented.kind === EngineSlotKind.Pending ||
        values.kind === EngineSlotKind.Pending
        ? PENDING_FIGURE
        : UNAVAILABLE_FIGURE;
}

function costCard(
    text: OverviewText,
    accountsText: AccountsText,
    ledger: PortfolioLedger,
    names: PlanNames,
    firms: FirmNames,
    sampleThresholds: SampleThresholds,
    engine: EngineView,
): CostCardModel {
    const analytics = costAnalytics(ledger, modeledCostMap(engine));
    const reconciliation = feeReconciliation(ledger);
    return {
        byAccountSize: analytics.byAccountSize.map((row) => ({
            accountSize: text.format.compactCurrency(row.accountSize),
            attempts: String(row.attempts),
            attemptsSampleLevel: sampleAdequacy(
                SampleKind.EvalAttempts,
                row.attempts,
                sampleThresholds,
            ),
            costPerAttempt: optionalWholeDollars(text, row.costPerAttempt),
            key: String(row.accountSize),
            sortValues: {
                accountSize: row.accountSize,
                attempts: row.attempts,
                costPerAttempt: row.costPerAttempt,
                spend: row.spend,
            },
            spend: usdCentsText(text.format, row.spend),
        })),
        byFirm: analytics.byFirm.map((row) => ({
            amount: usdCentsText(text.format, row.spend),
            firm: firms.of(row.firmKey),
            key: firmKeyId(row.firmKey),
            sortValues: { amount: row.spend },
        })),
        byFirmAttemptCost: analytics.byFirmAttemptCost.map((row) => ({
            attempts: String(row.attempts),
            attemptsSampleLevel: sampleAdequacy(
                SampleKind.EvalAttempts,
                row.attempts,
                sampleThresholds,
            ),
            costPerAttempt: optionalWholeDollars(text, row.costPerAttempt),
            firm: firms.of(row.firmKey),
            impliedAttempts: firmImpliedAttemptsText(text, row),
            key: firmKeyId(row.firmKey),
            retryFeeAttempts: String(row.retryFeeAttempts),
            sortValues: {
                attempts: row.attempts,
                costPerAttempt: row.costPerAttempt,
                impliedAttempts: row.impliedAttempts,
                retryFeeAttempts: row.retryFeeAttempts,
            },
        })),
        byKind: Object.values(FeeKind)
            .filter((kind) => analytics.byKind[kind] !== 0)
            .map((kind) => ({
                amount: usdCentsText(text.format, analytics.byKind[kind]),
                key: kind,
                kind: feeKindLabel(accountsText, kind),
                sortValues: { amount: analytics.byKind[kind] },
            })),
        disclosures: [
            ...costCardDisclosures(text, analytics, engine),
            ...analytics.byFirmAttemptCost
                .map((row) => firmImpliedAttemptsNote(text, row, firms))
                .filter((note) => note !== null),
            ...(analytics.unresolvedAccounts === 0
                ? []
                : [
                      text.t('costs.unresolvedSpend', {
                          amount: usdCentsText(
                              text.format,
                              analytics.unresolvedSpend,
                          ),
                          count: analytics.unresolvedAccounts,
                      }),
                  ]),
            ...(analytics.ledgerOnlyAccounts === 0
                ? []
                : [
                      text.t('costs.ledgerOnlySpend', {
                          amount: usdCentsText(
                              text.format,
                              analytics.ledgerOnlySpend,
                          ),
                          count: analytics.ledgerOnlyAccounts,
                      }),
                  ]),
        ],
        discountsByFirm: reconciliation.byFirm
            .filter((row) => row.discountCents !== 0)
            .map((row) => firmDiscountRow(text, row, firms)),
        discountsNote: excludedFeeRowsNoteOf(
            text,
            reconciliation.excludedFeeRows,
        ),
        perPlan: analytics.perPlan.map((row) => ({
            acquisitionSpend: usdCentsText(text.format, row.acquisitionSpend),
            attempts: String(row.attempts),
            attemptsSampleLevel: sampleAdequacy(
                SampleKind.EvalAttempts,
                row.attempts,
                sampleThresholds,
            ),
            costPerAttempt: optionalWholeDollars(text, row.costPerAttempt),
            costPerFunded: optionalWholeDollars(text, row.costPerFundedAccount),
            fundedAccounts: String(row.fundedAccounts),
            fundedSampleLevel: sampleAdequacy(
                SampleKind.FundedAccounts,
                row.fundedAccounts,
                sampleThresholds,
            ),
            impliedAttempts:
                row.impliedAttempts === null
                    ? text.format.notApplicable
                    : text.format.number(row.impliedAttempts, 1),
            key: row.planSerial,
            modeled: modeledCostText(
                text,
                row.modeledCostPerFundedAccount,
                documentedSlotOf(engine, row.planSerial),
            ),
            modeledUnavailableReason: modeledGapReasonOf(
                text,
                engine,
                row.planSerial,
            ),
            pendingEvalAccounts: String(row.pendingEvalAccounts),
            pendingSpend: usdCentsText(
                text.format,
                row.pendingAcquisitionSpend,
            ),
            plan: names.of(row.planSerial),
            realizedMinusModeled:
                row.modeledCostPerFundedAccount !== null &&
                row.realizedMinusModeled === null
                    ? text.format.notApplicable
                    : modeledCostText(
                          text,
                          row.realizedMinusModeled,
                          documentedSlotOf(engine, row.planSerial),
                          (cents) =>
                              text.format.signedCurrency(
                                  cents / CENTS_PER_DOLLAR,
                              ),
                      ),
            sortValues: {
                acquisitionSpend: row.acquisitionSpend,
                attempts: row.attempts,
                costPerAttempt: row.costPerAttempt,
                costPerFunded: row.costPerFundedAccount,
                fundedAccounts: row.fundedAccounts,
                impliedAttempts: row.impliedAttempts,
                modeled: row.modeledCostPerFundedAccount,
                pendingEvalAccounts: row.pendingEvalAccounts,
                pendingSpend: row.pendingAcquisitionSpend,
                realizedMinusModeled: row.realizedMinusModeled,
            },
        })),
    };
}

function costCardDisclosures(
    text: OverviewText,
    analytics: ReturnType<typeof costAnalytics>,
    engine: EngineView,
): string[] {
    const ready = readyDocumentedFigures(engine);
    return [
        text.t('attempts.endedNote'),
        ready === null
            ? engine.failure === null
                ? text.t('costs.modeledCost.pending')
                : text.t('costs.modeledCost.failed', {
                      error: periodTerminated(engine.failure),
                  })
            : text.t('costs.modeledCost.ready', {
                  trials: formatTrials(text, ready.trials),
              }),
    ];
}

function cushionBoardCard(
    text: OverviewText,
    accountsText: AccountsText,
    board: ReturnType<typeof cushionBoardOf>,
    accounts: ReadonlyMap<string, OverviewAccountRow>,
): CushionBoardCardModel {
    return {
        disclosure: text.t('boards.cushion.disclosure'),
        rows: board.rows.map((row) => cushionBoardRow(text, row, accounts)),
        unavailable: board.unavailable.map((row) =>
            unavailableAccountRow(
                row.accountId,
                accounts,
                accountStateUnavailableText(
                    accountsText,
                    accounts.get(row.accountId),
                    row.reason,
                ),
                isNewBalanceNeeded(row.reason),
            ),
        ),
    };
}

function cushionBoardRow(
    text: OverviewText,
    row: CushionBoardEntry,
    accounts: ReadonlyMap<string, OverviewAccountRow>,
): CushionBoardRow {
    const account = accounts.get(row.accountId);
    return {
        account: account?.label ?? row.accountId,
        asOf: row.asOf,
        basis: text.t(`boards.cushion.basis.${row.ratio.basis}`),
        cushion: optionalCents(text, row.cushionCents),
        floor: optionalCents(text, dashboardCentsOf(account, row.floorCents)),
        key: row.accountId,
        lossesLeft: text.format.notApplicable,
    };
}

function dashboardCentsOf(
    account: OverviewAccountRow | undefined,
    nominal: null | UsdCents,
): null | UsdCents {
    if (nominal === null || account === undefined) return nominal;
    const zero = nominalBalanceOf(
        dollars(0),
        account.dashboardConvention,
        dollars(account.accountSize),
    );
    return usdCents(nominal - usdCentsFromDollars(zero));
}

function decisionsLoad(
    queries: PortfolioQueries,
): SectionLoad<readonly OverviewDecisionRow[]> {
    const decisions = queries[PortfolioSource.Decisions].data;
    return decisions === undefined
        ? loadGap(queries, [PortfolioSource.Decisions])
        : { rows: decisions, status: OverviewSectionStatus.Ready };
}

function diversificationCard(
    text: OverviewText,
    ledger: PortfolioLedger,
    firms: FirmNames,
): DiversificationCardModel {
    const shares = diversification(ledger);
    return {
        funding: shares.funding.map((share) => shareRow(text, share, firms)),
        payouts: shares.payouts.map((share) => shareRow(text, share, firms)),
    };
}

function documentedSlotOf(
    engine: EngineView,
    planSerial: string,
): EngineSlot<DocumentedRunFigures> | undefined {
    return soleEngineOfPlan(engine, planSerial)?.documented;
}

function engineHorizonTradingDaysOf(engine: EngineView): null | number {
    return readyDocumentedFigures(engine)?.fundedHorizonDays ?? null;
}

function engineRequestsOfLedger(
    ledger: PortfolioLedger,
    rulebook: null | RulebookParameters,
): readonly OverviewRequest[] {
    return rulebook === null
        ? []
        : overviewRequestsFor(heldPlanInputsOf(ledger), rulebook);
}

function engineSlotNumber<Figures>(
    slot: EngineSlot<Figures> | undefined,
    read: (figures: Figures) => null | number,
): null | number {
    return slot?.kind === EngineSlotKind.Ready ? read(slot.figures) : null;
}

function engineSlotText<Figures>(
    text: OverviewText,
    slot: EngineSlot<Figures> | undefined,
    ready: (figures: Figures) => string,
): string {
    if (slot === undefined) return text.format.notApplicable;
    switch (slot.kind) {
        case EngineSlotKind.Failed:
        case EngineSlotKind.Refused: {
            return UNAVAILABLE_FIGURE;
        }
        case EngineSlotKind.Pending: {
            return PENDING_FIGURE;
        }
        case EngineSlotKind.Ready: {
            return ready(slot.figures);
        }
    }
}

function engineViewOf(
    engineText: EngineText,
    engine: OverviewEngine,
    requests: readonly OverviewRequest[],
    rulebook: RulebookState,
): EngineView {
    const plans = new Map<string, PlanEngine>();
    const values = new Map<string, EngineSlot<PlanValuesFigures>>();
    for (const request of requests) {
        if (request.kind === OverviewRequestKind.PlanValues) {
            values.set(
                policyKeyOf(request.planSerial, request.optIns),
                engineSlotOf(engine, request, (result) =>
                    result.kind === OverviewRequestKind.PlanValues
                        ? result.figures
                        : null,
                ),
            );
            continue;
        }
        if (request.kind !== OverviewRequestKind.DocumentedRun) continue;
        const policyKey = policyKeyOf(request.planSerial, request.optIns);
        const optimumRequest = requests.find(
            (candidate) =>
                candidate.kind === OverviewRequestKind.PayoutSizeOptimum &&
                policyKeyOf(candidate.planSerial, candidate.optIns) ===
                    policyKey,
        );
        plans.set(policyKey, {
            documented: engineSlotOf(engine, request, (result) =>
                result.kind === OverviewRequestKind.DocumentedRun
                    ? result.figures
                    : null,
            ),
            documentedRequest: request,
            optimum: engineSlotOf(engine, optimumRequest, (result) =>
                result.kind === OverviewRequestKind.PayoutSizeOptimum
                    ? result.figures
                    : null,
            ),
            optimumRequest,
            optIns: request.optIns,
            planSerial: request.planSerial,
        });
    }
    return {
        failure: groupFailureOf(engine, OverviewRequestGroup.Policy),
        plans,
        rulebookStatus: rulebook.status,
        ruleLabel: documentedRuleLabel(
            engineText,
            rulebookDeviation(rulebook.parameters ?? DEFAULT_RULEBOOK),
        ),
        values,
    };
}

function eventsFrom(
    accountStatesSource: null | PortfolioLoad['ledger'],
): readonly LedgerEventRow[] | undefined {
    if (accountStatesSource === null) return undefined;
    return accountStatesSource.status === OverviewSectionStatus.Ready
        ? accountStatesSource.rows.events
        : undefined;
}

function evSourcesCard(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    ledger: PortfolioLedger,
    names: PlanNames,
    today: string,
    view: EngineView,
    engine: OverviewEngine,
    entries: readonly AccountFromStateEntry[],
): EvSourcesCardModel {
    const realized = new Map(
        realizedAttemptEconomics(
            ledger,
            today,
            realizedHorizonDaysOf(view),
        ).perPlan.map((row) => [row.planSerial, row.realizedEvPerAttempt]),
    );
    const slotOfPolicy = (planSerial: string, optIns: PlanOptIns) => {
        const key = policyKeyOf(planSerial, optIns);
        return {
            documented: view.plans.get(key)?.documented,
            values: view.values.get(key),
        };
    };
    const groups = heldPolicyGroupsOf(ledger);
    const policyNames = policyNamesOf(text, accountsText, names, groups);
    const fundedEntries = entries.filter((entry) => entry.isFunded);
    const fromStateOf = (entry: AccountFromStateEntry) =>
        engineSlotOf(engine, entry.request, (result) =>
            result.kind === OverviewRequestKind.AccountFromState
                ? result.figures
                : null,
        );
    const planNotes = groups.flatMap((group) => {
        const { values } = slotOfPolicy(group.planSerial, group.optIns);
        if (values?.kind !== EngineSlotKind.Ready) return [];
        const plan = policyNames.of(group.planSerial, group.optIns);
        return [
            ...labelledAssumptionLines(
                engineText,
                text.t('evSources.freshFunded', { plan }),
                values.figures.freshFundedValue.liveTransfer,
            ),
            ...labelledAssumptionLines(
                engineText,
                text.t('evSources.freshFunded', { plan }),
                values.figures.freshFundedValue.cumulativePayoutTrigger,
            ),
            ...labelledAssumptionLines(
                engineText,
                text.t('evSources.freshEval', { plan }),
                values.figures.valueFreshEval.liveTransfer,
            ),
            ...labelledAssumptionLines(
                engineText,
                text.t('evSources.freshEval', { plan }),
                values.figures.valueFreshEval.cumulativePayoutTrigger,
            ),
        ];
    });
    const accountNotes = fundedEntries.flatMap((entry) => {
        const fromState = fromStateOf(entry);
        return fromState.kind === EngineSlotKind.Ready
            ? [
                  ...labelledAssumptionLines(
                      engineText,
                      text.t('evSources.ownState', { account: entry.label }),
                      fromState.figures.valueNow.liveTransfer,
                  ),
                  ...labelledAssumptionLines(
                      engineText,
                      text.t('evSources.ownState', { account: entry.label }),
                      fromState.figures.valueNow.cumulativePayoutTrigger,
                  ),
              ]
            : [];
    });
    return {
        accounts: fundedEntries.map((entry) => {
            const { values } = slotOfPolicy(
                entry.planSerial,
                entry.request.optIns,
            );
            const fromState = fromStateOf(entry);
            return {
                account: entry.label,
                freshFundedValue: engineSlotText(text, values, (figures) =>
                    estimateCurrency(
                        text.format,
                        figures.freshFundedValue.creditFree,
                    ),
                ),
                heldInFundedProgress: heldInFundedProgressText(
                    text,
                    values,
                    fromState,
                ),
                key: entry.accountId,
                plan: text.format.planName(entry.plan),
                sortValues: {
                    freshFundedValue: engineSlotNumber(
                        values,
                        (figures) => figures.freshFundedValue.creditFree.value,
                    ),
                    heldInFundedProgress: heldInFundedProgressOf(
                        values,
                        fromState,
                    ),
                    valueNow: engineSlotNumber(
                        fromState,
                        (figures) => figures.valueNow.creditFree.value,
                    ),
                },
                valueNow: engineSlotText(text, fromState, (figures) =>
                    estimateCurrency(text.format, figures.valueNow.creditFree),
                ),
            };
        }),
        disclosures: [
            text.t('evSources.conversion'),
            text.t('evSources.heldNote'),
            text.t('evSources.realizedNote'),
        ],
        heldLabel: text.t('evSources.heldLabel'),
        liveTransferNotes: [...planNotes, ...accountNotes],
        plans: groups.map((group) => {
            const { documented, values } = slotOfPolicy(
                group.planSerial,
                group.optIns,
            );
            const realizedEv = realized.get(group.planSerial) ?? null;
            return {
                attemptCost: engineSlotText(text, documented, (figures) =>
                    estimateCurrency(text.format, figures.costPerAttempt),
                ),
                freshFundedValue: engineSlotText(text, values, (figures) =>
                    estimateCurrency(
                        text.format,
                        figures.freshFundedValue.creditFree,
                    ),
                ),
                key: group.policyKey,
                modeledConversionEv: conversionEvText(text, documented, values),
                passRate: engineSlotText(text, documented, (figures) =>
                    estimatePercent(
                        text.format,
                        figures.attemptPassProbability,
                        figures.trials,
                    ),
                ),
                plan: policyNames.of(group.planSerial, group.optIns),
                realizedConversionEv:
                    realizedEv === null
                        ? text.format.notApplicable
                        : usdCentsText(text.format, roundCents(realizedEv)),
                sortValues: {
                    attemptCost: engineSlotNumber(
                        documented,
                        (figures) => figures.costPerAttempt.value,
                    ),
                    freshFundedValue: engineSlotNumber(
                        values,
                        (figures) => figures.freshFundedValue.creditFree.value,
                    ),
                    modeledConversionEv: modeledConversionEvOf(
                        documented,
                        values,
                    ),
                    passRate: engineSlotNumber(
                        documented,
                        (figures) => figures.attemptPassProbability.value,
                    ),
                    realizedConversionEv: realizedEv,
                },
            };
        }),
    };
}

function evSourcesFor(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    load: PortfolioLoad,
    userId: string,
    today: string,
    accountStates: readonly AccountStateEntry[],
    engine: OverviewEngine,
): OverviewEvSources {
    const ready = readyRowsOf(text, load, 'evSourcesFailed');
    if (ready.kind !== OverviewSectionStatus.Ready) return ready;
    const computed = ledgerOrDateFailure(() => {
        const ledger = PortfolioLedger.fromRows(userId, ready.ledger);
        const view = engineViewOf(
            engineText,
            engine,
            [
                ...engineRequestsOfLedger(ledger, load.rulebook),
                ...valueRequestsOfLedger(ledger, load.rulebook),
            ],
            rulebookStateOf(load),
        );
        return evSourcesCard(
            text,
            accountsText,
            engineText,
            ledger,
            planNames(text, ledger),
            today,
            view,
            engine,
            accountFromStateEntriesOf(load, userId, today, accountStates),
        );
    });
    return computed.kind === OverviewSectionStatus.Ready
        ? { kind: OverviewSectionStatus.Ready, model: computed.value }
        : {
              kind: OverviewSectionStatus.Failed,
              message: text.t('gap.evSourcesStoredDate', {
                  error: periodTerminated(computed.message),
              }),
          };
}

function excludedFeeRowsNoteOf(
    text: OverviewText,
    excludedFeeRows: number,
): null | string {
    if (excludedFeeRows === 0) return null;
    return text.t('costs.excludedFeeRows', { count: excludedFeeRows });
}

function expectedNetCard(
    text: OverviewText,
    engineText: EngineText,
    names: PolicyNames,
    engine: EngineView,
    slots: ReadonlyMap<string, number>,
): ExpectedNetCardModel {
    const plans = [...engine.plans];
    if (plans.length === 0) {
        return {
            disclosures: [],
            refused: [],
            rows: [],
            ...noRequestStatusOf(text, engine.rulebookStatus, 'expectedNet'),
        };
    }
    const allSlots = plans.flatMap(([, plan]) => [
        plan.documented,
        plan.optimum,
    ]);
    const status = allSlots.some((slot) => slot.kind === EngineSlotKind.Failed)
        ? ExpectedNetStatus.Failed
        : allSlots.some((slot) => slot.kind === EngineSlotKind.Pending)
          ? ExpectedNetStatus.Pending
          : ExpectedNetStatus.Ready;
    const isOptimumComparable = plans.every(
        ([, plan]) =>
            plan.documented.kind !== EngineSlotKind.Ready ||
            plan.optimum.kind === EngineSlotKind.Ready,
    );
    const ranked = payoutPolicySensitivity(
        plans.flatMap(([key, plan]) =>
            sensitivityEntryOf(key, plan, isOptimumComparable),
        ),
    );
    const optimumCount = ranked.filter(
        (entry) => entry.optimumRank !== null,
    ).length;
    return {
        disclosures: [
            text.t('expectedNet.fractionalBasis'),
            ...(!isOptimumComparable && ranked.length > 0
                ? [
                      engineText.t(
                          'advisor.payoutPolicySensitivity.optimumMissing',
                      ),
                  ]
                : []),
            ...plans.flatMap(([, plan]) =>
                plan.optimum.kind === EngineSlotKind.Ready &&
                plan.optimum.figures.creditSensitive
                    ? text.t('expectedNet.creditSensitive', {
                          plan: names.of(plan.planSerial, plan.optIns),
                      })
                    : [],
            ),
        ],
        refused: plans.flatMap(([, plan]) => {
            const label = names.of(plan.planSerial, plan.optIns);
            return [
                ...refusalOf(
                    text,
                    label,
                    plan.documented,
                    plan.documentedRequest,
                ),
                ...(plan.optimumRequest === undefined
                    ? []
                    : refusalOf(
                          text,
                          label,
                          plan.optimum,
                          plan.optimumRequest,
                      )),
            ];
        }),
        rows: plans.map(([key, plan]) =>
            expectedNetRow(
                text,
                engineText,
                names.of(plan.planSerial, plan.optIns),
                key,
                plan,
                slots.get(key) ?? 0,
                ranked.find((entry) => entry.planKey === key),
                ranked.length,
                optimumCount,
            ),
        ),
        status,
        statusNote:
            status === ExpectedNetStatus.Failed
                ? text.t('shared.engineFailure', {
                      error: periodTerminated(
                          engine.failure ?? text.t('shared.notAvailable'),
                      ),
                  })
                : status === ExpectedNetStatus.Pending
                  ? text.t('run.computing')
                  : null,
    };
}

function expectedNetFigure<Figures extends MonthlyNetFigures>(
    text: OverviewText,
    slot: EngineSlot<Figures>,
    slotCount: number,
    requestSizeOf: (figures: Figures) => number,
): ExpectedNetFigure {
    switch (slot.kind) {
        case EngineSlotKind.Failed:
        case EngineSlotKind.Refused: {
            return unavailableFigure(UNAVAILABLE_FIGURE);
        }
        case EngineSlotKind.Pending: {
            return unavailableFigure(PENDING_FIGURE);
        }
        case EngineSlotKind.Ready: {
            const { figures } = slot;
            return {
                creditFree: estimateCurrency(
                    text.format,
                    figures.expectedMonthlyRealizedNet,
                ),
                creditInclusive: estimateCurrency(
                    text.format,
                    figures.expectedMonthlyNet,
                ),
                requestSize: text.format.currency(requestSizeOf(figures)),
                sortValues: {
                    creditFree: figures.expectedMonthlyRealizedNet.value,
                    creditInclusive: figures.expectedMonthlyNet.value,
                    requestSize: requestSizeOf(figures),
                    totalCreditFree:
                        figures.expectedMonthlyRealizedNet.value * slotCount,
                },
                totalCreditFree: text.format.currency(
                    figures.expectedMonthlyRealizedNet.value * slotCount,
                ),
            };
        }
    }
}

function expectedNetKpi(
    text: OverviewText,
    engine: EngineView,
    slots: ReadonlyMap<string, number>,
): OverviewKpi {
    const base = {
        kind: OverviewKpiKind.ExpectedNet,
        label: text.t('kpis.expectedNet.label'),
        note: null,
    } as const;
    const held = [...engine.plans].flatMap(([serial, plan]) => {
        const count = slots.get(serial) ?? 0;
        return count > 0 ? { count, plan } : [];
    });
    if (
        engine.plans.size === 0 &&
        engine.rulebookStatus === OverviewSectionStatus.Failed
    ) {
        return {
            ...base,
            detail: sourceFailedText(text, [PortfolioSource.Rulebook]),
            state: KpiState.Failed,
            value: text.format.notApplicable,
        };
    }
    if (
        engine.plans.size === 0 &&
        engine.rulebookStatus === OverviewSectionStatus.Pending
    ) {
        return {
            ...base,
            detail: text.t('kpis.expectedNet.pending'),
            state: KpiState.Pending,
            value: PENDING_FIGURE,
        };
    }
    if (held.length === 0) {
        return {
            ...base,
            detail: text.t('kpis.expectedNet.noSlot'),
            state: KpiState.Ready,
            value: text.format.notApplicable,
        };
    }
    if (
        held.some(({ plan }) => plan.documented.kind === EngineSlotKind.Failed)
    ) {
        return {
            ...base,
            detail: text.t('shared.engineFailure', {
                error: periodTerminated(
                    engine.failure ?? text.t('shared.notAvailable'),
                ),
            }),
            state: KpiState.Failed,
            value: text.format.notApplicable,
        };
    }
    if (
        held.some(({ plan }) => plan.documented.kind === EngineSlotKind.Pending)
    ) {
        return {
            ...base,
            detail: text.t('kpis.expectedNet.pending'),
            state: KpiState.Pending,
            value: PENDING_FIGURE,
        };
    }
    const answered = held.flatMap(({ count, plan }) =>
        plan.documented.kind === EngineSlotKind.Ready
            ? { count, figures: plan.documented.figures }
            : [],
    );
    const totalSlots = answered.reduce((sum, row) => sum + row.count, 0);
    if (totalSlots === 0) {
        return {
            ...base,
            detail: text.t('kpis.expectedNet.allRefused'),
            state: KpiState.Ready,
            value: text.format.notApplicable,
        };
    }
    const weighted = (
        pick: (figures: DocumentedRunFigures) => number,
    ): number =>
        answered.reduce((sum, row) => sum + pick(row.figures) * row.count, 0) /
        totalSlots;
    const creditFree = weighted(
        (figures) => figures.expectedMonthlyRealizedNet.value,
    );
    const creditInclusive = weighted(
        (figures) => figures.expectedMonthlyNet.value,
    );
    const excludedSlots =
        held.reduce((sum, row) => sum + row.count, 0) - totalSlots;
    return {
        ...base,
        detail: text.t('kpis.expectedNet.ready', {
            excluded: excludedSlots,
            slots: totalSlots,
        }),
        note: text.t('kpis.expectedNet.basis', {
            inclusive: text.format.currency(creditInclusive),
        }),
        state: KpiState.Ready,
        value: text.format.currency(creditFree),
    };
}

function expectedNetLabels(
    text: OverviewText,
    plan: PlanEngine,
): ExpectedNetLabels {
    const { enginePolicy, run } = plan.documentedRequest.spec;
    const ready =
        plan.documented.kind === EngineSlotKind.Ready
            ? plan.documented.figures
            : null;
    return {
        creditBasis: text.t('expectedNet.creditBasis'),
        lifetimeCapBasis: lifetimeCapBasisText(
            text,
            enginePolicy.lifetimePayoutCapBasis,
            enginePolicy.lifetimePayoutCapOverride ?? undefined,
        ),
        payoutPolicy: payoutPolicyLabel(
            text,
            ready?.payoutRequestSize ??
                overviewDocumentedRequestOf(plan.documentedRequest),
        ),
        retainedCushion: retainedCushionLabel(
            text,
            enginePolicy,
            ready?.minRetainedCushion ?? null,
        ),
        startBasis: text.t('expectedNet.startBasis'),
        trials: formatTrials(text, ready?.trials ?? run.trials),
    };
}

function expectedNetRow(
    text: OverviewText,
    engineText: EngineText,
    label: string,
    key: string,
    plan: PlanEngine,
    slotCount: number,
    rank: PayoutPolicySensitivityRankedEntry | undefined,
    rankedCount: number,
    optimumCount: number,
): ExpectedNetRow {
    return {
        activeSlots: String(slotCount),
        documented: expectedNetFigure(
            text,
            plan.documented,
            slotCount,
            (figures) => figures.payoutRequestSize,
        ),
        key,
        labels: expectedNetLabels(text, plan),
        liveTransferNotes: liveTransferNotesOf(text, engineText, plan),
        optimum: expectedNetFigure(
            text,
            plan.optimum,
            slotCount,
            (figures) => figures.requestSize,
        ),
        plan: label,
        policySensitiveNote:
            rank?.payoutPolicySensitive === true
                ? engineText.t('advisor.payoutPolicySensitivity.sensitive')
                : null,
        rankDocumented:
            rank === undefined
                ? text.format.notApplicable
                : text.t('expectedNet.rank', {
                      rank: String(rank.documentedRank),
                      total: String(rankedCount),
                  }),
        rankOptimum:
            rank?.optimumRank === null || rank?.optimumRank === undefined
                ? text.format.notApplicable
                : text.t('expectedNet.rank', {
                      rank: String(rank.optimumRank),
                      total: String(optimumCount),
                  }),
        sortValues: {
            activeSlots: slotCount,
            rankDocumented: rank?.documentedRank ?? null,
            rankOptimum: rank?.optimumRank ?? null,
        },
    };
}

function expectedValueFailureOf(
    ledger: PortfolioLedger,
    view: EngineView,
): null | string {
    if (hasPendingExpectedValue(ledger, view)) return null;
    for (const group of heldPolicyGroupsOf(ledger)) {
        const slot = view.plans.get(group.policyKey)?.documented;
        if (slot?.kind === EngineSlotKind.Failed) return slot.reason;
    }
    return null;
}

function expectedValuePlanSerialsOf(
    ledger: PortfolioLedger,
    view: EngineView,
): null | ReadonlySet<string> {
    const answered = new Set<string>();
    for (const group of heldPolicyGroupsOf(ledger)) {
        const slot = view.plans.get(group.policyKey)?.documented;
        if (slot?.kind === EngineSlotKind.Ready) {
            answered.add(group.planSerial);
        } else if (slot?.kind !== EngineSlotKind.Refused) {
            return null;
        }
    }
    return answered;
}

function exposureAccountRow(
    text: OverviewText,
    row: AccountExposure,
    accounts: ReadonlyMap<string, OverviewAccountRow>,
): ExposureAccountRow {
    return {
        account: accounts.get(row.accountId)?.label ?? row.accountId,
        cushion: text.format.currency(row.cushion),
        firstTradeRisk: text.format.currency(row.firstTradeRisk),
        key: row.accountId,
        maxDailyLoss: text.format.currency(row.maxDailyLoss),
        shareOfCushionAtRisk: text.format.optionalPercent(
            row.shareOfCushionAtRisk,
        ),
        sortValues: {
            cushion: row.cushion,
            firstTradeRisk: row.firstTradeRisk,
            losingTradesLeft: row.losingTradesLeft,
            maxDailyLoss: row.maxDailyLoss,
            shareOfCushionAtRisk: row.shareOfCushionAtRisk,
        },
    };
}

function exposureCard(
    text: OverviewText,
    accountsText: AccountsText,
    exposure: Exposure,
    accounts: ReadonlyMap<string, OverviewAccountRow>,
    copyGroups: readonly AlertCopyGroupRow[],
): ExposureCardModel {
    const groupNames = new Map(
        copyGroups.map((group) => [group.id, group.name]),
    );
    return {
        accounts: exposure.accounts.map((row) =>
            exposureAccountRow(text, row, accounts),
        ),
        disclosures: [
            text.t('exposure.maxLossBasis'),
            text.t('exposure.shareBasis'),
            text.t('exposure.notComputed'),
        ],
        groups: exposure.groups.map((group) =>
            exposureGroupRow(text, group, accounts, groupNames),
        ),
        unavailable: exposure.unavailable.map((row) =>
            unavailableAccountRow(
                row.accountId,
                accounts,
                exposureUnavailableText(
                    accountsText,
                    accounts.get(row.accountId),
                    row.reason,
                ),
                row.reason.kind === ExposureUnavailableKind.Reconstruction &&
                    isNewBalanceNeeded(row.reason.reason),
            ),
        ),
    };
}

function exposureFor(
    text: OverviewText,
    accountsText: AccountsText,
    load: PortfolioLoad,
    accountStates: readonly AccountStateEntry[],
    userId: string,
    today: string,
): OverviewExposure {
    const failed = boardFailures(load);
    if (failed.length > 0) {
        return {
            kind: OverviewSectionStatus.Failed,
            message: text.t('gap.exposureFailed', {
                sources: sourceList(text, failed),
            }),
        };
    }
    if (
        load.alerts.status !== OverviewSectionStatus.Ready ||
        load.ledger.status !== OverviewSectionStatus.Ready
    ) {
        return { kind: OverviewSectionStatus.Pending };
    }
    const { accounts, copyGroups, rulebook } = load.alerts.rows;
    const active = new Map(
        accounts
            .filter((account) => isActiveAccount(account))
            .map((account) => [account.id, account]),
    );
    const overrides = readinessOverridesOf(
        accounts,
        ledgerFirmCountsOf(load.ledger.rows, userId, today),
    );
    const entries = accountStates.flatMap((entry): ExposureEntry[] => {
        const account = active.get(entry.accountId);
        if (account === undefined) return [];
        const override = overrides.get(entry.accountId);
        return [
            {
                ...entry,
                accountPolicy:
                    entry.state.kind === AccountStateKind.Reconstructed
                        ? findFirm(entry.state.plan.id.firm)?.accountPolicy
                        : undefined,
                copyGroupId: account.copyGroupId,
                paidPayoutsSinceLastLiveAccount:
                    override?.paidPayoutsSinceLastLiveAccount ?? null,
                personalCaps: override?.policy.personalCaps,
                personalDll: override?.policy.personalDll ?? null,
            },
        ];
    });
    return {
        kind: OverviewSectionStatus.Ready,
        model: exposureCard(
            text,
            accountsText,
            exposureOf(rulebook, entries),
            active,
            copyGroups,
        ),
    };
}

function exposureGroupRow(
    text: OverviewText,
    group: CopyGroupExposure,
    accounts: ReadonlyMap<string, OverviewAccountRow>,
    names: ReadonlyMap<string, string>,
): ExposureGroupRow {
    const labelOf = (accountId: string) =>
        accounts.get(accountId)?.label ?? accountId;
    return {
        accounts: group.accountIds.map(labelOf).join(', '),
        group: names.get(group.copyGroupId) ?? group.copyGroupId,
        key: group.copyGroupId,
        maxDailyLoss: text.format.currency(group.maxDailyLoss),
        note: text.t('exposure.groupNote', {
            accounts: String(group.accountIds.length),
            cushion: text.format.currency(group.totalCushion),
            leftOut: group.leftOutAccountIds.length,
            loss: text.format.currency(group.maxDailyLoss),
            members: text.format.conjunctionList(
                group.leftOutAccountIds.map(labelOf),
            ),
        }),
        shareOfCushionAtRisk: text.format.optionalPercent(
            group.shareOfCushionAtRisk,
        ),
        sortValues: {
            maxDailyLoss: group.maxDailyLoss,
            shareOfCushionAtRisk: group.shareOfCushionAtRisk,
            totalCushion: group.totalCushion,
        },
        totalCushion: text.format.currency(group.totalCushion),
    };
}

function firmAttemptThroughputRow(
    text: OverviewText,
    row: AttemptThroughput['perFirm'][number],
    firms: FirmNames,
): FirmAttemptThroughputRow {
    return {
        firm: firms.of(row.firmKey),
        key: firmKeyId(row.firmKey),
        meanPerMonth: text.format.number(row.meanPerMonth, 2),
        months: attemptThroughputMonthRows(row.months),
        sortValues: { meanPerMonth: row.meanPerMonth },
    };
}

function firmCoverageNoteOf(
    text: OverviewText,
    row: FirmReturn,
): null | string {
    const { ledgerOnlyAccounts: ledgerOnly, unresolvedAccounts: unresolved } =
        row;
    if (unresolved === 0) {
        return ledgerOnly === 0
            ? null
            : text.t('firmReturns.coverage.ledgerOnly', { count: ledgerOnly });
    }
    return ledgerOnly === 0
        ? text.t('firmReturns.coverage.unresolved', { count: unresolved })
        : text.t('firmReturns.coverage.both', { ledgerOnly, unresolved });
}

function firmDateText(
    text: OverviewText,
    accountsText: AccountsText,
    entry: FirmVerificationDate,
): string {
    const label = firmKeyLabel(
        accountsText,
        { firmId: entry.firmId, kind: FirmKeyKind.Modeled },
        [],
    );
    return text.t('setup.detail.firmVerifiedOn', {
        date: text.format.date(entry.verifiedOn),
        firm: label,
    });
}

function firmDiscountRow(
    text: OverviewText,
    row: FirmDiscountCapture,
    firms: FirmNames,
): FirmDiscountRow {
    return {
        discount: usdCentsText(text.format, row.discountCents),
        feesChecked: String(row.feesChecked),
        firm: firms.of(row.firmKey),
        key: firmKeyId(row.firmKey),
        sortValues: {
            discount: row.discountCents,
            feesChecked: row.feesChecked,
        },
    };
}

function firmImpliedAttemptsNote(
    text: OverviewText,
    row: CostAnalytics['byFirmAttemptCost'][number],
    firms: FirmNames,
): null | string {
    const isPartial =
        row.plansWithoutListPrice > 0 || row.accountsWithoutPlan > 0;
    return !isPartial || row.impliedAttempts === null
        ? null
        : text.t('costs.impliedLeftOut', {
              accounts: row.accountsWithoutPlan,
              firm: firms.of(row.firmKey),
              plans: row.plansWithoutListPrice,
          });
}

function firmImpliedAttemptsText(
    text: OverviewText,
    { impliedAttempts }: CostAnalytics['byFirmAttemptCost'][number],
): string {
    return impliedAttempts === null
        ? text.format.notApplicable
        : text.format.number(impliedAttempts, 1);
}

function firmNames(
    accountsText: AccountsText,
    externalFirms: readonly ExternalFirmName[],
): FirmNames {
    return {
        of: (firmKey) => firmKeyLabel(accountsText, firmKey, externalFirms),
    };
}

function firmReturnRow(
    text: OverviewText,
    row: FirmReturn,
    firms: FirmNames,
    sampleThresholds: SampleThresholds,
): FirmReturnRow {
    return {
        accounts: String(row.accounts),
        accountsWithPayout: String(row.accountsWithPayout),
        attempts: String(row.attempts),
        attemptsSampleLevel: sampleAdequacy(
            SampleKind.EvalAttempts,
            row.attempts,
            sampleThresholds,
        ),
        coverageNote: firmCoverageNoteOf(text, row),
        firm: firms.of(row.firmKey),
        firstPayoutOn:
            row.firstPayoutOn === null
                ? text.format.notApplicable
                : text.format.date(row.firstPayoutOn),
        fundedAccounts: String(row.fundedAccounts),
        fundedSampleLevel: sampleAdequacy(
            SampleKind.FundedAccounts,
            row.fundedAccounts,
            sampleThresholds,
        ),
        key: firmKeyId(row.firmKey),
        lastPayoutOn:
            row.lastPayoutOn === null
                ? text.format.notApplicable
                : text.format.date(row.lastPayoutOn),
        multiple: formatMultiple(text, row.multiple),
        net: usdCentsText(text.format, row.net),
        payouts: usdCentsText(text.format, row.payouts),
        sortValues: {
            accountsWithPayout: row.accountsWithPayout,
            attempts: row.attempts,
            firstPayoutOn: row.firstPayoutOn,
            fundedAccounts: row.fundedAccounts,
            lastPayoutOn: row.lastPayoutOn,
            multiple: row.multiple,
            net: row.net,
            payouts: row.payouts,
            spend: row.spend,
        },
        spend: usdCentsText(text.format, row.spend),
        verdict: text.t(`firmReturns.verdict.${row.verdict}`),
    };
}

function firmReturnsCard(
    text: OverviewText,
    ledger: PortfolioLedger,
    firms: FirmNames,
    sampleThresholds: SampleThresholds,
): FirmReturnsCardModel {
    return {
        rows: firmReturns(ledger).firms.map((row) =>
            firmReturnRow(text, row, firms, sampleThresholds),
        ),
    };
}

function firmTotalSourceOf(groups: readonly PlanGroup[]): null | PolicyQuote {
    for (const group of groups) {
        const source = confirmedTriggerSource(
            liveTriggersOf(group),
            LiveTriggerKind.PayoutCountTotal,
        );
        if (source !== null) return source;
    }
    return null;
}

function followedRecommendationsKpi(
    text: OverviewText,
    accountsText: AccountsText,
    load: PortfolioLoad,
): OverviewKpi {
    const base = {
        kind: OverviewKpiKind.FollowedRecommendations,
        label: text.t('kpis.followed.label'),
        note: null,
    } as const;
    const { decisions, rulebook } = load;
    switch (decisions.status) {
        case OverviewSectionStatus.Failed: {
            return {
                ...base,
                detail: sourceFailedText(text, decisions.failed),
                state: KpiState.Failed,
                value: text.format.notApplicable,
            };
        }
        case OverviewSectionStatus.Pending: {
            return {
                ...base,
                detail: text.t('kpis.followed.pending'),
                state: KpiState.Pending,
                value: PENDING_FIGURE,
            };
        }
        case OverviewSectionStatus.Ready: {
            if (rulebook === null) {
                return {
                    ...base,
                    detail: text.t('kpis.followed.noRulebook'),
                    state: KpiState.Ready,
                    value: text.format.notApplicable,
                };
            }
            const stepCents = rulebook.eval.roundingStepCents;
            const adherence = decisionAdherenceOf(decisions.rows, stepCents);
            if (adherence.total === 0) {
                return {
                    ...base,
                    detail: text.t('kpis.followed.empty'),
                    state: KpiState.Ready,
                    value: text.format.notApplicable,
                };
            }
            if (adherence.rate === null) {
                return {
                    ...base,
                    detail: text.t('kpis.followed.noActualRisk', {
                        count: String(adherence.notRecorded),
                    }),
                    state: KpiState.Ready,
                    value: text.format.notApplicable,
                };
            }
            return {
                ...base,
                detail: text.t('kpis.followed.ready', {
                    followed: String(adherence.followed),
                    n: String(adherence.measured),
                }),
                note: text.t('kpis.followed.basis', {
                    step: usdCentsText(text.format, usdCents(stepCents)),
                    unrecorded: adherence.notRecorded,
                }),
                state: KpiState.Ready,
                value: text.format.percent(adherence.rate),
            };
        }
    }
}

function formatMultiple(text: OverviewText, value: null | number): string {
    return value === null
        ? text.format.notApplicable
        : text.format.multiple(value);
}

function formatOptionalMeanAttempts(
    text: OverviewText,
    value: null | number,
): null | string {
    return value === null ? null : text.format.number(value, 2);
}

function formatSampledCents(
    text: OverviewText,
    estimate: null | SampledEstimate,
): string {
    if (estimate === null) return text.format.notApplicable;
    const interval = paidAmountInterval(estimate);
    return text.t('shared.sampledAmount', {
        lower:
            interval === null ? 'none' : wholeDollarsText(text, interval.lower),
        n: String(estimate.n),
        upper:
            interval === null ? 'none' : wholeDollarsText(text, interval.upper),
        value: wholeDollarsText(text, estimate.value),
    });
}

function formatSampledCount(
    text: OverviewText,
    estimate: null | SampledEstimate,
): string {
    return estimate === null
        ? text.format.notApplicable
        : text.t('shared.sampledCount', {
              n: String(estimate.n),
              value: text.format.number(estimate.value, 2),
          });
}

function formatSampledRate(
    text: OverviewText,
    accountsText: AccountsText,
    estimate: null | SampledEstimate,
    kind: SampleKind,
    thresholds: SampleThresholds,
): string {
    if (estimate === null) return text.format.notApplicable;
    return estimate.n < minRateSamples(kind, thresholds)
        ? text.format.notApplicable
        : formatSampledRateWithoutLevel(text, estimate);
}

function formatSampledRateWithoutLevel(
    text: OverviewText,
    estimate: SampledEstimate,
): string {
    return text.t('shared.pooledRate', {
        error:
            estimate.standardError === null
                ? 'none'
                : text.format.percent(estimate.standardError),
        lower:
            estimate.interval === null
                ? 'none'
                : text.format.percent(estimate.interval.lower),
        n: String(estimate.n),
        upper:
            estimate.interval === null
                ? 'none'
                : text.format.percent(estimate.interval.upper),
        value: text.format.percent(estimate.value),
    });
}

function formatSessions(
    text: OverviewText,
    estimate: null | SampledEstimate,
): string {
    if (estimate === null) return text.format.notApplicable;
    return text.t('shared.sessions', {
        error:
            estimate.standardError === null
                ? 'none'
                : text.format.number(estimate.standardError, 1),
        n: String(estimate.n),
        value: text.format.number(estimate.value, 1),
    });
}

function formatShareOfMonths(
    text: OverviewText,
    accountsText: AccountsText,
    estimate: SampledEstimate,
): string {
    return estimate.n < DEFAULT_MIN_RATE_SAMPLES
        ? text.format.notApplicable
        : formatSampledRateWithoutLevel(text, estimate);
}

function fromStateEntriesFor(
    load: PortfolioLoad,
    userId: string,
    today: string,
    accountStates: readonly AccountStateEntry[],
): LedgerComputation<readonly AccountFromStateEntry[]> {
    return ledgerOrDateFailure(() =>
        accountFromStateEntriesOf(load, userId, today, accountStates),
    );
}

function fundedPayoutsCard(
    text: OverviewText,
    ledger: PortfolioLedger,
    names: PlanNames,
    today: string,
    engine: EngineView,
    sampleThresholds: SampleThresholds,
): FundedPayoutsCardModel {
    const distribution = fundedPayoutDistribution(
        ledger,
        today,
        realizedHorizonDaysOf(engine),
    );
    const isModeled = readyDocumentedFigures(engine) !== null;
    return {
        disclosures: [
            realizedHorizonDisclosureOf(text, engine),
            text.t(
                isModeled
                    ? 'fundedPayouts.modeledReady'
                    : 'fundedPayouts.modeledPending',
            ),
        ],
        horizonDays: distribution.horizonDays,
        payoutCountCap: PAYOUT_COUNT_CAP,
        rows: distribution.perPlan.map((row) => {
            const modeled = documentedSlotOf(engine, row.planSerial);
            const ready =
                modeled?.kind === EngineSlotKind.Ready ? modeled.figures : null;
            return {
                counts: row.counts.map(String),
                fundedValueFlag:
                    ready === null
                        ? null
                        : fundedValueFlagOf(
                              text,
                              row.realizedFundedValue,
                              ready,
                          ),
                isModeledPending: modeled?.kind === EngineSlotKind.Pending,
                key: row.planSerial,
                modeledCounts: modeledCountsOf(text, modeled),
                modeledFundedValue: engineSlotText(text, modeled, (figures) =>
                    estimateCurrency(
                        text.format,
                        figures.expectedPayoutPerFundedAccount,
                    ),
                ),
                modeledProbabilities:
                    ready === null ||
                    ready.fundedPayoutCountDistribution.length === 0
                        ? null
                        : ready.fundedPayoutCountDistribution,
                modeledUnavailableReason: modeledGapReasonOf(
                    text,
                    engine,
                    row.planSerial,
                ),
                openAccounts: String(row.openAccounts),
                plan: names.of(row.planSerial),
                realizedFundedValue: formatSampledCents(
                    text,
                    row.realizedFundedValue,
                ),
                realizedProbabilities: isRateMeasured(
                    row.realizedFundedValue,
                    SampleKind.FundedAccounts,
                    sampleThresholds,
                )
                    ? row.probabilities
                    : [],
                sortValues: {
                    modeledFundedValue:
                        ready?.expectedPayoutPerFundedAccount.value ?? null,
                    realizedFundedValue:
                        row.realizedFundedValue === null
                            ? null
                            : row.realizedFundedValue.value / CENTS_PER_DOLLAR,
                },
            };
        }),
    };
}

function fundedValueFlagOf(
    text: OverviewText,
    realized: null | SampledEstimate,
    figures: DocumentedRunFigures,
): null | string {
    if (realized === null) return null;
    const realizedDollars: UncertainValue = {
        standardError:
            realized.standardError === null
                ? null
                : realized.standardError / CENTS_PER_DOLLAR,
        value: realized.value / CENTS_PER_DOLLAR,
    };
    return isBeyondNoise(
        realizedDollars,
        figures.expectedPayoutPerFundedAccount,
        { sharedSeed: false },
    )
        ? text.t('fundedPayouts.differs', {
              modeled: text.format.currency(
                  figures.expectedPayoutPerFundedAccount.value,
              ),
              realized: text.format.currency(realizedDollars.value),
          })
        : null;
}

function funnelCard(
    text: OverviewText,
    accountsText: AccountsText,
    ledger: PortfolioLedger,
    firms: FirmNames,
    names: PlanNames,
    today: string,
    sampleThresholds: SampleThresholds,
    violations: PortfolioLoad['violations'],
    decisions: PortfolioLoad['decisions'],
    engine: EngineView,
): FunnelCardModel {
    const funnel = stageFunnel(ledger);
    const payoutRates = realizedPayoutRates(
        ledger,
        today,
        realizedHorizonDaysOf(engine),
    );
    const weaknessAnalysis = funnelWeaknessesOf(
        text,
        ledger,
        names,
        engine,
        today,
        sampleThresholds,
    );
    const bustSplit =
        violations.status === OverviewSectionStatus.Ready &&
        decisions.status === OverviewSectionStatus.Ready
            ? bustSplitByFirm(ledger, decisions.rows, violations.rows)
            : null;
    return {
        biggestWeakness: biggestWeaknessLine(text, weaknessAnalysis, engine),
        diagnosticIssues: weaknessAnalysis.issues,
        disclosures: [
            realizedHorizonDisclosureOf(text, engine),
            bustSplitDisclosureFor(text, violations, decisions),
            ...(funnel.byFirm.length === 0
                ? []
                : [text.t('funnel.majorityVote')]),
        ],
        rows: funnel.byFirm.map((row) => {
            const payoutRate =
                payoutRates.perFirm.find(
                    (candidate) =>
                        firmKeyId(candidate.firmKey) === firmKeyId(row.firmKey),
                )?.payoutRate ?? null;
            const busts = bustSplit?.get(firmKeyId(row.firmKey)) ?? {
                structuralBusts: 0,
                unknownBusts: 0,
                withinPlanBusts: 0,
            };
            return {
                fees: usdCentsText(text.format, row.feesCents),
                firm: firms.of(row.firmKey),
                firstPayout: stageCountText(
                    text,
                    row,
                    FunnelCohortStage.FirstPayout,
                ),
                funded: stageCountText(text, row, FunnelCohortStage.Funded),
                key: firmKeyId(row.firmKey),
                movedLive: stageCountText(
                    text,
                    row,
                    FunnelCohortStage.MovedLive,
                ),
                net: usdCentsText(text.format, row.netCents),
                netPayouts: usdCentsText(text.format, row.netPayoutsCents),
                passed: stageCountText(text, row, FunnelCohortStage.Passed),
                payoutRate: formatSampledRate(
                    text,
                    accountsText,
                    payoutRate,
                    SampleKind.FundedAccounts,
                    sampleThresholds,
                ),
                purchased: stageCountText(
                    text,
                    row,
                    FunnelCohortStage.Purchased,
                ),
                sortValues: {
                    fees: row.feesCents,
                    firstPayout: row[FunnelCohortStage.FirstPayout],
                    funded: row[FunnelCohortStage.Funded],
                    movedLive: row[FunnelCohortStage.MovedLive],
                    net: row.netCents,
                    netPayouts: row.netPayoutsCents,
                    passed: row[FunnelCohortStage.Passed],
                    payoutRate: measuredRateOf(
                        payoutRate,
                        SampleKind.FundedAccounts,
                        sampleThresholds,
                    ),
                    purchased: row[FunnelCohortStage.Purchased],
                    structuralBusts:
                        bustSplit === null ? null : busts.structuralBusts,
                    unknownBusts:
                        bustSplit === null ? null : busts.unknownBusts,
                    withinPlanBusts:
                        bustSplit === null ? null : busts.withinPlanBusts,
                },
                structuralBusts:
                    bustSplit === null
                        ? text.format.notApplicable
                        : String(busts.structuralBusts),
                unknownBusts:
                    bustSplit === null
                        ? text.format.notApplicable
                        : String(busts.unknownBusts),
                withinPlanBusts:
                    bustSplit === null
                        ? text.format.notApplicable
                        : String(busts.withinPlanBusts),
            };
        }),
        stageDollars: funnel.byFirm.map((row) => {
            const dollarsOf = (
                stage: FunnelCohortStage,
            ): FunnelStageDollars | null =>
                row[stage] === 0
                    ? null
                    : {
                          fees: usdCentsText(
                              text.format,
                              row.stages[stage].feesCents,
                          ),
                          net: usdCentsText(
                              text.format,
                              row.stages[stage].netCents,
                          ),
                          netPayouts: usdCentsText(
                              text.format,
                              row.stages[stage].netPayoutsCents,
                          ),
                          sortValues: {
                              fees: row.stages[stage].feesCents,
                              net: row.stages[stage].netCents,
                              netPayouts: row.stages[stage].netPayoutsCents,
                          },
                      };
            return {
                firm: firms.of(row.firmKey),
                key: firmKeyId(row.firmKey),
                stages: {
                    [FunnelCohortStage.FirstPayout]: dollarsOf(
                        FunnelCohortStage.FirstPayout,
                    ),
                    [FunnelCohortStage.Funded]: dollarsOf(
                        FunnelCohortStage.Funded,
                    ),
                    [FunnelCohortStage.MovedLive]: dollarsOf(
                        FunnelCohortStage.MovedLive,
                    ),
                    [FunnelCohortStage.Passed]: dollarsOf(
                        FunnelCohortStage.Passed,
                    ),
                    [FunnelCohortStage.Purchased]: dollarsOf(
                        FunnelCohortStage.Purchased,
                    ),
                },
            };
        }),
        unresolvedNote: combinedNote(
            unresolvedNote(text, funnel.unresolvedAccounts),
            ledgerOnlyFunnelNote(text, funnel.ledgerOnlyAccounts),
        ),
        untestedWeaknesses: weaknessAnalysis.untestedRows,
        weaknesses: weaknessAnalysis.rows,
    };
}

function funnelNoiseVerdictsOf(
    row: PlanAttemptEconomics,
    figures: DocumentedRunFigures,
): Readonly<
    Partial<Record<FunnelStage.PassRate | FunnelStage.PayoutRate, boolean>>
> {
    const passRate =
        row.passRate === null
            ? null
            : knownNoiseVerdictOf(row.passRate, figures.attemptPassProbability);
    const payoutRate =
        row.payoutRate === null
            ? null
            : knownNoiseVerdictOf(
                  row.payoutRate,
                  figures.anyPayoutGivenFundedProbability,
              );
    return {
        ...(passRate !== null && { [FunnelStage.PassRate]: passRate }),
        ...(payoutRate !== null && { [FunnelStage.PayoutRate]: payoutRate }),
    };
}

function funnelStageFiguresOf(
    row: PlanAttemptEconomics,
    figures: DocumentedRunFigures,
): null | { modeled: FunnelStageFigures; realized: FunnelStageFigures } {
    const averagePayout = averagePayoutOf(figures);
    const perPaid = payoutsPerPaidFundedOf(figures);
    if (
        averagePayout === null ||
        perPaid === null ||
        row.attemptCost === null ||
        row.averagePayout === null ||
        row.passRate === null ||
        row.payoutRate === null ||
        row.payoutsPerPaidFunded === null
    ) {
        return null;
    }
    return {
        modeled: {
            attemptCost: figures.costPerAttempt.value,
            averagePayout,
            passRate: figures.attemptPassProbability.value,
            payoutRate: figures.anyPayoutGivenFundedProbability.value,
            payoutsPerPaidFunded: perPaid,
        },
        realized: {
            attemptCost: row.attemptCost / CENTS_PER_DOLLAR,
            averagePayout: row.averagePayout.value / CENTS_PER_DOLLAR,
            passRate: row.passRate.value,
            payoutRate: row.payoutRate.value,
            payoutsPerPaidFunded: row.payoutsPerPaidFunded,
        },
    };
}

function funnelStageGapText(
    text: OverviewText,
    key: 'gap' | 'gapNoiseUnknown' | 'gapNotTested',
    stage: FunnelStageDiagnosis,
): string {
    return text.t(`funnel.${key}`, {
        perAttempt: text.format.signedCurrency(stage.dollarChangePerAttempt),
        perMonth: text.format.signedCurrency(stage.dollarChangePerMonth),
        stage: text.t(`funnel.weaknessStage.${stage.stage}`),
    });
}

function funnelWeaknessesOf(
    text: OverviewText,
    ledger: PortfolioLedger,
    names: PlanNames,
    engine: EngineView,
    today: string,
    sampleThresholds: SampleThresholds,
): FunnelWeaknessAnalysis {
    const economics = realizedAttemptEconomics(
        ledger,
        today,
        realizedHorizonDaysOf(engine),
    );
    const found = economics.perPlan.flatMap((row): PlanFunnelFinding[] => {
        const slot = documentedSlotOf(engine, row.planSerial);
        if (
            slot?.kind !== EngineSlotKind.Ready ||
            !isRateMeasured(
                row.passRate,
                SampleKind.EvalAttempts,
                sampleThresholds,
            ) ||
            !isRateMeasured(
                row.payoutRate,
                SampleKind.FundedAccounts,
                sampleThresholds,
            )
        ) {
            return [];
        }
        const stageFigures = funnelStageFiguresOf(row, slot.figures);
        if (stageFigures === null) return [];
        const plan = names.of(row.planSerial);
        const diagnostic = funnelDiagnostic(
            stageFigures.realized,
            stageFigures.modeled,
            planAttemptsPerMonth(ledger, row.planSerial, today),
            funnelNoiseVerdictsOf(row, slot.figures),
        );
        if (diagnostic.stages === null) {
            return diagnostic.reason === FunnelDiagnosticReason.InvalidFigures
                ? [
                      {
                          dollarChangePerMonth: 0,
                          issue: {
                              key: row.planSerial,
                              plan,
                              text: text.t('funnel.invalid'),
                          },
                          row: null,
                          untested: null,
                          untestedRows: [],
                      },
                  ]
                : [];
        }
        const losing = diagnostic.stages.filter(
            (stage) => stage.dollarChangePerAttempt < 0,
        );
        const worst = losing.find((stage) => stage.isBeyondNoise === true);
        const [largest] = losing;
        return [
            {
                dollarChangePerMonth: worst?.dollarChangePerMonth ?? 0,
                issue: null,
                row:
                    worst === undefined
                        ? null
                        : {
                              key: row.planSerial,
                              plan,
                              text: funnelStageGapText(text, 'gap', worst),
                          },
                untested:
                    largest?.isBeyondNoise === null
                        ? {
                              key: row.planSerial,
                              plan,
                              stageLabel: text.t(
                                  `funnel.weaknessStage.${largest.stage}`,
                              ),
                          }
                        : null,
                untestedRows: [
                    ...diagnostic.untestedStages
                        .filter((stage) => stage.dollarChangePerAttempt < 0)
                        .map((stage) => ({
                            key: `${row.planSerial}-${stage.stage}`,
                            plan,
                            text: funnelStageGapText(
                                text,
                                'gapNotTested',
                                stage,
                            ),
                        })),
                    ...losing
                        .filter(
                            (stage) =>
                                stage.isBeyondNoise === null &&
                                !diagnostic.untestedStages.includes(stage),
                        )
                        .map((stage) => ({
                            key: `${row.planSerial}-${stage.stage}`,
                            plan,
                            text: funnelStageGapText(
                                text,
                                'gapNoiseUnknown',
                                stage,
                            ),
                        })),
                ],
            },
        ];
    });
    return {
        issues: found.flatMap((entry) =>
            entry.issue === null ? [] : [entry.issue],
        ),
        rows: found
            .toSorted((a, b) => a.dollarChangePerMonth - b.dollarChangePerMonth)
            .flatMap((entry) => (entry.row === null ? [] : [entry.row])),
        untested: found.flatMap((entry) =>
            entry.untested === null ? [] : [entry.untested],
        ),
        untestedRows: found.flatMap((entry) => entry.untestedRows),
    };
}

function hasError(error: unknown): boolean {
    return error !== null && error !== undefined;
}

function hasPendingExpectedValue(
    ledger: PortfolioLedger,
    view: EngineView,
): boolean {
    return heldPolicyGroupsOf(ledger).some((group) => {
        const slot = view.plans.get(group.policyKey)?.documented;
        return slot === undefined || slot.kind === EngineSlotKind.Pending;
    });
}

function heldInFundedProgressOf(
    values: EngineSlot<PlanValuesFigures> | undefined,
    fromState: EngineSlot<AccountFromStateFigures>,
): null | number {
    if (
        values?.kind !== EngineSlotKind.Ready ||
        fromState.kind !== EngineSlotKind.Ready
    ) {
        return null;
    }
    return fundedProgressValue({
        freshFundedValue: dollars(
            values.figures.freshFundedValue.creditFree.value,
        ),
        valueNow: dollars(fromState.figures.valueNow.creditFree.value),
    }).value;
}

function heldInFundedProgressText(
    text: OverviewText,
    values: EngineSlot<PlanValuesFigures> | undefined,
    fromState: EngineSlot<AccountFromStateFigures>,
): string {
    if (values === undefined) return text.format.notApplicable;
    if (
        values.kind === EngineSlotKind.Ready &&
        fromState.kind === EngineSlotKind.Ready
    ) {
        const progress = heldInFundedProgressOf(values, fromState);
        return progress === null
            ? UNAVAILABLE_FIGURE
            : text.format.currency(progress);
    }
    return values.kind === EngineSlotKind.Pending ||
        fromState.kind === EngineSlotKind.Pending
        ? PENDING_FIGURE
        : UNAVAILABLE_FIGURE;
}

function heldPlanInputsOf(
    ledger: PortfolioLedger,
): readonly OverviewProjectionPlanInput[] {
    const stats = replacementStats(ledger);
    return heldPolicyGroupsOf(ledger).map((group) => ({
        accounts: group.accounts.filter((entry) => isActiveAccount(entry.row))
            .length,
        firmId: group.firmId,
        measuredRebuyLag: measuredRebuyLagFromStats(stats, group.planSerial),
        optIns: group.optIns,
        planSerial: group.planSerial,
    }));
}

function heldPolicyGroupsOf(
    ledger: PortfolioLedger,
): readonly HeldPolicyGroup[] {
    return heldPlanGroupsOf(ledger).flatMap((group) => {
        const byPolicy = new Map<string, HeldPolicyGroup>();
        for (const entry of group.accounts) {
            const plan = entry.plan?.plan ?? group.plan;
            const optIns = overviewPlanOptInsOf(plan);
            const policyKey = policyKeyOf(group.planSerial, optIns);
            const known = byPolicy.get(policyKey);
            byPolicy.set(
                policyKey,
                known === undefined
                    ? { ...group, accounts: [entry], optIns, plan, policyKey }
                    : { ...known, accounts: [...known.accounts, entry] },
            );
        }
        return byPolicy
            .values()
            .filter((policy) => policy.accounts.some(isHeldAccount))
            .toArray();
    });
}

function householdNoteOf(
    text: OverviewText,
    firmIds: readonly FirmId[],
    firms: FirmNames,
): null | string {
    if (firmIds.length === 0) return null;
    return text.t('caps.household', {
        count: firmIds.length,
        firms: text.format.conjunctionList(
            firmIds.map((firmId) =>
                firms.of(firmKeyOf({ externalFirmId: null, firmId })),
            ),
        ),
    });
}

function hubSetupCardOf(
    text: OverviewText,
    accountsText: AccountsText,
    checklist: SetupChecklist,
): SetupChecklistCardModel {
    const card = setupChecklistCardOf(
        text,
        accountsText,
        checklist,
        HUB_SETUP_ENGINE,
    );
    const steps = card.steps.filter(
        (step) => step.status !== SetupRowStatus.NotChecked,
    );
    return {
        ...card,
        isComplete:
            steps.every((step) => step.status !== SetupRowStatus.Missing) &&
            steps.some(
                (step) =>
                    step.key !== SetupStep.BudgetSet &&
                    step.status === SetupRowStatus.Done,
            ),
        steps,
        totalSteps: steps.length,
    };
}

function independentCountsText(
    text: OverviewText,
    raw: number,
    independent: number,
    unit: 'accounts' | 'attempts',
): string {
    return text.t(`shared.counting.${unit}`, {
        count: raw,
        independent: raw === independent ? 'same' : String(independent),
    });
}

function isAccountTriggerUnverified(group: PlanGroup): boolean {
    const triggers = liveTriggersOf(group);
    return (
        triggers.some(
            (trigger) => trigger instanceof PayoutCountPerAccountTrigger,
        ) || !isLiveTriggerListChecked(triggers)
    );
}

function isFailed(query: PortfolioQuery<unknown> | undefined): boolean {
    return (
        query !== undefined && query.data === undefined && hasError(query.error)
    );
}

function isFirmTriggerUnverified(groups: readonly PlanGroup[]): boolean {
    return groups.some((group) => {
        const triggers = liveTriggersOf(group);
        return (
            triggers.some(
                (trigger) => trigger instanceof PayoutCountTotalTrigger,
            ) || !isLiveTriggerListChecked(triggers)
        );
    });
}

function isLiveTriggerListChecked(
    triggers: readonly LiveTransitionTrigger[],
): boolean {
    return (
        triggers.length > 0 &&
        triggers.every((trigger) => trigger.kind !== LiveTriggerKind.NotChecked)
    );
}

function isNewBalanceNeeded(reason: AccountStateUnavailableReason): boolean {
    return (
        reason.kind === AccountStateUnavailableKind.AccountRestarted ||
        reason.kind === AccountStateUnavailableKind.NoSnapshot
    );
}

function isRateMeasured(
    estimate: null | SampledEstimate,
    kind: SampleKind,
    thresholds: SampleThresholds,
): boolean {
    return estimate !== null && estimate.n >= minRateSamples(kind, thresholds);
}

function isStale(query: PortfolioQuery<unknown> | undefined): boolean {
    return query?.data !== undefined && hasError(query.error);
}

function knownNoiseVerdictOf(
    realized: UncertainValue,
    modeled: UncertainValue,
): boolean | null {
    const verdict = noiseVerdict(realized, modeled, { sharedSeed: false });
    return verdict === NoiseVerdict.Unknown
        ? null
        : verdict === NoiseVerdict.BeyondNoise;
}

function kpiRow(
    text: OverviewText,
    engineText: EngineText,
    ledger: PortfolioLedger,
    today: string,
    perSlot: RealizedNetPerSlot,
    expectedNet: OverviewKpi,
): OverviewKpi[] {
    const roi = portfolioRoi(ledger, today);
    const { cash } = roi;
    const cashNote = combinedNote(
        futureDatedRowsNoteOf(text, roi.futureDatedRows),
        undatedPaidPayoutsCaveatOf(text, roi.undatedPaidPayouts),
    );
    const funding = fundingTotals(ledger);
    const pooled = perSlot.pooled;
    const payoutSizes = payoutSizeStats(ledger);
    const perSlotNote =
        perSlot.ledgerOnlyAccounts === 0
            ? null
            : text.t('kpis.realizedNet.ledgerOnly', {
                  count: perSlot.ledgerOnlyAccounts,
              });
    const payoutsPerDollar = payoutMultiple(cash.payouts, cash.spend);
    return [
        {
            detail:
                cash.refunds === 0
                    ? null
                    : text.t('kpis.spend.refunds', {
                          amount: usdCentsText(text.format, cash.refunds),
                      }),
            kind: OverviewKpiKind.Spend,
            label: text.t('kpis.spend.label'),
            note: cashNote,
            state: KpiState.Ready,
            value: usdCentsText(text.format, cash.spend),
        },
        {
            detail: paidPayoutsDetail(
                text,
                cash.paidPayouts,
                cash.grossOnlyPayouts,
            ),
            kind: OverviewKpiKind.PayoutsReceived,
            label: text.t('kpis.payouts.label'),
            note: cashNote,
            state: KpiState.Ready,
            value: usdCentsText(text.format, cash.payouts),
        },
        {
            detail: null,
            kind: OverviewKpiKind.Net,
            label: text.t('kpis.net.label'),
            note: cashNote,
            state: KpiState.Ready,
            value: usdCentsText(text.format, cash.net),
        },
        pooled === null
            ? {
                  detail: text.t('kpis.realizedNet.empty'),
                  kind: OverviewKpiKind.RealizedNetPerSlot,
                  label: text.t('kpis.realizedNet.label'),
                  note: perSlotNote,
                  state: KpiState.Ready,
                  value: text.format.notApplicable,
              }
            : {
                  detail: text.t('kpis.realizedNet.detail', {
                      error:
                          pooled.standardError === null
                              ? 'none'
                              : text.format.currency(
                                    usdCentsToDollars(pooled.standardError),
                                ),
                      months: perSlot.n,
                  }),
                  kind: OverviewKpiKind.RealizedNetPerSlot,
                  label: text.t('kpis.realizedNet.label'),
                  note: perSlotNote,
                  state: KpiState.Ready,
                  value: text.format.currency(usdCentsToDollars(pooled.value)),
              },
        expectedNet,
        {
            detail: cash.spend === 0 ? text.t('kpis.noSpend') : null,
            kind: OverviewKpiKind.Roi,
            label: text.t('kpis.roi.label'),
            note: combinedNote(
                text.t('kpis.roi.basis', {
                    multiple: formatMultiple(text, payoutsPerDollar),
                    yearly: text.format.optionalPercent(roi.annualised.value),
                }),
                cashNote,
            ),
            state: KpiState.Ready,
            value: text.format.optionalPercent(roi.total.value),
        },
        {
            detail: null,
            kind: OverviewKpiKind.TotalFunding,
            label: text.t('kpis.funding.label'),
            note: text.t('kpis.funding.detail', {
                amount: usdCentsText(text.format, funding.evalNominal),
                count: funding.byStage[AccountStage.Eval].accounts,
            }),
            state: KpiState.Ready,
            value: usdCentsText(text.format, funding.fundedNominal),
        },
        {
            detail:
                payoutSizes.mean === null
                    ? text.t('kpis.averagePayout.empty')
                    : payoutsCountedText(text, payoutSizes),
            kind: OverviewKpiKind.AveragePayout,
            label: text.t('kpis.averagePayout.label'),
            note: averagePayoutNote(text, payoutSizes),
            state: KpiState.Ready,
            value: meanPayoutText(text, payoutSizes.mean),
        },
    ];
}

function labelsOf(accounts: readonly LedgerAccount[]): string {
    return accounts.map((entry) => entry.row.label).join(', ');
}

function latestSnapshotBalanceOf(
    snapshots: readonly OverviewSnapshotRow[],
    asOf: string,
): null | PayoutSizeSnapshotBalance {
    const latest = snapshots
        .filter((snapshot) => snapshot.asOf <= asOf)
        .reduce<null | OverviewSnapshotRow>(
            (best, snapshot) =>
                best === null || snapshot.asOf > best.asOf ? snapshot : best,
            null,
        );
    if (latest?.dashboardFloorCents == null) return null;
    return {
        asOf: latest.asOf,
        balanceCents: latest.balanceCents,
        dashboardFloorCents: latest.dashboardFloorCents,
    };
}

function latestSnapshotsOf(context: AlertContext): readonly AlertSnapshotRow[] {
    return context.accounts.flatMap(
        (monitored) => monitored.latestSnapshot ?? [],
    );
}

function ledgerCards(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    ledger: PortfolioLedger,
    today: string,
    firms: FirmNames,
    statementTargets: MonthlyStatementTargets,
    sampleThresholds: SampleThresholds,
    snapshots: readonly OverviewSnapshotRow[],
    retainedCushionCents: null | UsdCents,
    bankrollParameters: BankrollParameters,
    violations: PortfolioLoad['violations'],
    decisions: PortfolioLoad['decisions'],
    engine: EngineView,
    realizedRisk: null | RealizedLossRisk,
    unreadableTagAccounts: readonly OverviewAccountRow[],
): OverviewLedgerCards {
    const names = planNames(text, ledger);
    const statement = monthlyStatement(ledger, today, statementTargets);
    const perSlot = realizedNetPerSlot(ledger, today);
    const capUsage = planCapUsage(ledger);
    const slots = activePolicySlotsOf(ledger);
    const policyNames = policyNamesOf(
        text,
        accountsText,
        names,
        heldPolicyGroupsOf(ledger),
    );
    return {
        attemptEconomics: attemptEconomicsCard(
            text,
            accountsText,
            engineText,
            ledger,
            names,
            today,
            sampleThresholds,
            engine,
        ),
        attemptThroughput: attemptThroughputCard(text, ledger, firms, today),
        bankroll: bankrollCard(
            text,
            accountsText,
            engineText,
            ledger,
            today,
            sampleThresholds,
            bankrollParameters,
            capUsage,
            realizedRisk,
        ),
        cost: costCard(
            text,
            accountsText,
            ledger,
            names,
            firms,
            sampleThresholds,
            engine,
        ),
        diversification: diversificationCard(text, ledger, firms),
        expectedNet: expectedNetCard(
            text,
            engineText,
            policyNames,
            engine,
            slots,
        ),
        firmReturns: firmReturnsCard(text, ledger, firms, sampleThresholds),
        fundedPayouts: fundedPayoutsCard(
            text,
            ledger,
            names,
            today,
            engine,
            sampleThresholds,
        ),
        funnel: funnelCard(
            text,
            accountsText,
            ledger,
            firms,
            names,
            today,
            sampleThresholds,
            violations,
            decisions,
            engine,
        ),
        kpis: kpiRow(
            text,
            engineText,
            ledger,
            today,
            perSlot,
            expectedNetKpi(text, engine, slots),
        ),
        liveProximity: liveProximityCard(
            text,
            ledger,
            today,
            names,
            firms,
            snapshots,
        ),
        notices: ledgerNotices(text, ledger, today, unreadableTagAccounts),
        outcomes: outcomesCard(
            text,
            accountsText,
            ledger,
            names,
            sampleThresholds,
            engine,
        ),
        payoutSizes: payoutSizesCard(
            text,
            accountsText,
            ledger,
            firms,
            snapshots,
            retainedCushionCents,
        ),
        payoutTiming: payoutTimingCardOf(
            text,
            payoutTiming(ledger, today),
            names,
        ),
        pooledCaps: pooledCapCard(text, ledger, names, firms, capUsage),
        repeatability: repeatabilityCard(
            text,
            accountsText,
            statement,
            perSlot,
            statementTargets.monthlyPayoutTargetCents,
        ),
        replacement: replacementCard(text, ledger, names, sampleThresholds),
        statement: statementCard(
            text,
            ledger,
            statement,
            today,
            statementTargets.monthlyPayoutTargetCents,
        ),
        tiltVariance: tiltVarianceCard(
            text,
            accountsText,
            ledger,
            firms,
            violations,
        ),
        timeline: timelineCard(text, accountsText, ledger),
    };
}

function ledgerFirmCountsOf(
    rows: LedgerRows,
    userId: string,
    today: string,
): readonly FirmPayoutCount[] {
    const computed = ledgerOrDateFailure(() =>
        firmPayoutCounts(PortfolioLedger.fromRows(userId, rows), today),
    );
    return computed.kind === OverviewSectionStatus.Ready
        ? computed.value
        : NO_FIRM_PAYOUT_COUNTS;
}

function ledgerLoad(queries: PortfolioQueries): SectionLoad<LedgerRows> {
    const accounts = queries[PortfolioSource.Accounts].data;
    const events = queries[PortfolioSource.Events].data;
    const fees = queries[PortfolioSource.Fees].data;
    const payouts = queries[PortfolioSource.Payouts].data;
    const snapshots = queries[PortfolioSource.Snapshots].data;
    const transfers = queries[PortfolioSource.Transfers].data;
    return accounts === undefined ||
        events === undefined ||
        fees === undefined ||
        payouts === undefined ||
        snapshots === undefined ||
        transfers === undefined
        ? loadGap(queries, LEDGER_SOURCES)
        : {
              rows: { accounts, events, fees, payouts, snapshots, transfers },
              status: OverviewSectionStatus.Ready,
          };
}

function ledgerNotices(
    text: OverviewText,
    ledger: PortfolioLedger,
    today: string,
    unreadableTagAccounts: readonly OverviewAccountRow[],
): OverviewNotice[] {
    const mismatched = ledger.resolvedAccounts.filter(
        (entry) => !entry.timelineMatchesRow,
    );
    const rejectedEvents = ledger.accounts.reduce(
        (sum, entry) => sum + entry.rejectedEvents,
        0,
    );
    const unresolved = ledger.unresolvedAccounts;
    const { ledgerOnlyAccounts } = ledger;
    const unreadable = ledger.accounts.filter((entry) =>
        hasUnreadablePersonalRules(entry.row),
    );
    const undatedPaidPayouts = spendAndPayouts(ledger).undatedPaidPayouts;
    const perSlot = realizedNetPerSlot(ledger, today);
    const { unmatched } = ledger;
    const unmatchedRows =
        unmatched.accounts +
        unmatched.events +
        unmatched.fees +
        unmatched.payouts;
    const notices: OverviewNotice[] = [];
    if (mismatched.length > 0) {
        notices.push({
            kind: OverviewNoticeKind.TimelineMismatch,
            message: text.t('notices.timelineMismatch', {
                accounts: labelsOf(mismatched),
                count: mismatched.length,
            }),
        });
    }
    if (rejectedEvents > 0) {
        notices.push({
            kind: OverviewNoticeKind.RejectedEvents,
            message: text.t('notices.rejectedEvents', {
                count: rejectedEvents,
            }),
        });
    }
    if (unresolved.length > 0) {
        notices.push({
            kind: OverviewNoticeKind.UnresolvedAccounts,
            message: text.t('notices.unresolved', {
                accounts: labelsOf(unresolved),
                count: unresolved.length,
            }),
        });
    }
    if (ledgerOnlyAccounts.length > 0) {
        notices.push({
            kind: OverviewNoticeKind.LedgerOnlyAccounts,
            message: text.t('notices.ledgerOnly', {
                accounts: labelsOf(ledgerOnlyAccounts),
                count: ledgerOnlyAccounts.length,
            }),
        });
    }
    if (unreadable.length > 0) {
        notices.push({
            kind: OverviewNoticeKind.ReadIssues,
            message: text.t('notices.readIssues', {
                accounts: labelsOf(unreadable),
                count: unreadable.length,
            }),
        });
    }
    if (unreadableTagAccounts.length > 0) {
        notices.push({
            kind: OverviewNoticeKind.CorruptTags,
            message: text.t('notices.corruptTags', {
                accounts: unreadableTagAccounts
                    .map((account) => account.label)
                    .join(', '),
                count: unreadableTagAccounts.length,
            }),
        });
    }
    if (undatedPaidPayouts > 0) {
        notices.push({
            kind: OverviewNoticeKind.UndatedPaidPayouts,
            message: text.t('notices.undatedPayouts', {
                count: undatedPaidPayouts,
            }),
        });
    }
    if (perSlot.unmeasuredFundedAccounts > 0) {
        notices.push({
            kind: OverviewNoticeKind.UnmeasuredSlots,
            message: text.t('notices.unmeasuredSlots', {
                amount: usdCentsText(text.format, perSlot.unmeasuredNet),
                count: perSlot.unmeasuredFundedAccounts,
            }),
        });
    }
    if (perSlot.unallocatedMonths > 0) {
        notices.push({
            kind: OverviewNoticeKind.UnallocatedNet,
            message: text.t('notices.unallocatedNet', {
                amount: usdCentsText(text.format, perSlot.unallocatedNet),
                count: perSlot.unallocatedMonths,
            }),
        });
    }
    if (unmatchedRows > 0) {
        notices.push({
            kind: OverviewNoticeKind.UnmatchedRows,
            message: text.t('notices.unmatchedRows', { count: unmatchedRows }),
        });
    }
    notices.push({
        kind: OverviewNoticeKind.EventWindow,
        message: text.t('notices.eventWindow', {
            years: String(MAX_EVENT_LIST_YEARS),
        }),
    });
    return notices;
}

function ledgerOnlyCapNote(
    text: OverviewText,
    ledgerOnlyAccounts: number,
): null | string {
    if (ledgerOnlyAccounts === 0) return null;
    return text.t('caps.ledgerOnly', { count: ledgerOnlyAccounts });
}

function ledgerOnlyFunnelNote(
    text: OverviewText,
    ledgerOnlyAccounts: number,
): null | string {
    if (ledgerOnlyAccounts === 0) return null;
    return text.t('funnel.ledgerOnly', { count: ledgerOnlyAccounts });
}

function lifetimeCapBasisText(
    text: OverviewText,
    basis: LifetimePayoutCapBasis,
    override = 0,
): string {
    return text.t(`run.lifetimeCap.${basis}`, { payouts: String(override) });
}

function liveProximityCard(
    text: OverviewText,
    ledger: PortfolioLedger,
    today: string,
    names: PlanNames,
    firms: FirmNames,
    snapshots: readonly OverviewSnapshotRow[],
): LiveProximityCardModel {
    const proximity = liveTransitionProximity(
        ledger,
        today,
        reportedPayoutsTakenOf(snapshots),
    );
    const groups = ledger.planGroups();
    const located = new Map(
        groups.flatMap((group) =>
            group.accounts.map(
                (entry) => [entry.row.id, { entry, group }] as const,
            ),
        ),
    );
    const open = proximity.byAccount.filter((row) => {
        const entry = located.get(row.accountId)?.entry;
        return (
            entry?.row.stage === AccountStage.Funded &&
            !isEndedStatus(entry.row.status)
        );
    });
    const openFirmIds = new Set(open.map((row) => row.firmId));
    const openGroups = new Set(
        open.flatMap((row) => {
            const group = located.get(row.accountId)?.group;
            return group === undefined ? [] : [group];
        }),
    );
    const unverified = open.filter((row) => {
        const group = located.get(row.accountId)?.group;
        return (
            row.status !== LiveProximityStatus.Verified &&
            (group === undefined || isAccountTriggerUnverified(group))
        );
    });
    return {
        accounts: open.flatMap((row) => {
            const found = located.get(row.accountId);
            return found !== undefined &&
                row.status === LiveProximityStatus.Verified
                ? {
                      account: found.entry.row.label,
                      key: row.accountId,
                      paidPayouts: checkedCount(
                          text,
                          row.countStatus,
                          row.paidPayouts,
                      ),
                      plan: names.of(row.planSerial),
                      remaining:
                          row.countStatus ===
                          LiveProximityCountStatus.NotChecked
                              ? text.t('liveProximity.notChecked')
                              : optionalCount(text, row.remaining),
                      requestedPayouts: checkedCount(
                          text,
                          row.countStatus,
                          row.requestedPayouts,
                      ),
                      sortValues: {
                          paidPayouts: checkedCountOf(
                              row.countStatus,
                              row.paidPayouts,
                          ),
                          remaining: checkedCountOf(
                              row.countStatus,
                              row.remaining,
                          ),
                          requestedPayouts: checkedCountOf(
                              row.countStatus,
                              row.requestedPayouts,
                          ),
                          trigger: row.triggerCount,
                      },
                      sourceText: policySourceText(
                          text,
                          confirmedTriggerSource(
                              liveTriggersOf(found.group),
                              LiveTriggerKind.PayoutCountPerAccount,
                          ),
                      ),
                      trigger: optionalCount(text, row.triggerCount),
                  }
                : [];
        }),
        disclosure: text.t('liveProximity.disclosure'),
        firms: proximity.byFirm
            .filter(
                (row) =>
                    openFirmIds.has(row.firmId) &&
                    (row.status === LiveProximityStatus.Verified ||
                        isFirmTriggerUnverified(
                            groups.filter(
                                (group) =>
                                    group.firmId === row.firmId &&
                                    group.accounts.some(
                                        (entry) =>
                                            entry.row.archivedAt === null,
                                    ),
                            ),
                        )),
            )
            .map((row) => {
                const firmKey = firmKeyOf({
                    externalFirmId: null,
                    firmId: row.firmId,
                });
                return {
                    firm: firms.of(firmKey),
                    isVerified: row.status === LiveProximityStatus.Verified,
                    key: firmKeyId(firmKey),
                    paidSinceLastLive: checkedCount(
                        text,
                        row.countStatus,
                        row.paidPayoutsSinceLastLiveAccount,
                    ),
                    remaining:
                        row.countStatus === LiveProximityCountStatus.NotChecked
                            ? text.t('liveProximity.notChecked')
                            : optionalCount(text, row.remaining),
                    requestedSinceLastLive: checkedCount(
                        text,
                        row.countStatus,
                        row.requestedPayoutsSinceLastLiveAccount,
                    ),
                    since:
                        row.countStatus === LiveProximityCountStatus.NotChecked
                            ? text.t('liveProximity.notChecked')
                            : row.sinceOn === null
                              ? text.t('liveProximity.allTime')
                              : text.format.date(row.sinceOn),
                    sinceOn:
                        row.countStatus === LiveProximityCountStatus.NotChecked
                            ? null
                            : row.sinceOn,
                    sortValues: {
                        paidSinceLastLive: checkedCountOf(
                            row.countStatus,
                            row.paidPayoutsSinceLastLiveAccount,
                        ),
                        remaining: checkedCountOf(
                            row.countStatus,
                            row.remaining,
                        ),
                        requestedSinceLastLive: checkedCountOf(
                            row.countStatus,
                            row.requestedPayoutsSinceLastLiveAccount,
                        ),
                        trigger: row.triggerCount,
                    },
                    sourceText:
                        row.status === LiveProximityStatus.Verified
                            ? policySourceText(
                                  text,
                                  firmTotalSourceOf(
                                      groups.filter(
                                          (group) =>
                                              group.firmId === row.firmId,
                                      ),
                                  ),
                              )
                            : text.t('liveProximity.noSource'),
                    trigger: optionalCount(text, row.triggerCount),
                };
            }),
        openFundedAccounts: open.length,
        singleDayFacts: proximity.singleDayFacts
            .filter((fact) => openFirmIds.has(fact.firmId))
            .map((fact) => ({
                fetchedOn: fact.quote.fetchedOn,
                firm: firms.of(
                    firmKeyOf({ externalFirmId: null, firmId: fact.firmId }),
                ),
                key: `${fact.planSerial}-single-day`,
                plan: names.of(fact.planSerial),
                quote: fact.quote.quote,
                source: fact.quote.url,
                text: singleDayFactText(text, fact),
            })),
        unlistedNote: combinedNote(
            unverified.length === 0
                ? null
                : text.t('liveProximity.unverifiedTriggers', {
                      count: unverified.length,
                  }),
            unmodeledFundedNote(
                text,
                'ledgerOnly',
                openFundedOf(ledger.ledgerOnlyAccounts),
            ),
            unmodeledFundedNote(
                text,
                'unresolved',
                openFundedOf(ledger.unresolvedAccounts),
            ),
        ),
        unmeasuredNote: unmeasuredTriggerNote(text, [...openGroups], names),
    };
}

function liveTransferNotesOf(
    text: OverviewText,
    engineText: EngineText,
    plan: PlanEngine,
): readonly string[] {
    return [
        ...labelledAssumptionLines(
            engineText,
            text.t('expectedNet.documented'),
            plan.documented.kind === EngineSlotKind.Ready
                ? plan.documented.figures.liveTransfer
                : undefined,
        ),
        ...labelledAssumptionLines(
            engineText,
            text.t('expectedNet.documented'),
            plan.documented.kind === EngineSlotKind.Ready
                ? plan.documented.figures.cumulativePayoutTrigger
                : undefined,
        ),
        ...labelledAssumptionLines(
            engineText,
            text.t('expectedNet.optimum'),
            plan.optimum.kind === EngineSlotKind.Ready
                ? plan.optimum.figures.liveTransfer
                : undefined,
        ),
        ...labelledAssumptionLines(
            engineText,
            text.t('expectedNet.optimum'),
            plan.optimum.kind === EngineSlotKind.Ready
                ? plan.optimum.figures.cumulativePayoutTrigger
                : undefined,
        ),
    ];
}

function liveTriggersOf(group: PlanGroup): readonly LiveTransitionTrigger[] {
    return group.firm.accountPolicy.liveTriggersFor(group.plan);
}

function loadGap(
    queries: PortfolioQueries,
    sources: readonly PortfolioSource[],
): SectionLoadGap {
    const failed = sources.filter((source) => isFailed(queries[source]));
    return failed.length > 0
        ? { failed, status: OverviewSectionStatus.Failed }
        : { status: OverviewSectionStatus.Pending };
}

function marginAboveBreakevenLabel(
    text: OverviewText,
    margin: boolean | null,
): string {
    if (margin === null) return text.format.notApplicable;
    return text.t(
        margin ? 'attempts.margin.above' : 'attempts.margin.notAbove',
    );
}

function meanPayoutText(
    text: OverviewText,
    mean: null | SampledEstimate,
): string {
    return mean === null
        ? text.format.notApplicable
        : wholeDollarsText(text, mean.value);
}

function measuredRateOf(
    estimate: null | SampledEstimate,
    kind: SampleKind,
    thresholds: SampleThresholds,
): null | number {
    return estimate !== null && isRateMeasured(estimate, kind, thresholds)
        ? estimate.value
        : null;
}

function minimumBudgetNoteOf(
    text: OverviewText,
    engineText: EngineText,
    reason: EconomicsReason,
): string {
    return text.t('bankroll.lossRisk.minimumBudgetMissing', {
        action:
            reason === EconomicsReason.ThresholdNotSet
                ? 'setThreshold'
                : 'none',
        reason: economicsReasonText(engineText, reason),
    });
}

function modeledConversionEvOf(
    documented: EngineSlot<DocumentedRunFigures> | undefined,
    values: EngineSlot<PlanValuesFigures> | undefined,
): null | number {
    if (
        documented?.kind !== EngineSlotKind.Ready ||
        values?.kind !== EngineSlotKind.Ready
    ) {
        return null;
    }
    return conversionEvPerAttempt({
        attemptCost: dollars(documented.figures.costPerAttempt.value),
        attemptPassProbability: fraction(
            documented.figures.attemptPassProbability.value,
        ),
        freshFundedValue: dollars(
            values.figures.freshFundedValue.creditFree.value,
        ),
    }).value;
}

function modeledCostMap(
    engine: EngineView,
): ReadonlyMap<string, ModeledFundedCost> {
    return new Map(
        engine.plans.values().flatMap((plan) =>
            plan.documented.kind === EngineSlotKind.Ready &&
            soleEngineOfPlan(engine, plan.planSerial) === plan
                ? [
                      [
                          plan.planSerial,
                          {
                              costPerFundedAccount:
                                  plan.documented.figures.costPerFundedAccount,
                          },
                      ] as const,
                  ]
                : [],
        ),
    );
}

function modeledCostText(
    text: OverviewText,
    value: null | UsdCents,
    slot: EngineSlot<DocumentedRunFigures> | undefined,
    format: (cents: UsdCents) => string = (cents) =>
        wholeDollarsText(text, cents),
): string {
    return value === null
        ? engineSlotText(text, slot, () => text.t('costs.modeledCost.none'))
        : format(value);
}

function modeledCountsOf(
    text: OverviewText,
    slot: EngineSlot<DocumentedRunFigures> | undefined,
): null | readonly string[] {
    if (slot?.kind === EngineSlotKind.Pending) {
        return Array.from(
            { length: PAYOUT_COUNT_CAP + 1 },
            () => PENDING_FIGURE,
        );
    }
    if (slot?.kind !== EngineSlotKind.Ready) return null;
    const shares = slot.figures.fundedPayoutCountDistribution;
    return shares.length === 0
        ? null
        : shares.map((share) => text.format.simulatedShare(share, null));
}

function modeledGapReasonOf(
    text: OverviewText,
    engine: EngineView,
    planSerial: string,
): null | string {
    const slot = documentedSlotOf(engine, planSerial);
    if (slot !== undefined) return failureReasonOf(slot);
    if (engine.rulebookStatus !== OverviewSectionStatus.Ready) return null;
    return text.t(
        engine.plans.values().some((plan) => plan.planSerial === planSerial)
            ? 'shared.notSimulated.severalOptions'
            : 'shared.notSimulated.noOpenAccount',
    );
}

function modeledOutcomesDisclosure(
    text: OverviewText,
    engine: EngineView,
): string {
    const ready = readyDocumentedFigures(engine);
    if (ready !== null) {
        return text.t('outcomes.modeled.ready', {
            days: String(ready.fundedHorizonDays),
            trials: formatTrials(text, ready.trials),
        });
    }
    return engine.failure === null
        ? text.t('outcomes.modeled.pending')
        : text.t('outcomes.modeled.failed', {
              error: periodTerminated(engine.failure),
          });
}

function modeledSessionsText(
    text: OverviewText,
    estimate: Estimate | null,
): string {
    return estimate === null
        ? text.format.notApplicable
        : text.t('shared.modeledSessions', {
              error: text.format.number(estimate.standardError, 1),
              value: text.format.number(estimate.value, 1),
          });
}

function netCashCentsFor(
    load: PortfolioLoad,
    userId: string,
    today: string,
): null | UsdCents {
    if (load.ledger.status !== OverviewSectionStatus.Ready) return null;
    try {
        const ledger = PortfolioLedger.fromRows(userId, load.ledger.rows);
        return portfolioRoi(ledger, today).cash.net;
    } catch (error) {
        if (error instanceof IsoDateError) return null;
        throw error;
    }
}

function newerPayoutsNoteOf(
    text: OverviewText,
    payouts: readonly LedgerPayoutRow[],
    amountCents: UsdCents,
): string {
    const statuses = new Set(payouts.map((payout) => payout.status));
    const outcome = statuses.has(PayoutStatus.Requested)
        ? statuses.has(PayoutStatus.Paid)
            ? 'paidOrRequested'
            : 'requested'
        : 'paid';
    return text.t('boards.readiness.newerPayouts', {
        amount: usdCentsText(text.format, amountCents),
        count: Math.max(1, payouts.length),
        outcome,
    });
}

function nextPayoutFor(
    text: OverviewText,
    engineText: EngineText,
    load: PortfolioLoad,
    computed: LedgerComputation<readonly AccountFromStateEntry[]>,
    engine: OverviewEngine,
): OverviewNextPayout {
    const failed = boardFailures(load);
    if (failed.length > 0) {
        return {
            kind: OverviewSectionStatus.Failed,
            message: text.t('gap.fromStateFailed', {
                sources: sourceList(text, failed),
            }),
        };
    }
    if (
        load.alerts.status !== OverviewSectionStatus.Ready ||
        load.ledger.status !== OverviewSectionStatus.Ready
    ) {
        return { kind: OverviewSectionStatus.Pending };
    }
    switch (computed.kind) {
        case OverviewSectionStatus.Failed: {
            return {
                kind: OverviewSectionStatus.Failed,
                message: text.t('gap.fromStateStoredDate', {
                    error: periodTerminated(computed.message),
                }),
            };
        }
        case OverviewSectionStatus.Ready: {
            return {
                kind: OverviewSectionStatus.Ready,
                model: {
                    disclosures: [
                        text.t('fromState.disclosure.snapshot'),
                        text.t('fromState.disclosure.values'),
                        text.t('run.noInstrument'),
                    ],
                    rows: computed.value.map((entry) => ({
                        accountId: entry.accountId,
                        label: entry.label,
                        plan: text.format.planName(entry.plan),
                        view: accountFromStateViewOf(
                            text,
                            engineText,
                            engine,
                            entry.request,
                        ),
                    })),
                    statusNote:
                        load.rulebook === null
                            ? text.t('fromState.noRulebook')
                            : computed.value.length === 0
                              ? text.t('fromState.emptyDescription')
                              : null,
                },
            };
        }
    }
}

function noRequestStatusOf(
    text: OverviewText,
    rulebookStatus: OverviewSectionStatus,
    card: 'expectedNet' | 'projection',
): Pick<ExpectedNetCardModel, 'status' | 'statusNote'> {
    switch (rulebookStatus) {
        case OverviewSectionStatus.Failed: {
            return {
                status: ExpectedNetStatus.Failed,
                statusNote: text.t(`${card}.rulebookFailed`, {
                    sources: sourceList(text, [PortfolioSource.Rulebook]),
                }),
            };
        }
        case OverviewSectionStatus.Pending: {
            return {
                status: ExpectedNetStatus.Pending,
                statusNote: text.t(`${card}.rulebookPending`, {
                    sources: sourceList(text, [PortfolioSource.Rulebook]),
                }),
            };
        }
        case OverviewSectionStatus.Ready: {
            return {
                status: ExpectedNetStatus.NoPlans,
                statusNote: text.t(`${card}.noPlans`),
            };
        }
    }
}

function openFundedOf(
    entries: readonly { readonly row: LedgerAccountRow }[],
): number {
    return entries.filter(
        (entry) =>
            entry.row.stage === AccountStage.Funded &&
            !isEndedStatus(entry.row.status),
    ).length;
}

function optInsText(
    text: OverviewText,
    accountsText: AccountsText,
    optIns: PlanOptIns,
): string {
    const taken = takenOptInsOf(optIns).map((optIn) =>
        describePlanOptIn(accountsText, optIn),
    );
    return taken.length === 0
        ? text.t('run.noOptIns')
        : text.format.conjunctionList(taken);
}

function optionalCents(text: OverviewText, value: null | UsdCents): string {
    return value === null
        ? text.format.notApplicable
        : usdCentsText(text.format, value);
}

function optionalCount(text: OverviewText, value: null | number): string {
    return value === null ? text.t('liveProximity.noSource') : String(value);
}

function optionalWholeDollars(
    text: OverviewText,
    value: null | number,
): string {
    return value === null
        ? text.format.notApplicable
        : wholeDollarsText(text, value);
}

function outcomesCard(
    text: OverviewText,
    accountsText: AccountsText,
    ledger: PortfolioLedger,
    names: PlanNames,
    sampleThresholds: SampleThresholds,
    engine: EngineView,
): OutcomesCardModel {
    const outcomes = realizedOutcomes(ledger);
    const open = outcomes.perPlan.reduce(
        (sum, row) => sum + row.openFundedAccounts,
        0,
    );
    return {
        disclosures: [
            ...(outcomes.perPlan.length === 0
                ? []
                : [text.t('outcomes.openSurvivors', { count: open })]),
            ...(outcomes.perPlan.length === 0
                ? []
                : [text.t('funnel.majorityVote')]),
            ...(outcomes.ledgerOnlyAccounts === 0
                ? []
                : [
                      text.t('outcomes.ledgerOnly', {
                          count: outcomes.ledgerOnlyAccounts,
                      }),
                  ]),
            modeledOutcomesDisclosure(text, engine),
            ...survivalBasisDisclosure(text, engine),
        ],
        rateNote: rateNoteOf(text, sampleThresholds),
        rows: outcomes.perPlan.map((row) => ({
            fundedSurvival: formatSampledRate(
                text,
                accountsText,
                row.fundedSurvival,
                SampleKind.FundedAccounts,
                sampleThresholds,
            ),
            fundedSurvivalCounts: independentCountsText(
                text,
                row.fundedSurvivalAccounts,
                row.fundedSurvival?.n ?? 0,
                'accounts',
            ),
            key: row.planSerial,
            modeledFundedSurvival: engineSlotText(
                text,
                documentedSlotOf(engine, row.planSerial),
                (figures) =>
                    text.t('outcomes.survivalOver', {
                        days: String(figures.fundedHorizonDays),
                        rate: estimatePercent(
                            text.format,
                            figures.fundedSurvivalProbability,
                            figures.trials,
                        ),
                    }),
            ),
            modeledPassRate: row.instantFunded
                ? text.t('outcomes.instantFunded')
                : engineSlotText(
                      text,
                      documentedSlotOf(engine, row.planSerial),
                      (figures) =>
                          estimatePercent(
                              text.format,
                              figures.attemptPassProbability,
                              figures.trials,
                          ),
                  ),
            modeledSessionsToFunded: row.instantFunded
                ? text.t('outcomes.instantFunded')
                : engineSlotText(
                      text,
                      documentedSlotOf(engine, row.planSerial),
                      (figures) =>
                          modeledSessionsText(text, figures.daysToPass),
                  ),
            openFunded: String(row.openFundedAccounts),
            passRate: row.instantFunded
                ? text.t('outcomes.instantFunded')
                : formatSampledRate(
                      text,
                      accountsText,
                      row.passRate,
                      SampleKind.EvalAttempts,
                      sampleThresholds,
                  ),
            passRateCounts: row.instantFunded
                ? text.t('outcomes.instantFunded')
                : independentCountsText(
                      text,
                      row.passRateAttempts,
                      row.passRate?.n ?? 0,
                      'attempts',
                  ),
            plan: names.of(row.planSerial),
            sessionsToFunded: row.instantFunded
                ? text.t('outcomes.instantFunded')
                : formatSessions(text, row.sessionsToFunded),
            sortValues: {
                fundedSurvival: measuredRateOf(
                    row.fundedSurvival,
                    SampleKind.FundedAccounts,
                    sampleThresholds,
                ),
                modeledFundedSurvival: engineSlotNumber(
                    documentedSlotOf(engine, row.planSerial),
                    (figures) => figures.fundedSurvivalProbability.value,
                ),
                modeledPassRate: row.instantFunded
                    ? null
                    : engineSlotNumber(
                          documentedSlotOf(engine, row.planSerial),
                          (figures) => figures.attemptPassProbability.value,
                      ),
                modeledSessionsToFunded: row.instantFunded
                    ? null
                    : engineSlotNumber(
                          documentedSlotOf(engine, row.planSerial),
                          (figures) => figures.daysToPass?.value ?? null,
                      ),
                openFunded: row.openFundedAccounts,
                passRate: row.instantFunded
                    ? null
                    : measuredRateOf(
                          row.passRate,
                          SampleKind.EvalAttempts,
                          sampleThresholds,
                      ),
                sessionsToFunded: row.instantFunded
                    ? null
                    : (row.sessionsToFunded?.value ?? null),
            },
        })),
    };
}

function overviewAlert(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    alert: AccountAlert,
): OverviewAlert {
    const subject = alertSubjectView(accountsText, alert);
    return {
        action: alertActionOf(alert),
        disclosures: alert.disclosures.map((disclosure) =>
            text.t(`alerts.disclosure.${disclosure}`),
        ),
        href:
            alert.subject.kind === AlertSubjectKind.Account
                ? routes.propCalculator.accounts.detail(alert.subject.accountId)
                : null,
        key: subject.key,
        kind: alert.kind,
        kindLabel: alertKindLabel(accountsText, alert.kind),
        message: alertMessage(accountsText, engineText, alert),
        severity: alert.severity,
        subjectLabel:
            alert.subject.kind === AlertSubjectKind.Portfolio
                ? null
                : subject.label,
    };
}

function overviewLedger(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    section: SectionLoad<LedgerRows>,
    today: string,
    userId: string,
    firms: FirmNames,
    statementTargets: MonthlyStatementTargets,
    sampleThresholds: SampleThresholds,
    retainedCushionCents: null | UsdCents,
    bankrollParameters: BankrollParameters,
    violations: PortfolioLoad['violations'],
    decisions: PortfolioLoad['decisions'],
    engine: OverviewEngine,
    rulebook: RulebookState,
    realizedRisk: null | RealizedLossRisk,
): OverviewLedger {
    switch (section.status) {
        case OverviewSectionStatus.Failed: {
            return {
                kind: OverviewSectionStatus.Failed,
                message: text.t('gap.ledgerFailed', {
                    sources: sourceList(text, section.failed),
                }),
            };
        }
        case OverviewSectionStatus.Pending: {
            return { kind: OverviewSectionStatus.Pending };
        }
        case OverviewSectionStatus.Ready: {
            return readyLedger(
                text,
                accountsText,
                engineText,
                section.rows,
                today,
                userId,
                firms,
                statementTargets,
                sampleThresholds,
                retainedCushionCents,
                bankrollParameters,
                violations,
                decisions,
                engine,
                rulebook,
                realizedRisk,
            );
        }
    }
}

function paidPayoutsDetail(
    text: OverviewText,
    paid: number,
    grossOnly: number,
): string {
    return text.t('kpis.payouts.detail', { count: paid, gross: grossOnly });
}

function payoutCountText(
    { format, t }: OverviewText,
    { count, mean }: Pick<PayoutSizeStats, 'count' | 'mean'>,
): string {
    return mean !== null && mean.n < count
        ? t('payoutSizes.countWithCopies', {
              count: format.count(count),
              different: format.count(mean.n),
          })
        : format.count(count);
}

function payoutPolicyLabel(
    text: OverviewText,
    requestSize: null | number,
): string {
    return requestSize === null
        ? text.t('run.payoutPolicy.unresolved')
        : text.t('run.payoutPolicy.request', {
              amount: text.format.currency(requestSize),
          });
}

function payoutsCountedText(
    { t }: OverviewText,
    { count, mean }: Pick<PayoutSizeStats, 'count' | 'mean'>,
): string {
    return t('payoutSizes.counted', {
        copies: mean !== null && mean.n < count ? 'merged' : 'none',
        count,
    });
}

function payoutSizeBalanceRow(
    text: OverviewText,
    key: PayoutBalanceBandKey,
    band: PayoutSizeStats['byBalance'][keyof PayoutSizeStats['byBalance']],
): PayoutSizeBalanceRow {
    return {
        count: payoutCountText(text, band),
        key,
        label: text.t(`payoutSizes.balance.${key}`),
        mean: meanPayoutText(text, band.mean),
        median: optionalCents(text, band.median),
    };
}

function payoutSizeDisclosures(
    text: OverviewText,
    stats: PayoutSizeStats,
    hasCushion: boolean,
): string[] {
    const disclosures: string[] = [];
    const averageNote = averagePayoutNote(text, stats);
    if (averageNote !== null) disclosures.push(averageNote);
    if (stats.count > 0) {
        disclosures.push(
            text.t('payoutSizes.quantiles', { count: stats.count }),
        );
    }
    if (stats.grossOnlyPayouts > 0) {
        disclosures.push(
            text.t('payoutSizes.grossOnly', { count: stats.grossOnlyPayouts }),
        );
    }
    if (stats.lowBalanceCount > 0) {
        disclosures.push(
            text.t('payoutSizes.lowBalance', { count: stats.lowBalanceCount }),
        );
    }
    disclosures.push(
        text.t(
            hasCushion
                ? 'payoutSizes.lowBalanceBasis'
                : 'payoutSizes.lowBalanceUnavailable',
        ),
    );
    return disclosures;
}

function payoutSizeFirmRow(
    text: OverviewText,
    row: PayoutsByFirm,
    firms: FirmNames,
): PayoutSizeFirmRow {
    return {
        count: payoutCountText(text, row),
        firm: firms.of(row.firmKey),
        key: firmKeyId(row.firmKey),
        mean: meanPayoutText(text, row.mean),
        sortValues: { count: row.count, mean: row.mean?.value ?? null },
    };
}

function payoutSizeGroupRow(
    text: OverviewText,
    row: PayoutsByAccountSize,
): PayoutSizeGroupRow {
    return {
        accountSize: text.format.compactCurrency(row.accountSize),
        count: payoutCountText(text, row),
        key: String(row.accountSize),
        mean: meanPayoutText(text, row.mean),
        sortValues: {
            accountSize: row.accountSize,
            count: row.count,
            mean: row.mean?.value ?? null,
        },
    };
}

function payoutSizesCard(
    text: OverviewText,
    accountsText: AccountsText,
    ledger: PortfolioLedger,
    firms: FirmNames,
    snapshots: readonly OverviewSnapshotRow[],
    retainedCushionCents: null | UsdCents,
): PayoutSizesCardModel {
    const stats = payoutSizeStats(
        ledger,
        payoutSizeSnapshotOptions(snapshots, retainedCushionCents),
    );
    const hasCushion = retainedCushionCents !== null && snapshots.length > 0;
    return {
        byAccountSize: stats.byAccountSize.map((row) =>
            payoutSizeGroupRow(text, row),
        ),
        byBalance: [
            payoutSizeBalanceRow(
                text,
                PayoutBalanceBandKey.LowBalance,
                stats.byBalance.lowBalance,
            ),
            payoutSizeBalanceRow(
                text,
                PayoutBalanceBandKey.AboveCushion,
                stats.byBalance.aboveCushion,
            ),
            payoutSizeBalanceRow(
                text,
                PayoutBalanceBandKey.NoSnapshot,
                stats.byBalance.noSnapshot,
            ),
        ],
        byFirm: stats.byFirm.map((row) => payoutSizeFirmRow(text, row, firms)),
        byStage: stats.byStage.map((row) =>
            payoutSizeStageRow(text, accountsText, row),
        ),
        count: stats.count,
        disclosures: payoutSizeDisclosures(text, stats, hasCushion),
        grossOnlyPayouts: stats.grossOnlyPayouts,
        lowBalanceCount: stats.lowBalanceCount,
        mean: meanPayoutText(text, stats.mean),
        meanCaption: payoutsCountedText(text, stats),
        median: usdCentsText(text.format, stats.median),
        p10: usdCentsText(text.format, stats.p10),
        p90: usdCentsText(text.format, stats.p90),
        sizesDollars: stats.sizesCents.map((cents) => usdCentsToDollars(cents)),
    };
}

function payoutSizeSnapshotOptions(
    snapshots: readonly OverviewSnapshotRow[],
    retainedCushionCents: null | UsdCents,
): PayoutSizeStatsOptions {
    if (retainedCushionCents === null) {
        return {};
    }
    const byAccount = Map.groupBy(snapshots, (snapshot) => snapshot.accountId);
    return {
        latestBalanceOnOrBefore: (accountId, asOf) =>
            latestSnapshotBalanceOf(byAccount.get(accountId) ?? [], asOf),
        retainedCushionCents,
    };
}

function payoutSizeStageRow(
    text: OverviewText,
    accountsText: AccountsText,
    row: PayoutsByStage,
): PayoutSizeStageRow {
    return {
        count: payoutCountText(text, row),
        key: row.stage,
        mean: meanPayoutText(text, row.mean),
        stage: accountStageLabel(accountsText, row.stage),
    };
}

function payoutsPerPaidFundedOf(figures: DocumentedRunFigures): null | number {
    const paidShare = figures.anyPayoutGivenFundedProbability.value;
    return paidShare > 0
        ? figures.payoutsPerFundedAccount.value / paidShare
        : null;
}

function planAttemptsPerMonth(
    ledger: PortfolioLedger,
    planSerial: string,
    today: string,
): number {
    const group = ledger
        .planGroups()
        .find((candidate) => candidate.planSerial === planSerial);
    if (group === undefined) return 0;
    const planLedger = PortfolioLedger.fromRows(ledger.userId, {
        accounts: group.accounts.map((entry) => entry.row),
        events: group.accounts.flatMap((entry) => entry.events),
        fees: group.accounts.flatMap((entry) => entry.fees),
        payouts: group.accounts.flatMap((entry) => entry.payouts),
    });
    return attemptThroughput(planLedger, today).meanPerMonth;
}

function planLimitBudgetCentsOf(
    cheapestAttemptCents: null | number,
    usage: PlanCapUsage,
): null | number {
    const freeSlots = usage.plans.reduce((sum, row) => sum + row.freeSlots, 0);
    return cheapestAttemptCents === null || usage.plans.length === 0
        ? null
        : Math.round(freeSlots * cheapestAttemptCents);
}

function planNames(
    { format }: Pick<OverviewText, 'format'>,
    ledger: PortfolioLedger,
): PlanNames {
    const names = writtenPlanNames(ledger);
    return { of: (planSerial) => format.planName(names.of(planSerial)) };
}

function policyKeyOf(planSerial: string, optIns: PlanOptIns): string {
    return [planSerial, ...takenOptInsOf(optIns)].join('+');
}

function policyNamesOf(
    text: OverviewText,
    accountsText: AccountsText,
    names: PlanNames,
    groups: readonly Pick<HeldPolicyGroup, 'planSerial'>[],
): PolicyNames {
    const counts = new Map<string, number>();
    for (const group of groups) {
        counts.set(group.planSerial, (counts.get(group.planSerial) ?? 0) + 1);
    }
    return {
        of: (planSerial, optIns) =>
            (counts.get(planSerial) ?? 0) > 1
                ? `${names.of(planSerial)} (${optInsText(text, accountsText, optIns)})`
                : names.of(planSerial),
    };
}

function policySourceText(
    text: OverviewText,
    source: null | PolicyQuote,
): string {
    return source === null
        ? text.t('liveProximity.noSource')
        : text.t('liveProximity.quoteSource', {
              date: text.format.date(source.fetchedOn),
              quote: source.quote,
              url: source.url,
          });
}

function pooledCapCard(
    text: OverviewText,
    ledger: PortfolioLedger,
    names: PlanNames,
    firms: FirmNames,
    capUsage: PlanCapUsage,
): PooledCapCardModel {
    const usage = pooledCapUsage(ledger);
    return {
        countingNote: text.t('caps.poolCounting'),
        householdNote: householdNoteOf(
            text,
            usage.householdDisclosedFirmIds,
            firms,
        ),
        leftOutNote: combinedNote(
            unresolvedNote(text, capUsage.unresolvedAccounts),
            ledgerOnlyCapNote(text, capUsage.ledgerOnlyAccounts),
        ),
        rows: usage.plans.map((row) => ({
            cap: String(row.cap),
            freeSlots: String(row.freeSlots),
            key: row.planSerial,
            note: capNote(text, row.used, row.cap, row.suspended),
            plan: names.of(row.planSerial),
            poolFreeSlots:
                row.poolFreeSlots === null
                    ? text.format.notApplicable
                    : String(row.poolFreeSlots),
            scope: pooledCapScopeOf(row),
            sortValues: {
                cap: row.cap,
                freeSlots: row.freeSlots,
                poolFreeSlots: row.poolFreeSlots,
                used: row.used,
            },
            used: String(row.used),
        })),
        scopeNote: capScopeNoteOf(
            text,
            usage.capScopeUnverifiedFirmIds.map((firmId) =>
                firms.of(firmKeyOf({ externalFirmId: null, firmId })),
            ),
            new Set(usage.plans.map((row) => row.firmId)).size,
        ),
    };
}

function pooledCapScopeOf(row: PooledCapPlanRow): PooledCapScope {
    if (row.poolFreeSlots !== null) return PooledCapScope.SharedPool;
    return row.isVerified
        ? PooledCapScope.PerPlan
        : PooledCapScope.CapScopeUnverified;
}

function projectionAccountsText(
    text: OverviewText,
    figures: PortfolioProjectionFigures,
): string {
    const { accountsRequested, accountsSimulated } = figures;
    return accountsSimulated === accountsRequested
        ? text.t('projection.accounts', { count: accountsSimulated })
        : text.t('projection.accountsCapped', {
              requested: String(accountsRequested),
              simulated: String(accountsSimulated),
          });
}

function projectionBreakEvenText(
    text: OverviewText,
    timeline: PortfolioTimelineResult,
): string {
    const month = breakEvenMonthOf(timeline);
    return month === null
        ? text.t('projection.notReached')
        : text.t('projection.breakEven', {
              months: text.format.number(month, 1),
          });
}

function projectionCard(
    text: OverviewText,
    engineText: EngineText,
    names: PolicyNames,
    engine: OverviewEngine,
    requests: readonly OverviewRequest[],
    rulebookStatus: OverviewSectionStatus,
): ProjectionCardModel {
    if (requests.length === 0) {
        return {
            disclosures: [],
            refused: [],
            rows: [],
            ...noRequestStatusOf(text, rulebookStatus, 'projection'),
        };
    }
    const slots = requests.map((request) => ({
        request,
        slot: engineSlotOf(engine, request, (result) =>
            result.kind === OverviewRequestKind.PortfolioProjection
                ? result.figures
                : null,
        ),
    }));
    const status = slots.some(({ slot }) => slot.kind === EngineSlotKind.Failed)
        ? ExpectedNetStatus.Failed
        : slots.some(({ slot }) => slot.kind === EngineSlotKind.Pending)
          ? ExpectedNetStatus.Pending
          : ExpectedNetStatus.Ready;
    return {
        disclosures: [
            text.t('projection.disclosure.noInstrument'),
            text.t('projection.disclosure.independent'),
            text.t('projection.disclosure.fromState'),
        ],
        refused: slots.flatMap(({ request, slot }) =>
            slot.kind === EngineSlotKind.Refused
                ? {
                      key: overviewRequestKey(request),
                      plan: names.of(request.planSerial, request.optIns),
                      reason: slot.reason,
                  }
                : [],
        ),
        rows: slots.map(({ request, slot }) =>
            projectionRow(text, engineText, names, request, slot),
        ),
        status,
        statusNote:
            status === ExpectedNetStatus.Failed
                ? text.t('projection.failed', {
                      error: periodTerminated(
                          groupFailureOf(
                              engine,
                              OverviewRequestGroup.Projection,
                          ) ?? text.t('shared.notAvailable'),
                      ),
                  })
                : status === ExpectedNetStatus.Pending
                  ? text.t('run.computing')
                  : null,
    };
}

function projectionFigureText(
    text: OverviewText,
    slot: EngineSlot<PortfolioProjectionFigures>,
    ready: (figures: PortfolioProjectionFigures) => string,
): string {
    switch (slot.kind) {
        case EngineSlotKind.Failed: {
            return UNAVAILABLE_FIGURE;
        }
        case EngineSlotKind.Pending: {
            return PENDING_FIGURE;
        }
        case EngineSlotKind.Ready: {
            return ready(slot.figures);
        }
        case EngineSlotKind.Refused: {
            return text.format.notApplicable;
        }
    }
}

function projectionFor(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    load: PortfolioLoad,
    userId: string,
    engine: OverviewEngine,
): OverviewProjection {
    const section = load.ledger;
    switch (section.status) {
        case OverviewSectionStatus.Failed: {
            return {
                kind: OverviewSectionStatus.Failed,
                message: text.t('gap.projectionFailed', {
                    sources: sourceList(text, section.failed),
                }),
            };
        }
        case OverviewSectionStatus.Pending: {
            return { kind: OverviewSectionStatus.Pending };
        }
        case OverviewSectionStatus.Ready: {
            const { rulebook } = load;
            const computed = ledgerOrDateFailure(() => {
                const ledger = PortfolioLedger.fromRows(userId, section.rows);
                return projectionCard(
                    text,
                    engineText,
                    policyNamesOf(
                        text,
                        accountsText,
                        planNames(text, ledger),
                        heldPolicyGroupsOf(ledger),
                    ),
                    engine,
                    projectionRequestsOfLedger(ledger, rulebook),
                    rulebookStateOf(load).status,
                );
            });
            switch (computed.kind) {
                case OverviewSectionStatus.Failed: {
                    return {
                        kind: OverviewSectionStatus.Failed,
                        message: text.t('gap.projectionStoredDate', {
                            error: periodTerminated(computed.message),
                        }),
                    };
                }
                case OverviewSectionStatus.Ready: {
                    return {
                        kind: OverviewSectionStatus.Ready,
                        model: computed.value,
                    };
                }
            }
        }
    }
}

function projectionLabels(
    text: OverviewText,
    request: OverviewRequest,
    slot: EngineSlot<PortfolioProjectionFigures>,
): ProjectionLabels {
    const { enginePolicy, rulebook, run } = request.spec;
    const figures = slot.kind === EngineSlotKind.Ready ? slot.figures : null;
    return {
        creditBasis: text.t('projection.creditBasis'),
        horizon: shownFigureText(
            text,
            projectionFigureText(text, slot, (ready) =>
                text.t('projection.horizon', { days: String(ready.dayBudget) }),
            ),
        ),
        lifetimeCapBasis: lifetimeCapBasisText(
            text,
            enginePolicy.lifetimePayoutCapBasis,
            enginePolicy.lifetimePayoutCapOverride ?? undefined,
        ),
        payoutPolicy: payoutPolicyLabel(
            text,
            figures?.payoutRequestSize ?? overviewDocumentedRequestOf(request),
        ),
        retainedCushion: retainedCushionLabel(
            text,
            enginePolicy,
            figures?.minRetainedCushion ?? null,
        ),
        startBasis: text.t('projection.startBasis'),
        tradesPerDay: text.t('projection.tradesPerDay', {
            evalTrades: String(rulebook.strategy.tradesPerDayMax),
            fundedTrades: String(rulebook.funded.tradesPerDayMax),
        }),
        trials: formatTrials(text, figures?.trials ?? run.trials),
    };
}

function projectionRequestsOfLedger(
    ledger: PortfolioLedger,
    rulebook: null | RulebookParameters,
): readonly OverviewRequest[] {
    return rulebook === null
        ? []
        : overviewProjectionRequestsFor(heldPlanInputsOf(ledger), rulebook);
}

function projectionRow(
    text: OverviewText,
    engineText: EngineText,
    names: PolicyNames,
    request: OverviewRequest,
    slot: EngineSlot<PortfolioProjectionFigures>,
): ProjectionRow {
    const timelineText = (
        series: (timeline: PortfolioTimelineResult) => readonly number[],
    ) =>
        projectionFigureText(text, slot, (figures) => {
            const last = series(figures.timeline).at(-1);
            return last === undefined
                ? text.format.notApplicable
                : text.format.currency(last);
        });
    const lastOf = (
        series: (timeline: PortfolioTimelineResult) => readonly number[],
    ) =>
        engineSlotNumber(
            slot,
            (figures) => series(figures.timeline).at(-1) ?? null,
        );
    return {
        accounts: projectionFigureText(text, slot, (figures) =>
            projectionAccountsText(text, figures),
        ),
        assumptions:
            slot.kind === EngineSlotKind.Ready
                ? projectionAssumptionsText(
                      engineText,
                      slot.figures.timeline.assumptions,
                  )
                : null,
        breakEvenMonth: projectionFigureText(text, slot, (figures) =>
            projectionBreakEvenText(text, figures.timeline),
        ),
        finalNet: {
            p10: timelineText((timeline) => timeline.netP10),
            p50: timelineText((timeline) => timeline.netP50),
            p90: timelineText((timeline) => timeline.netP90),
        },
        finalPayoutMedian: timelineText((timeline) => timeline.payoutP50),
        finalSpendMedian: timelineText((timeline) => timeline.spendP50),
        key: policyKeyOf(request.planSerial, request.optIns),
        labels: projectionLabels(text, request, slot),
        notHonoured:
            slot.kind === EngineSlotKind.Ready
                ? timelineGapTexts(engineText, slot.figures)
                : [],
        plan: names.of(request.planSerial, request.optIns),
        probabilityEverPositive: projectionFigureText(text, slot, (figures) =>
            text.format.simulatedShare(
                figures.timeline.pEverCashflowPositive,
                figures.timeline.trials,
            ),
        ),
        probabilityFinalNetNegative: projectionFigureText(
            text,
            slot,
            (figures) =>
                text.format.simulatedShare(
                    figures.timeline.pFinalNetNegative,
                    figures.timeline.trials,
                ),
        ),
        result:
            slot.kind === EngineSlotKind.Ready ? slot.figures.timeline : null,
        sortValues: {
            accounts: engineSlotNumber(
                slot,
                (figures) => figures.accountsSimulated,
            ),
            breakEvenMonth: engineSlotNumber(slot, (figures) =>
                breakEvenMonthOf(figures.timeline),
            ),
            finalNetP10: lastOf((timeline) => timeline.netP10),
            finalNetP50: lastOf((timeline) => timeline.netP50),
            finalNetP90: lastOf((timeline) => timeline.netP90),
            finalPayoutMedian: lastOf((timeline) => timeline.payoutP50),
            finalSpendMedian: lastOf((timeline) => timeline.spendP50),
            probabilityEverPositive: engineSlotNumber(
                slot,
                (figures) => figures.timeline.pEverCashflowPositive,
            ),
            probabilityFinalNetNegative: engineSlotNumber(
                slot,
                (figures) => figures.timeline.pFinalNetNegative,
            ),
        },
    };
}

function rateNoteOf({ t }: OverviewText, thresholds: SampleThresholds): string {
    return t('shared.rateFrom', {
        accounts: String(minRateSamples(SampleKind.FundedAccounts, thresholds)),
        attempts: String(minRateSamples(SampleKind.EvalAttempts, thresholds)),
    });
}

function readableError(error: unknown): string {
    return periodTerminated(errorMessage(error));
}

function readinessBoardCard(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    toolText: ToolPagesText,
    board: PayoutReadinessBoard,
    accounts: ReadonlyMap<string, OverviewAccountRow>,
    payouts: readonly LedgerPayoutRow[],
    today: string,
): ReadinessBoardCardModel {
    const labelOf = (accountId: string): string =>
        accounts.get(accountId)?.label ?? accountId;
    const debitDayOf = (accountId: string) =>
        payoutDebitDayOf(accounts.get(accountId)?.firmId ?? null);
    const isLiveRow = ({
        accountId,
        notApplicable,
    }: PayoutReadinessBoard['notApplicable'][number]): boolean =>
        notApplicable.kind === PayoutReadinessNotApplicableKind.NotFunded &&
        accounts.get(accountId)?.stage === AccountStage.Live;
    const eligible = board.rows.filter(
        (row) => row.kind === PayoutReadinessRowKind.Eligible,
    );
    const blocked = board.rows.filter(
        (row) => row.kind === PayoutReadinessRowKind.Blocked,
    );
    return {
        disclosure: text.t('boards.readiness.disclosure'),
        liveAccounts: board.notApplicable
            .filter((row) => isLiveRow(row))
            .map((row) => labelOf(row.accountId)),
        liveAccountsWithoutRules: board.notApplicable
            .filter(
                (row) =>
                    row.notApplicable.kind ===
                    PayoutReadinessNotApplicableKind.LiveRulesUnknown,
            )
            .map((row) => labelOf(row.accountId)),
        notFundedCount: board.notApplicable.filter(
            (row) =>
                row.notApplicable.kind ===
                    PayoutReadinessNotApplicableKind.NotFunded &&
                !isLiveRow(row),
        ).length,
        rows: [...eligible, ...blocked].map((row) =>
            readinessRow(
                text,
                engineText,
                toolText,
                row,
                labelOf(row.accountId),
                payoutsDebitedBetween(
                    payouts.filter(
                        (payout) => payout.accountId === row.accountId,
                    ),
                    row.asOf,
                    today,
                    debitDayOf(row.accountId),
                ),
            ),
        ),
        unavailable: board.notApplicable.flatMap((row) =>
            row.notApplicable.kind ===
            PayoutReadinessNotApplicableKind.Unavailable
                ? [
                      unavailableAccountRow(
                          row.accountId,
                          accounts,
                          accountStateUnavailableText(
                              accountsText,
                              accounts.get(row.accountId),
                              row.notApplicable.reason,
                          ),
                          isNewBalanceNeeded(row.notApplicable.reason),
                      ),
                  ]
                : [],
        ),
    };
}

function readinessRow(
    text: OverviewText,
    engineText: EngineText,
    toolText: ToolPagesText,
    row: PayoutReadinessBoard['rows'][number],
    account: string,
    newerPayouts: readonly LedgerPayoutRow[],
): ReadinessRow {
    switch (row.kind) {
        case PayoutReadinessRowKind.Blocked: {
            return {
                account,
                asOf: row.asOf,
                key: row.accountId,
                netAfterSplit: text.format.notApplicable,
                note:
                    row.pendingAmountCents === null
                        ? null
                        : newerPayoutsNoteOf(
                              text,
                              newerPayouts,
                              row.pendingAmountCents,
                          ),
                requested: text.format.notApplicable,
                sortValues: { netAfterSplit: null, requested: null },
                unlock: [
                    payoutBlockReasonText(toolText, engineText, row.reason),
                    ...(row.pendingAmountCents === null
                        ? [payoutWaitText(toolText, row.wait, row.reason)]
                        : []),
                ]
                    .map((part) => sentenceOf(part))
                    .join(' '),
            };
        }
        case PayoutReadinessRowKind.Eligible: {
            return {
                account,
                asOf: row.asOf,
                key: row.accountId,
                netAfterSplit: usdCentsText(
                    text.format,
                    row.traderReceivesCents,
                ),
                note: combinedNote(
                    row.firmMinimumNotice === null
                        ? null
                        : text.t('boards.readiness.firmMinimum', {
                              minimum: usdCentsText(
                                  text.format,
                                  row.firmMinimumNotice
                                      .minimumRequestAmountCents,
                              ),
                              request: usdCentsText(
                                  text.format,
                                  row.firmMinimumNotice.requestedAmountCents,
                              ),
                          }),
                    row.liveTriggerCoverage === LiveTriggerCoverage.Enforced
                        ? null
                        : text.t('boards.readiness.liveTriggersNotChecked'),
                ),
                requested: usdCentsText(text.format, row.requestedAmountCents),
                sortValues: {
                    netAfterSplit: row.traderReceivesCents,
                    requested: row.requestedAmountCents,
                },
                unlock: text.t('boards.readiness.ready'),
            };
        }
    }
}

function readyDocumentedFigures(
    engine: EngineView,
): DocumentedRunFigures | null {
    for (const plan of engine.plans.values()) {
        if (plan.documented.kind === EngineSlotKind.Ready) {
            return plan.documented.figures;
        }
    }
    return null;
}

function readyLedger(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    rows: LedgerRows,
    today: string,
    userId: string,
    firms: FirmNames,
    statementTargets: MonthlyStatementTargets,
    sampleThresholds: SampleThresholds,
    retainedCushionCents: null | UsdCents,
    bankrollParameters: BankrollParameters,
    violations: PortfolioLoad['violations'],
    decisions: PortfolioLoad['decisions'],
    engine: OverviewEngine,
    rulebook: RulebookState,
    realizedRisk: null | RealizedLossRisk,
): OverviewLedger {
    const computed = ledgerOrDateFailure(() => {
        const ledger = PortfolioLedger.fromRows(userId, rows);
        return ledgerCards(
            text,
            accountsText,
            engineText,
            ledger,
            today,
            firms,
            statementTargets,
            sampleThresholds,
            rows.snapshots,
            retainedCushionCents,
            bankrollParameters,
            violations,
            decisions,
            engineViewOf(
                engineText,
                engine,
                engineRequestsOfLedger(ledger, rulebook.parameters),
                rulebook,
            ),
            realizedRisk,
            rows.accounts.filter((row) => row.hasCorruptTags === true),
        );
    });
    switch (computed.kind) {
        case OverviewSectionStatus.Failed: {
            return {
                kind: OverviewSectionStatus.Failed,
                message: text.t('gap.ledgerStoredDate', {
                    error: periodTerminated(computed.message),
                }),
            };
        }
        case OverviewSectionStatus.Ready: {
            return { ...computed.value, kind: OverviewSectionStatus.Ready };
        }
    }
}

function readyRowsOf(
    text: OverviewText,
    load: PortfolioLoad,
    failedKey: 'evSourcesFailed' | 'setupFailed',
):
    | OverviewSectionGap
    | {
          readonly alerts: AlertRows;
          readonly kind: OverviewSectionStatus.Ready;
          readonly ledger: LedgerRows;
      } {
    const failed = boardFailures(load);
    if (failed.length > 0) {
        return {
            kind: OverviewSectionStatus.Failed,
            message: text.t(`gap.${failedKey}`, {
                sources: sourceList(text, failed),
            }),
        };
    }
    if (
        load.alerts.status !== OverviewSectionStatus.Ready ||
        load.ledger.status !== OverviewSectionStatus.Ready
    ) {
        return { kind: OverviewSectionStatus.Pending };
    }
    return {
        alerts: load.alerts.rows,
        kind: OverviewSectionStatus.Ready,
        ledger: load.ledger.rows,
    };
}

function realizedHorizonDaysOf(engine: EngineView): number {
    const tradingDays = engineHorizonTradingDaysOf(engine);
    return tradingDays === null
        ? DEFAULT_REALIZED_HORIZON_DAYS
        : calendarHorizonDaysOf(tradingDays);
}

function realizedHorizonDisclosureOf(
    text: OverviewText,
    engine: EngineView,
): string {
    const tradingDays = engineHorizonTradingDaysOf(engine);
    return tradingDays === null
        ? text.t('attempts.realizedHorizon.approximated', {
              days: String(DEFAULT_REALIZED_HORIZON_DAYS),
          })
        : text.t('attempts.realizedHorizon.engine', {
              calendarDays: String(calendarHorizonDaysOf(tradingDays)),
              tradingDays: String(tradingDays),
          });
}

function realizedLossRiskFor(
    load: PortfolioLoad,
    today: string,
    userId: string,
): null | RealizedLossRisk {
    if (load.ledger.status !== OverviewSectionStatus.Ready) return null;
    try {
        return realizedLossRiskOf(
            PortfolioLedger.fromRows(userId, load.ledger.rows),
            today,
            load.bankrollParameters.lossRiskThreshold,
            load.sampleThresholds,
        );
    } catch (error) {
        if (error instanceof IsoDateError) return null;
        throw error;
    }
}

function realizedLossRiskOf(
    ledger: PortfolioLedger,
    today: string,
    lossRiskThreshold: null | number,
    sampleThresholds: SampleThresholds,
): null | RealizedLossRisk {
    const attemptCostCents = pooledAttemptCostCentsOf(ledger);
    if (attemptCostCents === null || attemptCostCents <= 0) return null;
    return realizedLossRisk({
        asOfDate: today,
        attemptCostCents,
        availableCents: bankrollOf(ledger, today).availableCents,
        draws: REALIZED_LOSS_RISK_DRAWS,
        ledger,
        lossRiskThreshold,
        sampleThresholds,
        seed: REALIZED_LOSS_RISK_SEED,
        toFirstPayoutFallbackDays: TO_FIRST_PAYOUT_FALLBACK_DAYS,
    });
}

function reconciliationExtrasFor(
    load: PortfolioLoad,
    userId: string,
): Pick<AlertExtras, 'firmReconciliation' | 'rounds'> {
    if (
        load.ledger.status !== OverviewSectionStatus.Ready ||
        load.checks.status !== OverviewSectionStatus.Ready
    ) {
        return {};
    }
    const { firmStatements, rounds } = load.checks.rows;
    const { rows } = load.ledger;
    const computed = ledgerOrDateFailure(() =>
        reconciliationExtrasOfLedger(
            PortfolioLedger.fromRows(userId, {
                ...rows,
                firmStatements,
                rounds,
            }),
        ),
    );
    return computed.kind === OverviewSectionStatus.Ready ? computed.value : {};
}

function reconciliationExtrasOfLedger(
    ledger: PortfolioLedger,
): Required<Pick<AlertExtras, 'firmReconciliation' | 'rounds'>> {
    return {
        firmReconciliation: firmReconciliation(ledger),
        rounds: ledger.rounds.map((round) => alertRoundOf(ledger, round)),
    };
}

function refusalOf<Figures>(
    text: OverviewText,
    label: string,
    slot: EngineSlot<Figures>,
    request: OverviewRequest,
): readonly ExpectedNetRefusal[] {
    return slot.kind === EngineSlotKind.Refused
        ? [
              {
                  key: overviewRequestKey(request),
                  plan: label,
                  reason: slot.reason,
                  run: text.t(`expectedNet.run.${request.kind}`),
              },
          ]
        : [];
}

function reportedPayoutsTakenOf(
    snapshots: readonly OverviewSnapshotRow[],
): ReadonlyMap<string, number> {
    return new Map(
        Map.groupBy(snapshots, (snapshot) => snapshot.accountId)
            .entries()
            .flatMap(([accountId, rows]) => {
                const taken = latestTwoSnapshots(rows).latest?.payoutsTaken;
                return taken === null || taken === undefined
                    ? []
                    : [[accountId, taken] as const];
            }),
    );
}

function retainedCushionLabel(
    text: OverviewText,
    enginePolicy: EnginePolicy,
    resolved: null | number,
): string {
    return resolved === null
        ? text.t('run.retainedCushion.requested', {
              amount: text.format.currency(
                  enginePolicy.retainedCushionRequest ?? 0,
              ),
          })
        : text.t('run.retainedCushion.resolved', {
              amount: text.format.currency(resolved),
          });
}

function rulebookStateOf(load: PortfolioLoad): RulebookState {
    if (load.rulebook !== null) {
        return {
            parameters: load.rulebook,
            status: OverviewSectionStatus.Ready,
        };
    }
    return {
        parameters: null,
        status: load.failures.some(
            (failure) => failure.source === PortfolioSource.Rulebook,
        )
            ? OverviewSectionStatus.Failed
            : OverviewSectionStatus.Pending,
    };
}

function sensitivityEntryOf(
    key: string,
    plan: PlanEngine,
    isOptimumComparable: boolean,
): readonly PayoutPolicySensitivityPlanEntry[] {
    if (plan.documented.kind !== EngineSlotKind.Ready) return [];
    const { figures } = plan.documented;
    return [
        {
            documented: {
                monthlyNet: figures.expectedMonthlyNet.value,
                standardError: figures.expectedMonthlyNet.standardError,
            },
            labels: {
                lifetimeCapBasis:
                    plan.documentedRequest.spec.enginePolicy
                        .lifetimePayoutCapBasis,
                payoutPolicy: PayoutRequestPolicy.FullRequestOnly,
                retainedCushion: figures.minRetainedCushion,
                startBasis: StartBasis.Fresh,
                trials: figures.trials,
            },
            optimum:
                isOptimumComparable &&
                plan.optimum.kind === EngineSlotKind.Ready
                    ? {
                          monthlyNet:
                              plan.optimum.figures.expectedMonthlyNet.value,
                          standardError:
                              plan.optimum.figures.expectedMonthlyNet
                                  .standardError,
                      }
                    : null,
            planKey: key,
        },
    ];
}

function setupAccountRows(
    accountsText: AccountsText,
    item: SetupMissingItem,
): readonly SetupAccountRow[] {
    return item.kind === SetupMissingKind.Account
        ? [
              {
                  href: accountTabRoute(
                      item.accountId,
                      item.missingFee === null
                          ? AccountTab.Balances
                          : AccountTab.Money,
                  ),
                  key: item.accountId,
                  label: item.label,
                  note:
                      item.missingFee === null
                          ? item.note
                          : feeKindLabel(accountsText, item.missingFee),
              },
          ]
        : [];
}

function setupFor(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    load: PortfolioLoad,
    userId: string,
    context: AlertContext | null,
    engine: OverviewEngine,
): OverviewSetup {
    const ready = readyRowsOf(text, load, 'setupFailed');
    if (ready.kind !== OverviewSectionStatus.Ready) return ready;
    if (context === null) return { kind: OverviewSectionStatus.Pending };
    const computed = ledgerOrDateFailure(() => {
        const ledger = PortfolioLedger.fromRows(userId, ready.ledger);
        const view = engineViewOf(
            engineText,
            engine,
            engineRequestsOfLedger(ledger, load.rulebook),
            rulebookStateOf(load),
        );
        const staleSnapshotNotes = staleSnapshotNotesOf(
            text,
            new StaleSnapshotRule().evaluate(context),
            latestSnapshotsOf(context),
        );
        const expectedValuePlanSerials = expectedValuePlanSerialsOf(
            ledger,
            view,
        );
        return setupChecklistCardOf(
            text,
            accountsText,
            setupChecklistOf({
                expectedValuePlanSerials,
                ledger,
                rulebook: ready.alerts.rulebook,
                staleSnapshotNotes,
            }),
            {
                expectedValueFailure: expectedValueFailureOf(ledger, view),
                isCounting:
                    expectedValuePlanSerials === null &&
                    hasPendingExpectedValue(ledger, view),
            },
        );
    });
    return computed.kind === OverviewSectionStatus.Ready
        ? { kind: OverviewSectionStatus.Ready, model: computed.value }
        : {
              kind: OverviewSectionStatus.Failed,
              message: text.t('gap.setupStoredDate', {
                  error: periodTerminated(computed.message),
              }),
          };
}

function setupItemRows(
    { format }: OverviewText,
    item: SetupMissingItem,
): readonly SetupItemRow[] {
    switch (item.kind) {
        case SetupMissingKind.Account:
        case SetupMissingKind.Bankroll: {
            return [];
        }
        case SetupMissingKind.Firm: {
            return [
                {
                    href: routes.propCalculator.rules,
                    key: item.firmId,
                    label: item.label,
                },
            ];
        }
        case SetupMissingKind.Plan: {
            return [
                {
                    href: EXPECTED_NET_SECTION_HREF,
                    key: item.planSerial,
                    label: format.planName(item.label),
                },
            ];
        }
    }
}

function setupRowStatusOf(
    result: SetupStepResult,
    expectedValueFailure: null | string,
): SetupRowStatus {
    return expectedValueFailure !== null &&
        result.step === SetupStep.ExpectedValueComputed &&
        result.status === SetupStepStatus.NotChecked
        ? SetupRowStatus.Failed
        : SETUP_ROW_STATUS[result.status];
}

function setupStepDetail(
    text: OverviewText,
    accountsText: AccountsText,
    result: SetupStepResult,
    failure: null | string,
): null | string {
    const { status } = result;
    switch (result.step) {
        case SetupStep.BudgetSet: {
            return status === SetupStepStatus.Missing
                ? text.t('setup.detail.budgetMissing')
                : null;
        }
        case SetupStep.CostsEntered: {
            return status === SetupStepStatus.Missing
                ? text.t('setup.detail.costsMissing')
                : null;
        }
        case SetupStep.ExpectedValueComputed: {
            if (status === SetupStepStatus.Missing) {
                return text.t('setup.detail.expectedValueMissing');
            }
            if (failure !== null) {
                return text.t('setup.detail.expectedValueFailed', {
                    error: failure,
                });
            }
            return status === SetupStepStatus.NotChecked
                ? text.t('setup.detail.expectedValuePending')
                : null;
        }
        case SetupStep.FirmRulesVerified: {
            if (status === SetupStepStatus.Done) {
                return text.t('setup.detail.firmsVerified', {
                    firms: result.firmDates
                        .map((entry) => firmDateText(text, accountsText, entry))
                        .join(', '),
                });
            }
            return status === SetupStepStatus.Missing
                ? text.t('setup.detail.firmsMissing')
                : null;
        }
        case SetupStep.StagesCaptured: {
            return status === SetupStepStatus.Missing
                ? text.t('setup.detail.stagesMissing')
                : null;
        }
    }
}

function soleEngineOfPlan(
    engine: EngineView,
    planSerial: string,
): PlanEngine | undefined {
    const matches = engine.plans
        .values()
        .filter((plan) => plan.planSerial === planSerial)
        .toArray();
    return matches.length === 1 ? matches[0] : undefined;
}

function stageCountText(
    text: OverviewText,
    row: FirmFunnel,
    stage: FunnelCohortStage,
): string {
    return text.t('shared.counting.number', {
        count: String(row[stage]),
        independent:
            row[stage] === row.independent[stage]
                ? 'same'
                : String(row.independent[stage]),
    });
}

function staleSnapshotNotesOf(
    text: OverviewText,
    alerts: readonly AccountAlert[],
    snapshots: readonly Pick<AlertSnapshotRow, 'accountId' | 'asOf'>[],
): ReadonlyMap<string, string> {
    const latestOn = new Map<string, string>();
    for (const snapshot of snapshots) {
        const known = latestOn.get(snapshot.accountId);
        if (known === undefined || snapshot.asOf > known) {
            latestOn.set(snapshot.accountId, snapshot.asOf);
        }
    }
    return new Map(
        alerts.flatMap((alert): (readonly [string, string])[] => {
            if (
                alert.kind !== AlertKind.StaleSnapshot ||
                alert.subject.kind !== AlertSubjectKind.Account
            ) {
                return [];
            }
            const asOf = latestOn.get(alert.subject.accountId);
            return [
                [
                    alert.subject.accountId,
                    asOf === undefined
                        ? text.t('setup.noBalance')
                        : text.t('setup.lastBalance', {
                              date: text.format.date(asOf),
                          }),
                ],
            ];
        }),
    );
}

function suppliedQueriesOf(
    queries: PortfolioQueries,
): readonly (readonly [PortfolioSource, PortfolioQuery<unknown>])[] {
    return Object.values(PortfolioSource).flatMap((source) => {
        const query: PortfolioQuery<unknown> | undefined = queries[source];
        return query === undefined ? [] : [[source, query] as const];
    });
}

function survivalBasisDisclosure(
    text: OverviewText,
    engine: EngineView,
): readonly string[] {
    const ready = readyDocumentedFigures(engine);
    return ready === null
        ? []
        : [
              text.t('outcomes.survivalBasis', {
                  days: String(ready.fundedHorizonDays),
              }),
          ];
}

function takenOptInsOf(optIns: PlanOptIns): readonly PlanOptIn[] {
    return Object.values(PlanOptIn).filter(
        (optIn) => optIns[planOptInField(optIn)],
    );
}

function timelineGapTexts(
    engineText: EngineText,
    figures: PortfolioProjectionFigures,
): readonly string[] {
    const gaps = new Set(figures.timelineGaps);
    return DOCUMENTED_POLICY_TIMELINE_GAPS.filter((gap) => gaps.has(gap)).map(
        (gap) => engineText.t(`advisor.policy.timelineGap.${gap}`),
    );
}

function unavailableAccountRow(
    accountId: string,
    accounts: ReadonlyMap<string, OverviewAccountRow>,
    reason: string,
    isAwaitingSnapshot: boolean,
): UnavailableAccountRow {
    return {
        account: accounts.get(accountId)?.label ?? accountId,
        isAwaitingSnapshot,
        key: accountId,
        reason,
    };
}

function unavailableFigure(text: string): ExpectedNetFigure {
    return {
        creditFree: text,
        creditInclusive: text,
        requestSize: text,
        sortValues: {
            creditFree: null,
            creditInclusive: null,
            requestSize: null,
            totalCreditFree: null,
        },
        totalCreditFree: text,
    };
}

function unmodeledFundedNote(
    text: OverviewText,
    kind: 'ledgerOnly' | 'unresolved',
    count: number,
): null | string {
    return count === 0
        ? null
        : text.t(`liveProximity.unmodeled.${kind}`, { count });
}

function valueRequestsOfLedger(
    ledger: PortfolioLedger,
    rulebook: null | RulebookParameters,
): readonly OverviewRequest[] {
    return rulebook === null
        ? []
        : overviewPlanValueRequestsFor(heldPlanInputsOf(ledger), rulebook);
}

function violationsLoad(
    queries: PortfolioQueries,
): SectionLoad<readonly OverviewViolationRow[]> {
    const violations = queries[PortfolioSource.Violations].data;
    return violations === undefined
        ? loadGap(queries, [PortfolioSource.Violations])
        : { rows: violations, status: OverviewSectionStatus.Ready };
}

function worstDayKpi(
    text: OverviewText,
    accountsText: AccountsText,
    load: PortfolioLoad,
    context: AlertContext | null,
): OverviewKpi {
    const base = {
        kind: OverviewKpiKind.WorstDay,
        label: text.t('kpis.worstDay.label'),
    } as const;
    if (context === null) {
        return load.alerts.status === OverviewSectionStatus.Failed
            ? {
                  ...base,
                  detail: sourceFailedText(text, load.alerts.failed),
                  note: null,
                  state: KpiState.Failed,
                  value: text.format.notApplicable,
              }
            : {
                  ...base,
                  detail: text.t('kpis.worstDay.pending'),
                  note: null,
                  state: KpiState.Pending,
                  value: PENDING_FIGURE,
              };
    }
    const dayLoss = dayLossShareOfContext(context);
    const unmeasured =
        dayLoss.unmeasured.length === 0
            ? null
            : text.t('kpis.worstDay.unmeasured', {
                  count: dayLoss.unmeasured.length,
              });
    const { worstDay } = dayLoss;
    if (worstDay !== null) {
        const breakdown = accountsPartText(
            accountsText,
            dayLossBreakdown(worstDay),
        );
        return {
            ...base,
            detail:
                worstDay.share === null
                    ? text.t('kpis.worstDay.noBankroll', {
                          breakdown,
                          date: text.format.date(worstDay.date),
                      })
                    : text.t('kpis.worstDay.detail', {
                          breakdown,
                          date: text.format.date(worstDay.date),
                          share: text.format.percent(worstDay.share),
                      }),
            note: combinedNote(
                ...dayLossBasisNotes(worstDay).map((note) =>
                    sentenceOf(accountsPartText(accountsText, note)),
                ),
                unmeasured,
            ),
            state: KpiState.Ready,
            value: usdCentsText(text.format, worstDay.lossCents),
        };
    }
    return dayLoss.measuredAccounts > 0
        ? {
              ...base,
              detail: text.t('kpis.worstDay.noLoss'),
              note: unmeasured,
              state: KpiState.Ready,
              value: usdCentsText(text.format, usdCents(0)),
          }
        : {
              ...base,
              detail: text.t('kpis.worstDay.noComparison'),
              note: unmeasured,
              state: KpiState.Ready,
              value: text.format.notApplicable,
          };
}

const MIN_MONTHS_FOR_DEVIATION = 2;

function droppedViolationsNoteOf(
    text: OverviewText,
    count: number,
): null | string {
    if (count === 0) return null;
    return text.t('tilt.dropped', { count });
}

function formatCohortMultiple(
    text: OverviewText,
    cohort: CohortMultiple | null,
): string {
    if (cohort === null) return text.format.notApplicable;
    return cohort.value === null
        ? text.format.notApplicable
        : text.t('statement.cohort', {
              lower: formatMultiple(text, cohort.interval.lower),
              multiple: formatMultiple(text, cohort.value),
              n: String(cohort.n),
              range: cohort.n >= DEFAULT_MIN_RATE_SAMPLES ? 'shown' : 'hidden',
              upper: formatMultiple(text, cohort.interval.upper),
          });
}

function futureDatedRowsNoteOf(
    text: OverviewText,
    count: number,
): null | string {
    if (count === 0) return null;
    return text.t('kpis.cashNote.futureDatedRows', { count });
}

function netCashBucketsOf(ledger: PortfolioLedger): readonly NetCashBucket[] {
    return ledger.accounts.flatMap((entry) =>
        monthlyCash(entry.fees, entry.payouts).map((month: MonthlyCash) => ({
            accountId: entry.row.id,
            firmKey: firmKeyOf(entry.row),
            month: month.month,
            netCashCents: month.net,
        })),
    );
}

function purchaseCohortRows(
    text: OverviewText,
    ledger: PortfolioLedger,
    today: string,
): readonly PurchaseCohortRow[] {
    return purchaseCohorts(ledger, today).map((cohort) => ({
        endedAccounts: String(cohort.endedAccounts),
        inProgressCount: String(cohort.inProgressCount),
        key: cohort.month,
        month: cohort.month,
        payouts: usdCentsText(text.format, cohort.payouts),
        realizedMultiple: formatCohortMultiple(text, cohort.realizedMultiple),
        spend: usdCentsText(text.format, cohort.spend),
        toDateMultiple: formatMultiple(text, cohort.toDateMultiple),
    }));
}

function readyTiltVarianceCard(
    text: OverviewText,
    accountsText: AccountsText,
    ledger: PortfolioLedger,
    firms: FirmNames,
    violations: readonly OverviewViolationRow[],
): TiltVarianceCardModel {
    const split = tiltVarianceSplitOf({
        firmKeyByAccount: new Map(
            ledger.accounts.map((entry) => [
                entry.row.id,
                firmKeyOf(entry.row),
            ]),
        ),
        netCashByBucket: netCashBucketsOf(ledger),
        violations,
    });
    const byFirmMonth = new Map<
        string,
        {
            firmKey: FirmKey;
            month: string;
            netCashCents: number;
            netWithoutViolationsCents: number;
            unpricedViolations: number;
            violationCostCents: number;
        }
    >();
    for (const row of split.rows) {
        const key = `${firmKeyId(row.firmKey)}|${row.month}`;
        const existing = byFirmMonth.get(key);
        byFirmMonth.set(key, {
            firmKey: row.firmKey,
            month: row.month,
            netCashCents: (existing?.netCashCents ?? 0) + row.netCashCents,
            netWithoutViolationsCents:
                (existing?.netWithoutViolationsCents ?? 0) +
                row.netWithoutViolationsCents,
            unpricedViolations:
                (existing?.unpricedViolations ?? 0) + row.unpricedViolations,
            violationCostCents:
                (existing?.violationCostCents ?? 0) + row.violationCostCents,
        });
    }
    return {
        disclosure: accountsPartText(accountsText, split.disclosure),
        droppedNote: droppedViolationsNoteOf(text, split.droppedViolations),
        rows: byFirmMonth
            .values()
            .toArray()
            .toSorted(
                (a, b) =>
                    compareText(a.month, b.month) ||
                    compareText(firmKeyId(a.firmKey), firmKeyId(b.firmKey)),
            )
            .map((row) => ({
                firm: firms.of(row.firmKey),
                hasUnpriced: row.unpricedViolations > 0,
                key: `${firmKeyId(row.firmKey)}-${row.month}`,
                month: row.month,
                netCash: usdCentsText(text.format, usdCents(row.netCashCents)),
                netWithoutViolations: usdCentsText(
                    text.format,
                    usdCents(row.netWithoutViolationsCents),
                ),
                sortValues: {
                    netCash: row.netCashCents,
                    netWithoutViolations: row.netWithoutViolationsCents,
                    violationCost: row.violationCostCents,
                },
                violationCost:
                    row.unpricedViolations === 0
                        ? usdCentsText(
                              text.format,
                              usdCents(row.violationCostCents),
                          )
                        : text.t('tilt.costWithUnpriced', {
                              cost: usdCentsText(
                                  text.format,
                                  usdCents(row.violationCostCents),
                              ),
                              unpriced: String(row.unpricedViolations),
                          }),
            })),
        unpricedNote: unpricedViolationsNoteOf(
            text,
            split.rows.reduce((sum, row) => sum + row.unpricedViolations, 0),
        ),
    };
}

function repeatabilityCard(
    text: OverviewText,
    accountsText: AccountsText,
    statement: MonthlyStatement,
    slots: RealizedNetPerSlot,
    target: null | number,
): RepeatabilityCardModel {
    const stats = repeatability(statement, slots, target);
    return {
        basisNote: text.t('repeatability.basis'),
        overall: repeatabilityStatsRow(
            text,
            accountsText,
            stats.overall,
            stats.overall?.shareAtOrAboveTarget ?? null,
        ),
        perSlot: repeatabilityStatsRow(text, accountsText, stats.perSlot, null),
    };
}

function repeatabilityStatsRow(
    text: OverviewText,
    accountsText: AccountsText,
    stats: null | RepeatabilityStats,
    shareAtOrAboveTarget: null | SampledEstimate,
): null | RepeatabilityStatsRow {
    return stats === null
        ? null
        : {
              best: wholeDollarsText(text, stats.best),
              count: String(stats.count),
              mean: wholeDollarsText(text, stats.mean),
              shareAtOrAboveTarget:
                  shareAtOrAboveTarget === null
                      ? null
                      : formatShareOfMonths(
                            text,
                            accountsText,
                            shareAtOrAboveTarget,
                        ),
              sharePositive: formatShareOfMonths(
                  text,
                  accountsText,
                  stats.sharePositive,
              ),
              standardDeviation:
                  stats.count < MIN_MONTHS_FOR_DEVIATION
                      ? text.format.notApplicable
                      : wholeDollarsText(text, stats.standardDeviation),
              worst: wholeDollarsText(text, stats.worst),
          };
}

function replacementCard(
    text: OverviewText,
    ledger: PortfolioLedger,
    names: PlanNames,
    sampleThresholds: SampleThresholds,
): ReplacementCardModel {
    const stats = replacementStats(ledger);
    return {
        rows: stats.perPlan.map((row) => {
            const rebuyLag = rebuyLagDefault(stats, row.planSerial);
            return {
                attempts: String(row.attempts),
                attemptsPerFunded:
                    row.attemptsPerFundedAccount === null
                        ? text.format.notApplicable
                        : text.format.number(row.attemptsPerFundedAccount, 2),
                attemptsSampleLevel: sampleAdequacy(
                    SampleKind.EvalAttempts,
                    row.attempts,
                    sampleThresholds,
                ),
                key: row.planSerial,
                lag: formatSessions(text, row.lagSessions),
                plan: names.of(row.planSerial),
                rebuyLag:
                    rebuyLag.basis === RebuyLagBasis.Measured
                        ? text.t('replacement.lagMeasured', {
                              days: text.format.number(rebuyLag.days, 1),
                              n: String(rebuyLag.samples),
                          })
                        : text.t('replacement.lagAssumed'),
                sortValues: {
                    attempts: row.attempts,
                    attemptsPerFunded: row.attemptsPerFundedAccount,
                    lag: row.lagSessions?.value ?? null,
                    rebuyLag: rebuyLag.days,
                    unmeasured: row.unmeasuredReplacements,
                },
                unmeasured: String(row.unmeasuredReplacements),
            };
        }),
    };
}

function retainedCushionCentsOf(queries: PortfolioQueries): null | UsdCents {
    const rulebook = queries[PortfolioSource.Rulebook].data;
    return rulebook === undefined
        ? null
        : usdCents(rulebook.payout.retainedCushionCents);
}

function sampleThresholdsOf(queries: PortfolioQueries): SampleThresholds {
    const rulebook = queries[PortfolioSource.Rulebook].data;
    return rulebook?.samples ?? DEFAULT_RULEBOOK.samples;
}

function shareRow(
    text: OverviewText,
    share: FirmShare,
    firms: FirmNames,
): FirmShareRow {
    return {
        amount: usdCentsText(text.format, share.cents),
        firm: firms.of(share.firmKey),
        key: firmKeyId(share.firmKey),
        share: text.format.percent(share.share),
        sortValues: { amount: share.cents, share: share.share },
    };
}

function shownFigureText({ t }: OverviewText, figure: string): string {
    if (figure === PENDING_FIGURE) return t('shared.pending');
    return figure === UNAVAILABLE_FIGURE ? t('shared.notAvailable') : figure;
}

function signedCash(text: OverviewText, cents: UsdCents): string {
    return signedUsdCentsText(text.format, cents);
}

function singleDayFactText(
    text: OverviewText,
    fact: SingleDayTriggerFact,
): string {
    return text.t('liveProximity.singleDay', {
        amount: usdCentsText(text.format, usdCentsFromDollars(fact.amount)),
        effect: fact.isAutomatic ? 'automatic' : 'discretionary',
        excess: fact.isExcessForfeited ? 'forfeited' : 'kept',
    });
}

function sourceFailedText(
    text: OverviewText,
    sources: readonly PortfolioSource[],
): string {
    return text.t('kpis.sourceFailed', { sources: sourceList(text, sources) });
}

function sourceList(
    text: OverviewText,
    sources: readonly PortfolioSource[],
): string {
    return text.format.conjunctionList(
        sources.map((source) => text.t(`shared.source.${source}`)),
    );
}

function statementCard(
    text: OverviewText,
    ledger: PortfolioLedger,
    statement: MonthlyStatement,
    today: string,
    monthlyPayoutTargetCents: null | number,
): StatementCardModel {
    return {
        caveat: text.t('statement.caveat'),
        chart: statement.months.map((month) => ({
            month: month.month,
            payouts: month.payouts / CENTS_PER_DOLLAR,
            spend: month.spend / CENTS_PER_DOLLAR,
        })),
        months: statement.months.map((month) => ({
            cumulativeNet: usdCentsText(text.format, month.cumulativeNet),
            isPartial: month.isPartial,
            key: month.month,
            meetsMultipleTarget: month.meetsMultipleTarget,
            meetsPayoutTarget: month.meetsPayoutTarget,
            month: month.month,
            multiple: formatMultiple(text, month.multiple),
            net: usdCentsText(text.format, month.net),
            payoutCount: statementPayoutCount(text, month),
            payoutGrowth: text.format.optionalPercent(month.payoutGrowth),
            payouts: usdCentsText(text.format, month.payouts),
            spend: usdCentsText(text.format, month.spend),
            trailingThreeMonthMultiple: formatMultiple(
                text,
                month.trailingThreeMonthMultiple,
            ),
        })),
        purchaseCohorts: purchaseCohortRows(text, ledger, today),
        targetDollars:
            monthlyPayoutTargetCents === null
                ? null
                : monthlyPayoutTargetCents / CENTS_PER_DOLLAR,
    };
}

function statementPayoutCount(
    text: OverviewText,
    month: StatementMonth,
): string {
    const paid = String(month.paidPayouts);
    return month.grossOnlyPayouts === 0
        ? paid
        : text.t('statement.grossOnly', {
              count: month.grossOnlyPayouts,
              paid,
          });
}

function statementTargetsOf(
    queries: PortfolioQueries,
): MonthlyStatementTargets {
    const rulebook = queries[PortfolioSource.Rulebook].data;
    return rulebook === undefined
        ? { monthlyPayoutTargetCents: null, targetMonthlyMultiple: null }
        : {
              monthlyPayoutTargetCents:
                  rulebook.review.monthlyPayoutTargetCents,
              targetMonthlyMultiple: rulebook.review.targetMonthlyMultiple,
          };
}

function tiltVarianceCard(
    text: OverviewText,
    accountsText: AccountsText,
    ledger: PortfolioLedger,
    firms: FirmNames,
    violations: PortfolioLoad['violations'],
): TiltVarianceCardModel {
    switch (violations.status) {
        case OverviewSectionStatus.Failed: {
            return {
                disclosure: text.t('tilt.failed', {
                    sources: sourceList(text, violations.failed),
                }),
                droppedNote: null,
                rows: [],
                unpricedNote: null,
            };
        }
        case OverviewSectionStatus.Pending: {
            return {
                disclosure: text.t('tilt.pending'),
                droppedNote: null,
                rows: [],
                unpricedNote: null,
            };
        }
        case OverviewSectionStatus.Ready: {
            return readyTiltVarianceCard(
                text,
                accountsText,
                ledger,
                firms,
                violations.rows,
            );
        }
    }
}

function timelineCard(
    text: OverviewText,
    accountsText: AccountsText,
    ledger: PortfolioLedger,
): TimelineCardModel {
    return {
        entries: timelineEntriesOf(ledger)
            .toReversed()
            .map((entry) => timelineRow(text, accountsText, entry)),
    };
}

const PURCHASE_FEES: ReadonlySet<FeeKind> = new Set([
    FeeKind.EvalPurchase,
    FeeKind.Subscription,
]);

function timelineEntriesOf(ledger: PortfolioLedger): readonly TimelineEntry[] {
    const entries = ledgerTimeline(ledger);
    const purchases = new Set(
        entries
            .filter(
                (entry) =>
                    entry.kind === TimelineEntryKind.Fee &&
                    PURCHASE_FEES.has(entry.feeKind),
            )
            .map((entry) => `${entry.accountId}|${entry.on}`),
    );
    return entries.filter(
        (entry) =>
            entry.kind !== TimelineEntryKind.Event ||
            (entry.eventKind !== AccountEventKind.Edited &&
                (entry.eventKind !== AccountEventKind.Purchased ||
                    !purchases.has(`${entry.accountId}|${entry.on}`))),
    );
}

function timelineRow(
    text: OverviewText,
    accountsText: AccountsText,
    entry: TimelineEntry,
): TimelineRow {
    const base = {
        account: entry.accountLabel,
        key: `${entry.kind}-${entry.id}`,
        on: entry.on,
    };
    switch (entry.kind) {
        case TimelineEntryKind.Event: {
            return {
                ...base,
                amount: null,
                amountCents: null,
                description: accountEventKindLabel(
                    accountsText,
                    entry.eventKind,
                ),
            };
        }
        case TimelineEntryKind.Fee: {
            return {
                ...base,
                amount: signedCash(text, usdCents(0 - entry.signedCents)),
                amountCents: 0 - entry.signedCents,
                description: feeKindLabel(accountsText, entry.feeKind),
            };
        }
        case TimelineEntryKind.Payout: {
            const label = payoutStatusLabel(accountsText, entry.status);
            const cash = paidPayoutCash({ ...entry, paidOn: entry.on });
            if (cash === null) {
                return {
                    ...base,
                    amount: null,
                    amountCents: null,
                    description: text.t('timeline.payoutNoCash', {
                        amount: usdCentsText(text.format, entry.grossCents),
                        status: label,
                    }),
                };
            }
            return {
                ...base,
                amount: signedCash(text, cash.cents),
                amountCents: cash.cents,
                description: cash.grossOnly
                    ? text.t('timeline.payoutGrossCounted', { status: label })
                    : label,
            };
        }
    }
}

function undatedPaidPayoutsCaveatOf(
    text: OverviewText,
    count: number,
): null | string {
    if (count === 0) return null;
    return text.t('shared.undatedPaidPayouts', { count });
}

function unmeasuredTriggerNote(
    text: OverviewText,
    groups: readonly PlanGroup[],
    names: PlanNames,
): null | string {
    const sentences = groups.flatMap((group) =>
        liveTriggersOf(group).flatMap((trigger) =>
            trigger instanceof CumulativeAmountTrigger &&
            trigger.source?.verification === PolicyVerification.Confirmed
                ? text.t('liveProximity.unmeasured', {
                      amount: usdCentsText(
                          text.format,
                          usdCentsFromDollars(trigger.amount),
                      ),
                      plan: names.of(group.planSerial),
                  })
                : [],
        ),
    );
    return sentences.length === 0 ? null : sentences.join(' ');
}

function unpricedViolationsNoteOf(
    text: OverviewText,
    count: number,
): null | string {
    if (count === 0) return null;
    return text.t('tilt.unpriced', { count });
}

function unresolvedNote(
    text: OverviewText,
    unresolvedAccounts: number,
): null | string {
    if (unresolvedAccounts === 0) return null;
    return text.t('shared.unresolvedAccounts', { count: unresolvedAccounts });
}

function violationsCardOf(
    text: OverviewText,
    accountsText: AccountsText,
    violations: readonly OverviewViolationRow[],
    netCashCents: null | UsdCents,
    labels: ReadonlyMap<string, string>,
): ViolationsCardModel {
    const stats: ViolationStats = violationStatsOf(violations, netCashCents);
    return {
        disclosures: stats.disclosures.map((disclosure) =>
            accountsPartText(accountsText, disclosure),
        ),
        netCost: usdCentsText(text.format, usdCents(stats.netCostCents)),
        netCostShareOfNetCash:
            stats.netCostShareOfNetCash === null
                ? null
                : text.format.percent(stats.netCostShareOfNetCash),
        rows: violations
            .toSorted((left, right) =>
                compareText(right.occurredOn, left.occurredOn),
            )
            .map((row, index) => ({
                account: labels.get(row.accountId) ?? row.accountId,
                cost:
                    row.costCents === null
                        ? text.format.notApplicable
                        : usdCentsText(text.format, row.costCents),
                costCents: row.costCents,
                href: accountTabRoute(row.accountId, AccountTab.Log),
                key: `${row.accountId}-${row.occurredOn}-${row.kind}-${String(index)}`,
                kind: ruleViolationKindLabel(accountsText, row.kind),
                occurredOn: row.occurredOn,
                source: violationSourceLabel(accountsText, row.source),
            })),
    };
}

function wholeDollarsText({ format }: OverviewText, cents: number): string {
    return format.currency(cents / CENTS_PER_DOLLAR);
}

function withLossesLeft(
    text: OverviewText,
    boards: OverviewBoards,
    exposure: OverviewExposure,
): OverviewBoards {
    if (
        boards.kind !== OverviewSectionStatus.Ready ||
        exposure.kind !== OverviewSectionStatus.Ready
    ) {
        return boards;
    }
    const byAccount = new Map(
        exposure.model.accounts.map((row) => [row.key, row.sortValues]),
    );
    return {
        ...boards,
        cushion: {
            ...boards.cushion,
            rows: boards.cushion.rows.map((row) => {
                const trades = byAccount.get(row.key)?.losingTradesLeft ?? null;
                return trades === null
                    ? row
                    : { ...row, lossesLeft: text.format.count(trades) };
            }),
        },
    };
}

function writtenPlanNames(ledger: PortfolioLedger): PlanNames {
    const names = new Map(
        ledger
            .planGroups()
            .map((group) => [
                group.planSerial,
                `${group.firm.displayName} ${group.plan.label}`,
            ]),
    );
    return { of: (planSerial) => names.get(planSerial) ?? planSerial };
}
