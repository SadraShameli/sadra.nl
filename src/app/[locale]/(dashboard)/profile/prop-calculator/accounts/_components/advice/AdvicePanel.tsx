'use client';

import { useQuery } from '@tanstack/react-query';
import { Calculator } from 'lucide-react';
import { type ComponentProps, type ReactNode, useMemo, useState } from 'react';

import { parsePositionSizeStop } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/positionSize/positionSizeUrlState';
import { useDebouncedValue } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useDebouncedSimulation';
import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import {
    FirmPayoutCountKind,
    type FirmPayoutCountOutcome,
    firmPayoutCountOutcomeOf,
    ledgerQueryFailureOf,
    StateCardKind,
    stateCardOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/detailState';
import {
    measuredRebuyLagOf,
    RebuyLagLineKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/measuredRebuyLag';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import {
    ErrorNoticeTitle,
    QueryErrorNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { InfoNote } from '~/components/InfoNote';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { WarningNote } from '~/components/WarningNote';
import { useSession } from '~/lib/auth/client';
import { errorMessage } from '~/lib/errorMessage';
import { type Messages } from '~/lib/i18n/messages';
import { useText } from '~/lib/i18n/useText';
import {
    type AccountStage,
    hasUnreadablePersonalRules,
    isEndedStatus,
    isModeledAccount,
    latestTwoSnapshots,
    PlanKeyResolutionKind,
    resolvePlanKey,
    trackedAccountOf,
    usdCentsFromDollars,
} from '~/lib/prop-accounts';
import { type AccountsText } from '~/lib/prop-accounts/core';
import {
    type InstrumentSymbol,
    type Plan,
    points,
    type TierProfitContext,
    type TradingPhase,
} from '~/lib/prop-calculator';
import {
    AccountAction,
    AdviceStalenessKind,
    type MeasuredRebuyLag,
    PENDING_PAYOUT_COUNTS_NOT_CHECKED,
    type ReconstructedAccount,
    ReconstructedLiveKind,
    type RiskDisplayUnit,
    type RulebookParameters,
    type SizingAdvisorCreateOptions,
} from '~/lib/prop-calculator/advisor';
import { MAX_ACCEPTED_RUNGS } from '~/lib/schemas/propAccounts';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import {
    AdviceValueRequestKind,
    adviceValueRequestOf,
    type AdviceValueRequestResult,
    valueCumulativeTriggerOf,
    valueRunBasisNoteOf,
    valueRunNoteOf,
    ValueSectionKind,
    valueSentLiveShareOf,
} from './adviceValueModel';
import {
    AdviceDisplayKind,
    type adviceViewModel,
    leftOutOptimumRow,
    type PersonalLimits,
} from './adviceViewModel';
import { AssumptionsList } from './AssumptionsList';
import { type DailyCardEntry, DailyPlanCardView } from './DailyPlanCardView';
import { DecisionLog, type DecisionSuggestion } from './DecisionLog';
import { HeadlineCard } from './HeadlineCard';
import { DEFAULT_ENTRY_INSTRUMENT } from './InstrumentStopEntry';
import {
    type DpAdviceQuery,
    DpAdviceSection,
    OptimaTable,
} from './OptimaTable';
import { PayoutAdviceCard } from './PayoutAdviceCard';
import { PayoutReadyBanner } from './PayoutReadyBanner';
import {
    PendingAdvice,
    PendingAdviceNotice,
    PendingNextTrade,
} from './PendingAdvice';
import {
    buildSizingAdvisor,
    personalAdvisorOptionsOf,
    personalLimitsOf,
    planRulesFingerprintCheckOf,
    type SizingAdvisorBuild,
    SizingAdvisorBuildKind,
} from './personalRuleOptions';
import { ProposedRiskCheck } from './ProposedRiskCheck';
import { ProvenanceLine } from './ProvenanceLine';
import { ReasonsList } from './ReasonsList';
import { PendingRiskCandidates } from './RiskCandidatesTable';
import { RiskCheckInputKind } from './riskCheckModel';
import {
    AccountAdvicePhase,
    AdviceValuesPhase,
    useAccountAdvice,
    type UseAccountAdviceInput,
} from './useAccountAdvice';
import { useAdviceViews } from './useAdviceViews';
import { useHeldAdviceState } from './useHeldAdviceState';
import { useRiskCheck } from './useRiskCheck';
import { NextTradeValue, RiskCandidates, ValuesNotice } from './ValueSections';

enum BuiltKind {
    Inactive = 'inactive',
    Loading = 'loading',
    NoSnapshot = 'no-snapshot',
    NotModeled = 'not-modeled',
    Ready = 'ready',
}

type AccountRow = ReturnType<
    typeof trackedAccountOf<RouterOutputs['propAccounts']['account']['get']>
>;

type AdviceInputSubject =
    keyof Messages['propAccountDetail']['records']['adviceFromOldData'];

type Built =
    | {
          readonly input: UseAccountAdviceInput;
          readonly kind: BuiltKind.Ready;
          readonly limits: PersonalLimits;
          readonly phase: null | TradingPhase;
          readonly plan: Plan;
          readonly riskUnit: RiskDisplayUnit;
          readonly snapshotId: null | string;
          readonly stage: AccountStage;
          readonly stepCents: number;
          readonly tierContext: null | TierProfitContext;
          readonly today: string;
      }
    | { readonly kind: BuiltKind.Inactive }
    | { readonly kind: BuiltKind.Loading }
    | { readonly kind: BuiltKind.NoSnapshot }
    | { readonly kind: BuiltKind.NotModeled; readonly reason: string };

type DecisionRows = NonNullable<
    ComponentProps<typeof DecisionLog>['decisions']
>;

type EventRow =
    RouterOutputs['propAccounts']['event']['listForAccount'][number];

interface InputQuery {
    readonly data: unknown;
    readonly error: null | { readonly message: string };
    readonly isError: boolean;
    readonly refetch: () => unknown;
}

type LedgerAccountRow =
    RouterOutputs['propAccounts']['account']['list'][number];

type LedgerEventRow = RouterOutputs['propAccounts']['event']['list'][number];

interface NamedQuery {
    readonly label: AdviceInputSubject;
    readonly query: InputQuery;
}

type PayoutRow = RouterOutputs['propAccounts']['payout']['list'][number];

type SnapshotRow =
    RouterOutputs['propAccounts']['snapshot']['listForAccount'][number];

const EMPTY_DECISIONS: DecisionRows = [];

const KINDS_WITHOUT_ADVICE: ReadonlySet<BuiltKind> = new Set([
    BuiltKind.Inactive,
    BuiltKind.NoSnapshot,
    BuiltKind.NotModeled,
]);

const POSITION_SIZING_DEBOUNCE_MS = 500;

export function AdvicePanel({ id }: { readonly id: string }) {
    const text = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const { t } = text;
    const api = useTRPC();
    const session = useSession();
    const userId = session.data?.user.id;
    const accountQuery = useQuery(
        api.propAccounts.account.get.queryOptions({ id }),
    );
    const accountsListQuery = useQuery(
        api.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
    );
    const snapshotsQuery = useQuery(
        api.propAccounts.snapshot.listForAccount.queryOptions({
            id,
        }),
    );
    const eventsQuery = useQuery(
        api.propAccounts.event.listForAccount.queryOptions({ id }),
    );
    const ledgerEventsQuery = useQuery(
        api.propAccounts.event.list.queryOptions(EVENT_LIST_INPUT),
    );
    const payoutsQuery = useQuery(
        api.propAccounts.payout.list.queryOptions({
            accountId: id,
        }),
    );
    const ledgerPayoutsQuery = useQuery(
        api.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const rulebookQuery = useQuery(
        api.propAccounts.rulebook.get.queryOptions(),
    );
    const dpAdviceQuery = useQuery(
        api.propAccounts.dpAdvice.listForAccount.queryOptions({
            id,
        }),
    );
    const decisionsQuery = useQuery(
        api.propAccounts.decision.listForAccount.queryOptions({
            id,
        }),
    );

    const account =
        accountQuery.data === undefined
            ? undefined
            : trackedAccountOf(accountQuery.data);

    const rebuyLagLine = useMemo(
        () =>
            measuredRebuyLagOf({
                accounts: accountsListQuery.data,
                events: ledgerEventsQuery.data,
                planSerial: account?.planSerial ?? null,
                userId,
            }),
        [
            account?.planSerial,
            accountsListQuery.data,
            ledgerEventsQuery.data,
            userId,
        ],
    );
    const measuredRebuyLag =
        rebuyLagLine?.kind === RebuyLagLineKind.Measured
            ? rebuyLagLine.value
            : null;
    const rebuyLagFailureAlert =
        rebuyLagLine?.kind === RebuyLagLineKind.Failed ? (
            <QueryErrorNotice
                consequence={t('advicePanel.rebuyLagConsequence')}
                message={rebuyLagLine.message}
                title={ErrorNoticeTitle.RebuyLag}
            />
        ) : null;

    const today = useTodayIsoDate();

    const [instrument, setInstrument] = useState(DEFAULT_ENTRY_INSTRUMENT);
    const [stopInput, setStopInput] = useState('');
    const stopPoints = parsePositionSizeStop(stopInput);
    const enteredSizing = useMemo(
        () => (stopPoints === null ? null : { instrument, stopPoints }),
        [instrument, stopPoints],
    );
    const positionSizing = useDebouncedValue(
        enteredSizing,
        POSITION_SIZING_DEBOUNCE_MS,
    );
    const isSettled =
        enteredSizing?.instrument === positionSizing?.instrument &&
        enteredSizing?.stopPoints === positionSizing?.stopPoints;
    const entry = useMemo<DailyCardEntry>(
        () => ({
            instrument,
            isSettled,
            onInstrumentChange: setInstrument,
            onStopInputChange: setStopInput,
            stopInput,
            stopPoints,
        }),
        [instrument, isSettled, stopInput, stopPoints],
    );

    const ledgerFailure = ledgerQueryFailureOf(text, [
        {
            data: accountsListQuery.data,
            error: accountsListQuery.error,
            subject: 'accounts list',
        },
        {
            data: ledgerEventsQuery.data,
            error: ledgerEventsQuery.error,
            subject: 'ledger events',
        },
        {
            data: ledgerPayoutsQuery.data,
            error: ledgerPayoutsQuery.error,
            subject: 'firm payouts',
        },
    ]);
    const firmPayoutCount = useMemo(
        () =>
            firmPayoutCountOutcomeOf(text, {
                accounts: accountsListQuery.data,
                events: ledgerEventsQuery.data,
                failure: ledgerFailure,
                firmId: account?.firmId ?? null,
                payouts: ledgerPayoutsQuery.data,
                today,
                userId,
            }),
        [
            account?.firmId,
            accountsListQuery.data,
            ledgerEventsQuery.data,
            ledgerFailure,
            ledgerPayoutsQuery.data,
            text,
            today,
            userId,
        ],
    );
    const firmCountFailureAlert =
        firmPayoutCount.kind === FirmPayoutCountKind.Failed ? (
            <QueryErrorNotice
                canRetry
                consequence={t('advicePanel.firmCountConsequence')}
                message={firmPayoutCount.message}
                title={ErrorNoticeTitle.FirmPayoutCount}
            />
        ) : null;

    const built = useMemo(
        () =>
            buildAdvisorInput(text, accountsText, {
                account,
                events: eventsQuery.data,
                firmPayoutCount,
                isSignedIn: userId !== undefined,
                ledgerAccounts: accountsListQuery.data,
                ledgerEvents: ledgerEventsQuery.data,
                measuredRebuyLag,
                payouts: payoutsQuery.data,
                positionSizing,
                rulebook: rulebookQuery.data,
                snapshots: snapshotsQuery.data,
                today,
            }),
        [
            account,
            accountsListQuery.data,
            accountsText,
            eventsQuery.data,
            firmPayoutCount,
            ledgerEventsQuery.data,
            measuredRebuyLag,
            payoutsQuery.data,
            positionSizing,
            rulebookQuery.data,
            snapshotsQuery.data,
            text,
            today,
            userId,
        ],
    );

    const isWithoutAdvice = KINDS_WITHOUT_ADVICE.has(built.kind);

    if (!isWithoutAdvice && session.isPending) return <PendingAdvice />;

    if (userId === undefined && !session.isPending) {
        return session.error === null ? (
            <StatusRow
                detail={t('advicePanel.signIn.detail')}
                title={t('advicePanel.signIn.title')}
                tone={StatusTone.Neutral}
            />
        ) : (
            <QueryErrorNotice
                onRetry={() => void session.refetch()}
                query={session}
                title={t('advicePanel.sessionFailed')}
            />
        );
    }

    const failedQueries = namedInputQueries({
        accountQuery,
        accountsListQuery,
        eventsQuery,
        ledgerEventsQuery,
        payoutsQuery,
        rulebookQuery,
        snapshotsQuery,
    }).filter(({ query }) => query.isError);
    const blockingQueries = failedQueries.filter(
        ({ query }) => query.data === undefined,
    );
    const refreshFailures = [
        ...failedQueries,
        { label: 'firm payouts', query: ledgerPayoutsQuery } as const,
    ].filter(({ query }) => query.isError && query.data !== undefined);
    if (blockingQueries.length > 0) {
        return (
            <div className="flex flex-col gap-2">
                {blockingQueries.map(({ label, query }) => (
                    <QueryErrorNotice
                        canRetry={false}
                        key={label}
                        query={query}
                        title={t(`records.loadFailed.${label}`)}
                    />
                ))}
                <Button
                    className="self-start"
                    onClick={() => {
                        for (const { query } of blockingQueries) {
                            void query.refetch();
                        }
                    }}
                    variant="outline"
                >
                    {t('advicePanel.retry')}
                </Button>
            </div>
        );
    }
    if (accountQuery.isPending || rulebookQuery.isPending) {
        return <PendingAdvice />;
    }

    if (built.kind === BuiltKind.Inactive) {
        return (
            <StatusRow
                detail={t('advicePanel.inactive.detail')}
                title={t('advicePanel.inactive.title')}
                tone={StatusTone.Neutral}
            />
        );
    }

    if (built.kind === BuiltKind.NoSnapshot) {
        return (
            <EmptyStatePanel
                description={t('advicePanel.noSnapshot.description')}
                icon={Calculator}
                title={t('advicePanel.noSnapshot.title')}
            />
        );
    }

    if (built.kind === BuiltKind.NotModeled) {
        return (
            <StatusRow
                detail={text.writeError(built.reason)}
                title={t('advicePanel.notModeled.title')}
                tone={StatusTone.Neutral}
            />
        );
    }

    if (built.kind === BuiltKind.Loading) {
        return <PendingAdvice />;
    }

    const refreshFailureAlert =
        refreshFailures.length === 0 ? null : (
            <div className="flex flex-col gap-2">
                {refreshFailures.map(({ label, query }) => (
                    <QueryErrorNotice
                        key={label}
                        message={t(`records.adviceFromOldData.${label}`, {
                            message:
                                query.error?.message ??
                                t('shared.requestFailed'),
                        })}
                        title={t(`records.refreshFailed.${label}`)}
                    />
                ))}
                <Button
                    className="self-start"
                    onClick={() => {
                        for (const { query } of refreshFailures) {
                            void query.refetch();
                        }
                    }}
                    variant="outline"
                >
                    {t('advicePanel.retryRefresh')}
                </Button>
            </div>
        );

    return (
        <ComputedAdvice
            accountId={id}
            built={built}
            canAcceptSize={refreshFailures.length === 0}
            decisions={decisionsQuery.data}
            decisionsError={
                decisionsQuery.isError ? decisionsQuery.error.message : null
            }
            dpAdvice={dpAdviceQuery}
            entry={entry}
            inputFailureAlerts={
                <>
                    {rebuyLagFailureAlert}
                    {firmCountFailureAlert}
                </>
            }
            refreshFailureAlert={refreshFailureAlert}
        />
    );
}

function AdviceFrame({
    children,
    contentClassName,
    info,
    title,
}: {
    readonly children: ReactNode;
    readonly contentClassName?: string;
    readonly info?: ReactNode;
    readonly title: ReactNode;
}) {
    return (
        <ToolPanel
            className="app-prop-accounts__advice"
            contentClassName={contentClassName}
            info={info}
            title={title}
        >
            {children}
        </ToolPanel>
    );
}

function advisorBuildOf(
    account: ReconstructedAccount,
    options: SizingAdvisorCreateOptions,
): SizingAdvisorBuild {
    try {
        return buildSizingAdvisor(account, options);
    } catch (error) {
        return {
            kind: SizingAdvisorBuildKind.NotModeled,
            reason: errorMessage(error),
        };
    }
}

function buildAdvisorInput(
    { t }: AccountDetailText,
    accountsText: AccountsText,
    args: {
        readonly account: AccountRow | undefined;
        readonly events: readonly EventRow[] | undefined;
        readonly firmPayoutCount: FirmPayoutCountOutcome;
        readonly isSignedIn: boolean;
        readonly ledgerAccounts: readonly LedgerAccountRow[] | undefined;
        readonly ledgerEvents: readonly LedgerEventRow[] | undefined;
        readonly measuredRebuyLag: MeasuredRebuyLag | null;
        readonly payouts: readonly PayoutRow[] | undefined;
        readonly positionSizing: null | {
            readonly instrument: InstrumentSymbol;
            readonly stopPoints: number;
        };
        readonly rulebook: RulebookParameters | undefined;
        readonly snapshots: readonly SnapshotRow[] | undefined;
        readonly today: string;
    },
): Built {
    const {
        account,
        events,
        firmPayoutCount,
        isSignedIn,
        ledgerAccounts,
        ledgerEvents,
        measuredRebuyLag,
        payouts,
        positionSizing,
        rulebook,
        snapshots,
        today,
    } = args;
    if (account === undefined || rulebook === undefined) {
        return { kind: BuiltKind.Loading };
    }
    if (isEndedStatus(account.status) || account.archivedAt !== null) {
        return { kind: BuiltKind.Inactive };
    }
    if (!isModeledAccount(account)) {
        return {
            kind: BuiltKind.NotModeled,
            reason: t('advicePanel.notModeled.ledgerOnly'),
        };
    }
    const resolution = resolvePlanKey(account);
    if (resolution.kind !== PlanKeyResolutionKind.Resolved) {
        return {
            kind: BuiltKind.NotModeled,
            reason: t('advicePanel.notModeled.unresolvedPlan'),
        };
    }
    if (hasUnreadablePersonalRules(account)) {
        return {
            kind: BuiltKind.NotModeled,
            reason: accountsText.t('storedAccount.unreadablePersonalRules'),
        };
    }
    if (snapshots?.length === 0) return { kind: BuiltKind.NoSnapshot };
    if (
        !isSignedIn ||
        events === undefined ||
        snapshots === undefined ||
        payouts === undefined ||
        ledgerAccounts === undefined ||
        ledgerEvents === undefined ||
        firmPayoutCount.kind === FirmPayoutCountKind.Pending
    ) {
        return { kind: BuiltKind.Loading };
    }
    const { plan } = resolution;
    const { latest } = latestTwoSnapshots(snapshots);
    const view = stateCardOf(
        plan,
        account,
        latest,
        events,
        payouts,
        today,
        firmPayoutCount.kind === FirmPayoutCountKind.Ready
            ? firmPayoutCount.count
            : PENDING_PAYOUT_COUNTS_NOT_CHECKED,
        rulebook.live.cushionPercent,
    );
    if (view.kind === StateCardKind.NoSnapshot) {
        return { kind: BuiltKind.NoSnapshot };
    }
    if (view.kind !== StateCardKind.Ready) {
        return { kind: BuiltKind.NotModeled, reason: view.message };
    }
    const options = personalAdvisorOptionsOf({
        account: view.account,
        measuredRebuyLag,
        paidPayoutsSinceLastLiveAccount:
            firmPayoutCount.kind === FirmPayoutCountKind.Ready
                ? firmPayoutCount.count.paidPayoutsSinceLastLiveAccount
                : null,
        personalRules: account.personalRules,
        plan,
        planRulesFingerprint: planRulesFingerprintCheckOf(account),
        positionSizing,
        rulebook,
        snapshotAsOf: view.input.asOf,
        status: account.status,
        today,
    });
    const build = advisorBuildOf(view.account, options);
    if (build.kind === SizingAdvisorBuildKind.NotModeled) {
        return { kind: BuiltKind.NotModeled, reason: build.reason };
    }
    const { advisor } = build;
    const limits: PersonalLimits = {
        ...personalLimitsOf(options),
        viewContext: { placement: positionSizing, plan },
    };
    const valueRequest: AdviceValueRequestResult = adviceValueRequestOf({
        account: view.account,
        accountPolicy: options.accountPolicy,
        advice: advisor.assemble([]),
        measuredRebuyLag,
        personalCaps: limits.caps,
        personalDll: limits.dailyLossLimit,
        personalPayoutOverride: options.personalPayoutOverride,
        personalRetainedCushion: options.personalRetainedCushion,
        plan,
        positionSizing:
            options.positionSizing == null
                ? null
                : {
                      instrument: options.positionSizing.instrument,
                      stopPoints: points(options.positionSizing.stopPoints),
                  },
        rulebook,
    });
    return {
        input: {
            advisor,
            firmId: plan.id.firm,
            optIns: account.optIns,
            planSerial: account.planSerial,
            values:
                valueRequest.kind === AdviceValueRequestKind.Ready
                    ? valueRequest.request
                    : null,
            valuesUnavailableReason:
                valueRequest.kind === AdviceValueRequestKind.Failed
                    ? valueRequest.reason
                    : null,
        },
        kind: BuiltKind.Ready,
        limits,
        phase:
            view.account.kind === ReconstructedLiveKind.Live
                ? null
                : view.account.kind,
        plan,
        riskUnit: rulebook.display.riskUnit,
        snapshotId: latest?.id ?? null,
        stage: account.stage,
        stepCents: rulebook.eval.roundingStepCents,
        tierContext:
            view.account.kind === ReconstructedLiveKind.Live
                ? null
                : plan.tierProfitContext(view.account.state),
        today,
    };
}

function candidatesLiveTransferNotesOf(
    valueView: ComponentProps<typeof RiskCandidates>['valueView'],
): readonly string[] {
    const { candidates } = valueView;
    return candidates?.kind === ValueSectionKind.Ready
        ? candidates.view.liveTransferNotes
        : [];
}

function ComputedAdvice({
    accountId,
    built,
    canAcceptSize,
    decisions,
    decisionsError,
    dpAdvice,
    entry,
    inputFailureAlerts,
    refreshFailureAlert,
}: {
    readonly accountId: string;
    readonly built: Extract<Built, { kind: BuiltKind.Ready }>;
    readonly canAcceptSize: boolean;
    readonly decisions:
        ComponentProps<typeof DecisionLog>['decisions'] | undefined;
    readonly decisionsError: null | string;
    readonly dpAdvice: DpAdviceQuery;
    readonly entry: DailyCardEntry;
    readonly inputFailureAlerts: ReactNode;
    readonly refreshFailureAlert: ReactNode;
}) {
    const text = useText('propAccountDetail');
    const { t } = text;
    const engineText = useText('propEngine');
    const computedState = useAccountAdvice(built.input);
    const { isRecomputing, state: adviceState } = useHeldAdviceState(
        computedState,
        `${accountId}:${built.input.planSerial}`,
    );
    const { advisor } = built.input;
    const riskCheck = useRiskCheck({
        advisor,
        decisions: decisions ?? EMPTY_DECISIONS,
        today: built.today,
    });
    const views = useAdviceViews({
        adviceState,
        limits: built.limits,
        phase: built.phase,
        plan: built.plan,
        riskUnit: built.riskUnit,
    });

    const isWithoutSizing =
        advisor.isSuspended() ||
        advisor.staleness().kind === AdviceStalenessKind.Stale;
    const knownStoredSolves =
        dpAdvice.data?.length === 0 ? (
            <DpAdviceSection query={dpAdvice} />
        ) : undefined;

    if (adviceState.phase === AccountAdvicePhase.Loading) {
        return isWithoutSizing ? (
            <PendingAdviceNotice />
        ) : (
            <PendingAdvice storedSolves={knownStoredSolves} />
        );
    }

    if (adviceState.phase === AccountAdvicePhase.Failed) {
        return (
            <div className="flex flex-col gap-2">
                <QueryErrorNotice
                    message={adviceState.reason}
                    title={t('advicePanel.computeFailed')}
                />
                <Button
                    className="self-start"
                    onClick={adviceState.retry}
                    variant="outline"
                >
                    {t('advicePanel.retry')}
                </Button>
            </div>
        );
    }

    if (views === null) {
        return <PendingAdvice storedSolves={knownStoredSolves} />;
    }

    const { valueView, view } = views;

    const recomputingNotice = isRecomputing ? (
        <InfoNote aria-busy="true" role="status">
            {t('advicePanel.recomputing')}
        </InfoNote>
    ) : null;
    const topAlerts = (
        <>
            {recomputingNotice}
            {refreshFailureAlert}
        </>
    );

    if (advisor.isSuspended()) {
        return (
            <AdviceFrame title={t('advicePanel.title')}>
                {topAlerts}
                {inputFailureAlerts}
                <StatusRow
                    detail={t('advicePanel.accountSuspended.detail')}
                    title={t('advicePanel.accountSuspended.title')}
                    tone={StatusTone.Warn}
                />
                <ProvenanceLine
                    firmId={built.input.firmId}
                    provenance={view.provenance}
                />
            </AdviceFrame>
        );
    }

    if (view.kind === AdviceDisplayKind.Stale) {
        return (
            <AdviceFrame
                title={
                    <span className="inline-block first-letter:uppercase">
                        {view.headline}
                    </span>
                }
            >
                {topAlerts}
                {inputFailureAlerts}
                <StatusRow
                    detail={view.reasonTexts.map((text, index) => (
                        <span className="block" key={String(index)}>
                            {text}
                        </span>
                    ))}
                    title={view.message}
                    tone={StatusTone.Warn}
                />
                <ProvenanceLine
                    firmId={built.input.firmId}
                    provenance={view.provenance}
                />
            </AdviceFrame>
        );
    }

    const suggestion =
        canAcceptSize && !isRecomputing ? suggestionFrom(view, built) : null;
    const valueOutcome =
        adviceState.values.phase === AdviceValuesPhase.Ready
            ? adviceState.values.result
            : null;
    const { values } = built.input;
    const runNote =
        values === null || values === undefined
            ? null
            : valueRunNoteOf(
                  text,
                  engineText,
                  values,
                  valueSentLiveShareOf(valueOutcome),
                  valueCumulativeTriggerOf(valueOutcome),
              );
    const candidatesRunNote =
        values === null || values === undefined
            ? null
            : candidatesLiveTransferNotesOf(valueView).length === 0
              ? runNote
              : valueRunBasisNoteOf(text, engineText, values);

    const optimaRows = [
        ...view.optima,
        ...adviceState.failedOptima.map((failure) =>
            leftOutOptimumRow(text, failure.source, failure.reason),
        ),
    ];

    return (
        <AdviceFrame
            contentClassName="gap-6"
            info={
                <AssumptionsList
                    assumptions={view.assumptions}
                    isFirmDataUnverified={view.provenance.firmDataDate === null}
                />
            }
            title={t('advicePanel.title')}
        >
            {topAlerts}
            {inputFailureAlerts}
            <HeadlineCard view={view} />
            <p className="text-sm">
                {t('advicePanel.nextAction', {
                    action: t(`shared.accountAction.${view.action}`),
                })}
            </p>
            {view.action === AccountAction.RequestPayout && (
                <PayoutReadyBanner
                    flag={
                        riskCheck.flagExcess > 0
                            ? { excess: riskCheck.flagExcess }
                            : null
                    }
                    stake={valueView.stake}
                />
            )}
            <section className="flex flex-col gap-2">
                <PanelSubheading>
                    {t('advicePanel.section.optima')}
                </PanelSubheading>
                <OptimaTable rows={optimaRows} />
            </section>
            <section className="flex flex-col gap-2">
                <PanelSubheading>{t('advicePanel.section.dp')}</PanelSubheading>
                <DpAdviceSection query={dpAdvice} />
            </section>
            <section className="flex flex-col gap-2">
                <PanelSubheading>
                    {t('advicePanel.section.reasons')}
                </PanelSubheading>
                <ReasonsList reasons={view.reasons} />
            </section>
            {view.dailyPlanCard !== null && (
                <section className="flex flex-col gap-2">
                    <PanelSubheading>
                        {t('advicePanel.section.today')}
                    </PanelSubheading>
                    <DailyPlanCardView
                        card={view.dailyPlanCard}
                        sizing={
                            built.phase === null
                                ? null
                                : {
                                      cushionLeft: view.dailyPlanCard.cushion,
                                      dailyLossRoom:
                                          view.dailyPlanCard.dailyLossRoom,
                                      entry: isRecomputing
                                          ? { ...entry, isSettled: false }
                                          : entry,
                                      phase: built.phase,
                                      plan: built.plan,
                                      tierContext: built.tierContext,
                                      unit: built.riskUnit,
                                  }
                        }
                        stopText={
                            riskCheck.stopReason === null
                                ? null
                                : engineText.t(
                                      `advisor.sizing.dayStopReason.${riskCheck.stopReason}`,
                                  )
                        }
                    />
                </section>
            )}
            <section className="flex flex-col gap-2">
                <PanelSubheading>
                    {t('advicePanel.section.nextTrade')}
                </PanelSubheading>
                <ValuesNotice
                    isLive={built.phase === null}
                    pending={<PendingNextTrade />}
                    runNote={runNote}
                    values={adviceState.values}
                >
                    <NextTradeValue valueView={valueView} />
                </ValuesNotice>
            </section>
            <section className="flex flex-col gap-2">
                <PanelSubheading>
                    {t('advicePanel.section.candidates')}
                </PanelSubheading>
                <ValuesNotice
                    isLive={built.phase === null}
                    pending={<PendingRiskCandidates />}
                    runNote={candidatesRunNote}
                    values={adviceState.values}
                >
                    <RiskCandidates valueView={valueView} />
                </ValuesNotice>
            </section>
            <section className="flex flex-col gap-2">
                <PanelSubheading>
                    {t('advicePanel.section.riskCheck')}
                </PanelSubheading>
                <ProposedRiskCheck
                    accountId={accountId}
                    check={riskCheck.proposed}
                    inputMessage={
                        riskCheck.parsedRisk.kind === RiskCheckInputKind.Invalid
                            ? riskCheck.parsedRisk.message
                            : null
                    }
                    inputs={riskCheck.inputs}
                    notRunReason={
                        riskCheck.proposed === null &&
                        riskCheck.parsedRisk.kind === RiskCheckInputKind.Valid
                            ? t('riskCheck.notRun')
                            : null
                    }
                    occurredOn={built.today}
                    onChange={riskCheck.setInputs}
                    recorded={riskCheck.recorded}
                />
            </section>
            {view.payoutAdvice !== null && (
                <section className="flex flex-col gap-2">
                    <PanelSubheading>
                        {t('advicePanel.section.payout')}
                    </PanelSubheading>
                    <PayoutAdviceCard view={view.payoutAdvice} />
                    {view.payoutAdvice.personalOverrideWarningText !== null && (
                        <WarningNote className="text-sm" role="alert">
                            {view.payoutAdvice.personalOverrideWarningText}
                        </WarningNote>
                    )}
                </section>
            )}
            <ProvenanceLine
                firmId={built.input.firmId}
                provenance={view.provenance}
            />
            <section className="flex flex-col gap-2">
                <PanelSubheading>
                    {t('advicePanel.section.decisions')}
                </PanelSubheading>
                {decisionsError !== null && (
                    <QueryErrorNotice
                        canRetry
                        message={decisionsError}
                        title={t('records.decisionLogFailed')}
                    />
                )}
                <DecisionLog
                    accountId={accountId}
                    decidedOn={built.today}
                    decisions={
                        decisionsError === null ? decisions : (decisions ?? [])
                    }
                    stepCents={built.stepCents}
                    suggestion={suggestion}
                />
            </section>
        </AdviceFrame>
    );
}

function namedInputQueries(queries: {
    readonly accountQuery: InputQuery;
    readonly accountsListQuery: InputQuery;
    readonly eventsQuery: InputQuery;
    readonly ledgerEventsQuery: InputQuery;
    readonly payoutsQuery: InputQuery;
    readonly rulebookQuery: InputQuery;
    readonly snapshotsQuery: InputQuery;
}): readonly NamedQuery[] {
    return [
        { label: 'account', query: queries.accountQuery },
        { label: 'accounts list', query: queries.accountsListQuery },
        { label: 'account events', query: queries.eventsQuery },
        { label: 'ledger events', query: queries.ledgerEventsQuery },
        { label: 'payouts', query: queries.payoutsQuery },
        { label: 'rulebook', query: queries.rulebookQuery },
        { label: 'snapshots', query: queries.snapshotsQuery },
    ];
}

function suggestionFrom(
    view: ReturnType<typeof adviceViewModel>,
    built: Extract<Built, { kind: BuiltKind.Ready }>,
): DecisionSuggestion | null {
    if (view.kind !== AdviceDisplayKind.Ready || view.documented === null) {
        return null;
    }
    const headlineRisk = view.documented.rungs[0]?.risk ?? 0;
    const acceptedRungsCents = view.documented.rungs
        .map((rung) => usdCentsFromDollars(rung.risk))
        .filter((cents) => cents > 0)
        .slice(0, MAX_ACCEPTED_RUNGS);
    return {
        acceptedRiskCents: usdCentsFromDollars(headlineRisk),
        acceptedRungsCents,
        headlineRiskCents: usdCentsFromDollars(headlineRisk),
        snapshotId: built.snapshotId,
        source: view.provenance.source,
        stage: built.stage,
    };
}
