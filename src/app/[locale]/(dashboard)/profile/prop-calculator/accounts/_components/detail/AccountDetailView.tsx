'use client';

import { useQuery } from '@tanstack/react-query';
import { Pencil } from 'lucide-react';
import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { useIntentPrefetch } from '~/app/[locale]/(app)/_components/useIntentPrefetch';
import { PageCrumb } from '~/app/[locale]/(dashboard)/_components/PageCrumb';
import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { AccountActionsMenu } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountActionsMenu';
import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import {
    ACCOUNT_LIST_INPUT,
    accountFirmLabel,
    accountPlanLabel,
    accountStatusLabel,
    readIssuesOf,
    readOnlyAccountNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import { missingCushionReason } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountStateReasonText';
import { ACCOUNT_STATUS_TONE } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountStatusTone';
import {
    isOutdatedByPlanRules,
    nextActionOf,
    NextActionSourceKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountValueColumns';
import { adviceRunOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/AdviceOutlook';
import {
    AdviceKind,
    useAdvice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/AdviceProvider';
import { type LastFigures } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/lastFigures';
import { reconstructedMaxRiskOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/personalRuleOptions';
import { FiguresRun } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FiguresRun';
import {
    measuredRebuyLagOf,
    RebuyLagLineKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/measuredRebuyLag';
import { AccountFromStateViewKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/accountFromStateModel';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
    type OverviewAlert,
    type OverviewAlerts,
    OverviewSectionStatus,
    PortfolioSource,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import {
    ErrorNoticeTitle,
    FirmListNotice,
    QueryErrorNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { shownAccountTags } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/shownAccountTags';
import { useAccountDetailValues } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/useAccountValues';
import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { DetailList } from '~/components/DetailList';
import { InfoNote } from '~/components/InfoNote';
import { PageHeader } from '~/components/PageHeader';
import {
    type PageTab,
    PendingUrlPageTabs,
    UrlPageTabs,
} from '~/components/PageTabs';
import { PendingPage } from '~/components/PendingPage';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Dialog } from '~/components/ui/dialog';
import { WarningNote } from '~/components/WarningNote';
import { errorMessage } from '~/lib/errorMessage';
import { Link, useRouter } from '~/lib/i18n/navigation';
import { sentenceOf } from '~/lib/i18n/sentenceOf';
import { useText } from '~/lib/i18n/useText';
import {
    type AccountLifecycleState,
    AccountStage,
    accountStageLabel,
    AccountStatus,
    AccountTracking,
    AlertKind,
    AlertSeverity,
    bustDiagnosisOfAttempt,
    hasUnreadablePersonalRules,
    isActiveAccount,
    isEndedAccountRow,
    isModeledAccount,
    latestTwoSnapshots,
    LEDGER_ONLY_LIFECYCLE_FACTS,
    PlanKeyResolutionKind,
    resolvePlanKey,
    trackedAccountOf,
    type TrackedAccountRow,
} from '~/lib/prop-accounts';
import { accountsPartText, type AccountsText } from '~/lib/prop-accounts/core';
import {
    PerformanceComparabilityKind,
    PerformanceIncomparabilityReason,
} from '~/lib/prop-accounts/metrics';
import {
    AccountAction,
    AssumptionKind,
    assumptionText,
    PENDING_PAYOUT_COUNTS_NOT_CHECKED,
} from '~/lib/prop-calculator/advisor';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import {
    propRejectionOf,
    PropStoredRecordRejection,
} from '~/lib/schemas/propAccountOutputs';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { AccountAlertList } from './AccountAlertList';
import { accountAlerts } from './accountAlerts';
import { type OutlookViews } from './accountFigures';
import { accountRoomOf } from './accountRoom';
import { AccountRules } from './AccountRules';
import {
    ACCOUNT_TAB_PARAMETER,
    AccountTab,
    accountTabsOf,
} from './accountTabs';
import { BalanceDialog } from './BalanceDialog';
import { type BalanceRow } from './balanceForm';
import { balancePointsOf } from './balancePoints';
import { BalancesSection } from './BalancesSection';
import {
    DetailSection,
    isListPending,
    type ListQuery,
    ListQueryStatus,
} from './DetailParts';
import {
    FirmPayoutCountKind,
    firmPayoutCountOutcomeOf,
    ledgerQueryFailureOf,
    liveAccountOf,
    liveRulesCardOf,
    performanceCardOf,
    type PerformanceCardView,
    previousReconstructionOf,
    StateCardKind,
    stateCardOf,
    type StateCardView,
} from './detailState';
import { EventsSection } from './EventsSection';
import { FeesSection } from './FeesSection';
import {
    ChainPositionViewKind,
    FromStateDetailKind,
    RetireViewKind,
} from './fromStateDetail';
import { LiveTransitionPreviewCard } from './LiveTransitionPreviewCard';
import { AccountStrip, NowCard, PendingNow } from './NowCard';
import { PayoutsSection } from './PayoutsSection';
import { PendingAccountHeader, PendingPlanRules } from './PendingDetailParts';
import { ReplacementChain } from './ReplacementChain';
import { SimulateAccountLink } from './SimulateAccountLink';
import {
    type StoredRecordIssue,
    StoredRecordNotice,
} from './StoredRecordNotice';
import { UpgradeDialog } from './UpgradeDialog';
import {
    type ShownAccountFigures,
    useAccountFigures,
} from './useAccountFigures';
import { useRecordDialog } from './useRecordDialog';
import { KeepOrStartAgain, ValueNow } from './ValueOutlook';
import { ViolationsSection } from './ViolationsSection';

const PENDING_LIFECYCLE: AccountLifecycleState = {
    stage: AccountStage.Funded,
    status: AccountStatus.Active,
};

const PENDING_LIST = { data: undefined, error: null } as const;

const ALERTS_IN_NEXT_ACTION: Partial<
    Readonly<Record<AccountAction, readonly AlertKind[]>>
> = {
    [AccountAction.EnterSnapshot]: [
        AlertKind.PayoutEligible,
        AlertKind.StaleSnapshot,
    ],
    [AccountAction.RequestPayout]: [AlertKind.PayoutEligible],
};

type AccountEventRow = RouterOutputs['propAccounts']['event']['list'][number];

type DecisionRow =
    RouterOutputs['propAccounts']['decision']['listForAccount'][number];

type ReadyState = Extract<
    StateCardView,
    { readonly kind: StateCardKind.Ready }
>;

type StoredAccount = TrackedAccountRow<
    RouterOutputs['propAccounts']['account']['get']
>;

type ViolationRow = RouterOutputs['propAccounts']['violation']['list'][number];

const NOT_ABOUT_ROOM: ReadonlySet<AssumptionKind> = new Set([
    AssumptionKind.ContractCapInstrumentAssumed,
    AssumptionKind.CumulativeQualifyingDaysAssumed,
    AssumptionKind.SizingRule,
]);

const PENDING_OUTLOOK: OutlookViews = {
    account: { kind: AccountFromStateViewKind.Pending },
    chain: { kind: ChainPositionViewKind.Pending },
    retire: { kind: RetireViewKind.Pending },
};

export function AccountDetailView({
    id,
    outlook,
    today: todayPanels,
    userId,
}: {
    readonly id: string;
    readonly outlook?: ReactNode;
    readonly today?: ReactNode;
    readonly userId: string;
}) {
    const text = useText('propAccountDetail');
    const { t } = text;
    const overviewText = useText('propOverview');
    const accountsText = useText('propAccounts');
    const engineText = useText('propEngine');
    const api = useTRPC();
    const accountQuery = useQuery(
        api.propAccounts.account.get.queryOptions({ id }),
    );
    const accountsQuery = useQuery(
        api.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
    );
    const snapshotsQuery = useQuery(
        api.propAccounts.snapshot.listForAccount.queryOptions({
            id,
        }),
    );
    const payoutsQuery = useQuery(
        api.propAccounts.payout.list.queryOptions({
            accountId: id,
        }),
    );
    const feesQuery = useQuery(
        api.propAccounts.fee.list.queryOptions({ accountId: id }),
    );
    const eventsQuery = useQuery(
        api.propAccounts.event.listForAccount.queryOptions({ id }),
    );
    const violationsQuery = useQuery(
        api.propAccounts.violation.list.queryOptions({
            accountId: id,
        }),
    );
    const decisionsQuery = useQuery(
        api.propAccounts.decision.listForAccount.queryOptions({
            id,
        }),
    );
    const allEventsQuery = useQuery(
        api.propAccounts.event.list.queryOptions(EVENT_LIST_INPUT),
    );
    const allPayoutsQuery = useQuery(
        api.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const copyGroupsQuery = useQuery(
        api.propAccounts.copyGroup.list.queryOptions(),
    );
    const latestSnapshotsQuery = useQuery(
        api.propAccounts.snapshot.latestTwoForAll.queryOptions(),
    );
    const ledgerDecisionsQuery = useQuery(
        api.propAccounts.decision.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const ledgerFeesQuery = useQuery(
        api.propAccounts.fee.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const transfersQuery = useQuery(
        api.propAccounts.bankroll.list.queryOptions(),
    );
    const rulebookQuery = useQuery(
        api.propAccounts.rulebook.get.queryOptions(),
    );
    const externalFirmsQuery = useQuery(
        api.propAccounts.externalFirm.list.queryOptions(),
    );
    const [storedIssue, setStoredIssue] = useState<null | StoredRecordIssue>(
        null,
    );

    const reportFailure = useCallback((error: unknown) => {
        const rejection = propRejectionOf(error);
        if (
            rejection?.reason === PropStoredRecordRejection.InvalidStoredRecord
        ) {
            setStoredIssue({ message: errorMessage(error), rejection });
            return;
        }
        toast.error(errorMessage(error));
    }, []);

    const account = useMemo(
        () =>
            accountQuery.data === undefined
                ? undefined
                : trackedAccountOf(accountQuery.data),
        [accountQuery.data],
    );
    const today = useTodayIsoDate();
    const rebuyLagPlanSerial =
        account === undefined || account.tracking === AccountTracking.LedgerOnly
            ? null
            : account.planSerial;
    const rebuyLag = useMemo(
        () =>
            measuredRebuyLagOf({
                accounts: accountsQuery.data,
                events: allEventsQuery.data,
                planSerial: rebuyLagPlanSerial,
                userId,
            }),
        [accountsQuery.data, allEventsQuery.data, rebuyLagPlanSerial, userId],
    );
    const ledgerFailure = ledgerQueryFailureOf(text, [
        {
            data: accountsQuery.data,
            error: accountsQuery.error,
            subject: 'accounts list',
        },
        {
            data: allEventsQuery.data,
            error: allEventsQuery.error,
            subject: 'ledger events',
        },
        {
            data: allPayoutsQuery.data,
            error: allPayoutsQuery.error,
            subject: 'firm payouts',
        },
    ]);
    const firmPayoutCountAt = useCallback(
        (asOf: string) =>
            firmPayoutCountOutcomeOf(text, {
                accounts: accountsQuery.data,
                events: allEventsQuery.data,
                failure: ledgerFailure,
                firmId: account?.firmId ?? null,
                payouts: allPayoutsQuery.data,
                today: asOf,
                userId,
            }),
        [
            account?.firmId,
            accountsQuery.data,
            allEventsQuery.data,
            allPayoutsQuery.data,
            ledgerFailure,
            text,
            userId,
        ],
    );
    const firmPayoutCount = useMemo(
        () => firmPayoutCountAt(today),
        [firmPayoutCountAt, today],
    );
    const { detail: fromStateDetail, values: accountValues } =
        useAccountDetailValues({ accountId: id, userId });
    const alerts = useMemo<OverviewAlerts>(
        () =>
            accountAlerts(text, overviewText, accountsText, engineText, {
                accountId: id,
                queries: {
                    [PortfolioSource.Accounts]: {
                        data: accountsQuery.data,
                        error: accountsQuery.error,
                    },
                    [PortfolioSource.CopyGroups]: {
                        data: copyGroupsQuery.data,
                        error: copyGroupsQuery.error,
                    },
                    [PortfolioSource.Decisions]: {
                        data: ledgerDecisionsQuery.data,
                        error: ledgerDecisionsQuery.error,
                    },
                    [PortfolioSource.Events]: {
                        data: allEventsQuery.data,
                        error: allEventsQuery.error,
                    },
                    [PortfolioSource.Fees]: {
                        data: ledgerFeesQuery.data,
                        error: ledgerFeesQuery.error,
                    },
                    [PortfolioSource.Payouts]: {
                        data: allPayoutsQuery.data,
                        error: allPayoutsQuery.error,
                    },
                    [PortfolioSource.Rulebook]: {
                        data: rulebookQuery.data,
                        error: rulebookQuery.error,
                    },
                    [PortfolioSource.Snapshots]: {
                        data: latestSnapshotsQuery.data,
                        error: latestSnapshotsQuery.error,
                    },
                    [PortfolioSource.Transfers]: {
                        data: transfersQuery.data,
                        error: transfersQuery.error,
                    },
                },
                today,
            }),
        [
            accountsText,
            engineText,
            accountsQuery.data,
            accountsQuery.error,
            allEventsQuery.data,
            allEventsQuery.error,
            allPayoutsQuery.data,
            allPayoutsQuery.error,
            copyGroupsQuery.data,
            copyGroupsQuery.error,
            id,
            ledgerDecisionsQuery.data,
            ledgerDecisionsQuery.error,
            latestSnapshotsQuery.data,
            latestSnapshotsQuery.error,
            ledgerFeesQuery.data,
            ledgerFeesQuery.error,
            overviewText,
            rulebookQuery.data,
            rulebookQuery.error,
            text,
            today,
            transfersQuery.data,
            transfersQuery.error,
        ],
    );

    const columns = accountValues.columns.get(id);
    const figures = useAccountFigures({
        accountId: id,
        columns,
        detail: fromStateDetail,
        stage: accountQuery.data?.stage,
        userId,
    });
    const advice = useAdvice();
    const adviceRun = adviceRunOf(advice);
    const haveRulesChanged =
        advice.kind === AdviceKind.Ready &&
        isOutdatedByPlanRules(advice.input.input.advisor.staleness());
    const balanceDialog = useRecordDialog<BalanceRow>();
    const [isUpgrading, setIsUpgrading] = useState(false);

    const resolution = useMemo(
        () => (account === undefined ? null : resolvePlanKey(account)),
        [account],
    );
    const plan =
        resolution?.kind === PlanKeyResolutionKind.Resolved
            ? resolution.plan
            : null;
    const isLedgerOnly = account?.tracking === AccountTracking.LedgerOnly;
    const lifecycleFacts = isLedgerOnly ? LEDGER_ONLY_LIFECYCLE_FACTS : plan;
    const events = eventsQuery.data;
    const payouts = payoutsQuery.data;
    const snapshots = snapshotsQuery.data;
    const rulebook = rulebookQuery.data;
    const state = useMemo(() => {
        if (
            account === undefined ||
            plan === null ||
            events === undefined ||
            payouts === undefined ||
            snapshots === undefined ||
            rulebook === undefined ||
            !isModeledAccount(account) ||
            firmPayoutCount.kind !== FirmPayoutCountKind.Ready
        ) {
            return null;
        }
        const { cushionPercent } = rulebook.live;
        const { latest, previous } = latestTwoSnapshots(snapshots);
        const view = stateCardOf(
            plan,
            account,
            latest,
            events,
            payouts,
            today,
            firmPayoutCount.count,
            cushionPercent,
        );
        const previousCount =
            previous === null ? null : firmPayoutCountAt(previous.asOf);
        const previousReconstruction =
            previous === null ||
            previousCount?.kind !== FirmPayoutCountKind.Ready
                ? null
                : previousReconstructionOf(
                      plan,
                      account,
                      previous,
                      events,
                      payouts,
                      previous.asOf,
                      previousCount.count,
                      cushionPercent,
                  );
        return {
            liveRules: liveRulesCardOf(plan, liveAccountOf(view)),
            performance:
                view.kind === StateCardKind.Ready
                    ? performanceCardOf(
                          view,
                          previousReconstruction,
                          events,
                          payouts,
                      )
                    : null,
            view,
        };
    }, [
        account,
        events,
        firmPayoutCount,
        firmPayoutCountAt,
        payouts,
        plan,
        rulebook,
        snapshots,
        today,
    ]);
    const points = useMemo(
        () =>
            account === undefined
                ? []
                : balancePointsOf({
                      account,
                      cushionAt: (snapshot) =>
                          plan === null ||
                          payouts === undefined ||
                          rulebook === undefined ||
                          !isModeledAccount(account)
                              ? null
                              : (previousReconstructionOf(
                                    plan,
                                    account,
                                    snapshot,
                                    events ?? [],
                                    payouts,
                                    snapshot.asOf,
                                    PENDING_PAYOUT_COUNTS_NOT_CHECKED,
                                    rulebook.live.cushionPercent,
                                )?.account.cushion ?? null),
                      events: events ?? [],
                      facts: lifecycleFacts,
                      snapshots: snapshots ?? [],
                  }),
        [account, events, lifecycleFacts, payouts, plan, rulebook, snapshots],
    );

    if (account === undefined || resolution === null) {
        return accountQuery.error === null ? (
            <PendingAccountDetail outlook={outlook} today={todayPanels} />
        ) : (
            <QueryErrorNotice
                query={accountQuery}
                title={ErrorNoticeTitle.Account}
                titleAs="h2"
            />
        );
    }

    const issues = readIssuesOf(account, resolution);
    const isReadOnly = (plan === null && !isLedgerOnly) || issues.length > 0;
    const isActive = isActiveAccount(account);
    const externalFirms = externalFirmsQuery.data ?? [];
    const ready = state?.view.kind === StateCardKind.Ready ? state.view : null;
    const room = ready === null ? null : accountRoomOf(ready.account, ready);
    const shownAlerts =
        alerts.kind === OverviewSectionStatus.Ready ? alerts.alerts : [];
    const urgent = isActive ? urgentAlertOf(shownAlerts) : null;
    const uncheckedAlerts =
        alerts.kind === OverviewSectionStatus.Ready &&
        [
            allEventsQuery,
            ledgerDecisionsQuery,
            ledgerFeesQuery,
            transfersQuery,
        ].some(({ error }) => error !== null)
            ? alerts.accountStatesCaveat
            : null;
    const hasAdvice =
        !isEndedAccountRow(account) && !isLedgerOnly && !isReadOnly;
    const alertsInAction =
        !hasAdvice || columns === undefined
            ? []
            : haveRulesChanged
              ? [AlertKind.PlanRulesChanged]
              : (ALERTS_IN_NEXT_ACTION[columns.action.action] ?? []);
    const otherAlerts =
        hasAdvice && columns === undefined
            ? []
            : shownAlerts.filter(
                  (alert) =>
                      alert.key !== urgent?.key &&
                      !alertsInAction.includes(alert.kind),
              );
    const alertPanel = (
        <>
            {alerts.kind === OverviewSectionStatus.Failed && (
                <QueryErrorNotice message={alerts.message} />
            )}
            {(otherAlerts.length > 0 || uncheckedAlerts !== null) && (
                <DetailSection id="alerts" title={t('state.section.alerts')}>
                    {uncheckedAlerts !== null && (
                        <WarningNote>{uncheckedAlerts}</WarningNote>
                    )}
                    <AccountAlertList alerts={otherAlerts} />
                </DetailSection>
            )}
        </>
    );
    const isRunning = figures.isRunning || adviceRun !== null;
    const hasOutlook =
        hasAdvice &&
        account.stage !== AccountStage.Live &&
        account.status === AccountStatus.Active &&
        snapshots?.length !== 0;
    const simulateLink = ready !== null &&
        plan !== null &&
        !hasUnreadablePersonalRules(account) && (
            <SimulateAccountLink
                measuredRebuyLag={
                    rebuyLag?.kind === RebuyLagLineKind.Measured
                        ? rebuyLag.value
                        : null
                }
                personalMaxRiskPerTrade={reconstructedMaxRiskOf(ready.account)}
                plan={plan}
                rulebook={rulebook}
                rulebookError={
                    rulebookQuery.error === null
                        ? null
                        : errorMessage(rulebookQuery.error)
                }
                stage={ready.input.stage}
            />
        );
    const isAskingBalance =
        columns?.action.action === AccountAction.EnterSnapshot;
    const tabs = accountTabsOf({ hasAdvice, hasOutlook });
    const canRecord = !isReadOnly;
    const contents: Readonly<Record<AccountTab, ReactNode>> = {
        [AccountTab.Balances]: (
            <BalancesSection
                canRecord={canRecord}
                onAdd={balanceDialog.startAdding}
                onEdit={balanceDialog.startEditing}
                onFailure={reportFailure}
                performance={performanceTextOf(
                    text,
                    state?.performance ?? null,
                )}
                points={points}
                query={snapshotsQuery}
            />
        ),
        [AccountTab.Log]: (
            <>
                <EventsSection
                    accountId={account.id}
                    onFailure={reportFailure}
                    plan={isReadOnly ? null : lifecycleFacts}
                    query={eventsQuery}
                    state={account}
                />
                <ViolationsSection
                    accountId={account.id}
                    canRecord={canRecord}
                    onFailure={reportFailure}
                    query={violationsQuery}
                />
                <ReplacementChain
                    account={account}
                    accountsQuery={accountsQuery}
                    eventsQuery={allEventsQuery}
                    rebuyLag={rebuyLag}
                />
            </>
        ),
        [AccountTab.Money]: (
            <>
                <PayoutsSection
                    accountId={account.id}
                    canRecord={canRecord}
                    onFailure={reportFailure}
                    query={payoutsQuery}
                />
                <FeesSection
                    accountId={account.id}
                    canRecord={canRecord}
                    onFailure={reportFailure}
                    plan={plan}
                    query={feesQuery}
                />
            </>
        ),
        [AccountTab.Outlook]: (
            <>
                {isRunning && (
                    <FiguresRun
                        last={olderRunOf(figures, adviceRun?.last ?? null)}
                    />
                )}
                {figures.outlook === null ? (
                    fromStateDetail.kind ===
                        FromStateDetailKind.Unavailable && (
                        <InfoNote>{fromStateDetail.reason}</InfoNote>
                    )
                ) : (
                    <>
                        <ValueNow
                            isAskingBalance={isAskingBalance}
                            isComputing={figures.isRunning}
                            isEval={account.stage === AccountStage.Eval}
                            view={figures.outlook.account}
                        />
                        <KeepOrStartAgain
                            chain={figures.outlook.chain}
                            isComputing={figures.isRunning}
                            retire={figures.outlook.retire}
                        />
                    </>
                )}
                {outlook}
                {ready !== null && plan !== null && (
                    <>
                        <LiveTransitionPreviewCard
                            account={ready.account}
                            plan={plan}
                        />
                        {simulateLink}
                    </>
                )}
            </>
        ),
        [AccountTab.Rules]: (
            <>
                <DetailSection id="rules" title={t('state.section.planRules')}>
                    {plan === null ? (
                        <>
                            <p className="text-sm text-ink-muted">
                                {t(
                                    isLedgerOnly
                                        ? 'state.planRules.unknown'
                                        : 'state.planRules.unavailable',
                                )}
                            </p>
                            <DetailList
                                items={[
                                    {
                                        id: 'account-size',
                                        label: t('form.plan.accountSize'),
                                        value: text.format.currency(
                                            account.accountSize,
                                        ),
                                    },
                                ]}
                            />
                        </>
                    ) : (
                        <AccountRules
                            alias={account.externalAlias}
                            consistency={
                                state?.performance?.consistency ?? null
                            }
                            liveRules={state?.liveRules ?? null}
                            optIns={account.optIns}
                            plan={plan}
                            stage={account.stage}
                        />
                    )}
                </DetailSection>
                {!hasOutlook && simulateLink}
            </>
        ),
        [AccountTab.Today]: (
            <>
                {todayPanels}
                {alertPanel}
            </>
        ),
    };

    return (
        <div className="flex flex-col gap-6">
            <AccountHeader
                account={account}
                firmName={accountFirmLabel(
                    accountsText,
                    account,
                    externalFirms,
                )}
                isReadOnly={isReadOnly}
            />
            {accountQuery.error !== null && (
                <StatusRow
                    actions={<RetryFailedLoads />}
                    detail={accountQuery.error.message}
                    title={t('state.refreshFailed')}
                    tone={StatusTone.Warn}
                />
            )}
            {account.externalFirmId !== null && (
                <FirmListNotice
                    consequence={t('state.unlistedFirm')}
                    query={externalFirmsQuery}
                />
            )}
            {isReadOnly && (
                <StatusRow
                    detail={readOnlyAccountNotice(
                        text,
                        accountsText,
                        account,
                        issues,
                    )}
                    title={t('form.readOnly.title')}
                    tone={StatusTone.Warn}
                />
            )}
            {storedIssue !== null && (
                <StoredRecordNotice
                    account={account}
                    issue={storedIssue}
                    onResolved={() => {
                        setStoredIssue(null);
                    }}
                />
            )}
            {isLedgerOnly && !isEndedAccountRow(account) && (
                <StatusRow
                    actions={
                        canRecord && (
                            <Button
                                onClick={() => {
                                    setIsUpgrading(true);
                                }}
                                type="button"
                                variant="outline"
                            >
                                {t('state.upgrade.title')}
                            </Button>
                        )
                    }
                    detail={t('state.moneyOnly.detail')}
                    title={t('state.moneyOnly.title')}
                    tone={StatusTone.Neutral}
                />
            )}
            {isEndedAccountRow(account) && (
                <EndedNotice
                    account={account}
                    decisionsQuery={decisionsQuery}
                    eventsQuery={eventsQuery}
                    violationsQuery={violationsQuery}
                />
            )}
            {hasAdvice && (
                <>
                    <StateLoadErrors
                        eventsQuery={eventsQuery}
                        firmCountError={
                            firmPayoutCount.kind === FirmPayoutCountKind.Failed
                                ? firmPayoutCount.message
                                : null
                        }
                        payoutsQuery={payoutsQuery}
                        rulebookError={
                            rulebook === undefined
                                ? (rulebookQuery.error?.message ?? null)
                                : null
                        }
                        snapshotsQuery={snapshotsQuery}
                    />
                    {accountValues.notice !== null && (
                        <QueryErrorNotice
                            message={accountValues.notice}
                            title={ErrorNoticeTitle.Values}
                        />
                    )}
                    {columns === undefined || isListPending(snapshotsQuery) ? (
                        accountValues.notice === null && (
                            <PendingPage>
                                <PendingNow />
                            </PendingPage>
                        )
                    ) : (
                        <>
                            <NowCard
                                action={
                                    haveRulesChanged
                                        ? nextActionOf(text, engineText, {
                                              kind: NextActionSourceKind.NotModeled,
                                              reason: t(
                                                  'values.nextAction.planRulesChanged',
                                              ),
                                          })
                                        : columns.action
                                }
                                issues={
                                    state === null ||
                                    state.view.kind === StateCardKind.NoSnapshot
                                        ? []
                                        : state.view.issues
                                }
                                onEnterBalance={balanceDialog.startAdding}
                                room={room}
                                urgent={urgent}
                            />
                            <AccountStrip
                                columns={columns}
                                last={figures.last}
                                room={room}
                                roomGap={roomGapOf(text, accountsText, ready)}
                                roomNotes={roomNotesOf(engineText, ready)}
                            />
                        </>
                    )}
                </>
            )}
            {!hasAdvice && (
                <>
                    {ready !== null && (
                        <AccountStrip
                            columns={undefined}
                            isEnded={isEndedAccountRow(account)}
                            isSimulated={false}
                            last={null}
                            room={room}
                            roomGap={roomGapOf(text, accountsText, ready)}
                            roomNotes={roomNotesOf(engineText, ready)}
                        />
                    )}
                    {alertPanel}
                </>
            )}
            <UrlPageTabs
                defaultValue={tabs[0]}
                keepsOpenedTabs
                key={tabs.join(',')}
                searchParameter={ACCOUNT_TAB_PARAMETER}
                tabs={accountPageTabs(text, tabs, contents)}
            />
            <BalanceDialog
                accountId={account.id}
                context={{
                    account,
                    events: events ?? [],
                    payouts: payouts ?? [],
                    plan: isLedgerOnly ? null : plan,
                    previous: latestTwoSnapshots(snapshots ?? []).latest,
                }}
                editing={balanceDialog.editing}
                isOpen={balanceDialog.isOpen}
                onClose={balanceDialog.close}
                onFailure={reportFailure}
            />
            <Dialog onOpenChange={setIsUpgrading} open={isUpgrading}>
                {isUpgrading && (
                    <UpgradeDialog
                        account={account}
                        externalFirms={externalFirms}
                        onDone={() => {
                            setIsUpgrading(false);
                        }}
                    />
                )}
            </Dialog>
        </div>
    );
}

export function PendingAccountDetail({
    outlook,
    today,
}: {
    readonly outlook?: ReactNode;
    readonly today?: ReactNode;
}) {
    const text = useText('propAccountDetail');
    const { t } = text;
    const tabs = accountTabsOf({ hasAdvice: true, hasOutlook: true });
    const contents: Readonly<Record<AccountTab, ReactNode>> = {
        [AccountTab.Balances]: (
            <BalancesSection
                canRecord
                onAdd={ignore}
                onEdit={ignore}
                onFailure={ignore}
                points={[]}
                query={PENDING_LIST}
            />
        ),
        [AccountTab.Log]: (
            <>
                <EventsSection
                    accountId=""
                    onFailure={ignore}
                    plan={LEDGER_ONLY_LIFECYCLE_FACTS}
                    query={PENDING_LIST}
                    state={PENDING_LIFECYCLE}
                />
                <ViolationsSection
                    accountId=""
                    canRecord
                    onFailure={ignore}
                    query={PENDING_LIST}
                />
            </>
        ),
        [AccountTab.Money]: (
            <>
                <PayoutsSection
                    accountId=""
                    canRecord
                    onFailure={ignore}
                    query={PENDING_LIST}
                />
                <FeesSection
                    accountId=""
                    canRecord
                    onFailure={ignore}
                    plan={null}
                    query={PENDING_LIST}
                />
            </>
        ),
        [AccountTab.Outlook]: (
            <>
                <ValueNow isComputing view={PENDING_OUTLOOK.account} />
                <KeepOrStartAgain
                    chain={PENDING_OUTLOOK.chain}
                    isComputing
                    retire={PENDING_OUTLOOK.retire}
                />
                {outlook}
            </>
        ),
        [AccountTab.Rules]: (
            <DetailSection id="rules" title={t('state.section.planRules')}>
                <PendingPlanRules />
            </DetailSection>
        ),
        [AccountTab.Today]: today,
    };
    return (
        <PendingPage>
            <div className="flex flex-col gap-6">
                <PendingAccountHeader />
                <PendingNow />
                <PendingUrlPageTabs
                    defaultValue={tabs[0]}
                    searchParameter={ACCOUNT_TAB_PARAMETER}
                    tabs={accountPageTabs(text, tabs, contents)}
                />
            </div>
        </PendingPage>
    );
}

function AccountHeader({
    account,
    firmName,
    isReadOnly,
}: {
    readonly account: StoredAccount;
    readonly firmName: string;
    readonly isReadOnly: boolean;
}) {
    const text = useText('propAccountDetail');
    const { t } = text;
    const commonText = useText('common');
    const accountsText = useText('propAccounts');
    const editIntent = useIntentPrefetch();
    const router = useRouter();
    const tags = shownAccountTags(account, [
        accountStageLabel(accountsText, account.stage),
        accountStatusLabel(text, account.status),
        t('accounts.archived'),
        t('accounts.ledgerOnly'),
    ]);
    return (
        <>
            <PageCrumb name={account.label} />
            <PageHeader
                actions={
                    <>
                        {!isReadOnly && (
                            <Button asChild variant="outline">
                                <Link
                                    {...editIntent}
                                    href={routes.propCalculator.accounts.edit(
                                        account.id,
                                    )}
                                >
                                    <Pencil />
                                    {commonText.t('actions.edit')}
                                </Link>
                            </Button>
                        )}
                        <AccountActionsMenu
                            account={account}
                            onDeleted={() => {
                                router.push(
                                    routes.propCalculator.accounts.index,
                                );
                            }}
                        />
                    </>
                }
                backLink={{
                    href: routes.propCalculator.accounts.index,
                    label: t('state.allAccounts'),
                }}
                className="mb-0"
                lead={t('state.planRules.name', {
                    firm: firmName,
                    plan: accountPlanLabel(accountsText, account),
                })}
                meta={
                    <>
                        <Badge>
                            {accountStageLabel(accountsText, account.stage)}
                        </Badge>
                        <StatusBadge tone={ACCOUNT_STATUS_TONE[account.status]}>
                            {accountStatusLabel(text, account.status)}
                        </StatusBadge>
                        {account.archivedAt !== null && (
                            <StatusBadge tone={StatusBadgeTone.Quiet}>
                                {t('accounts.archived')}
                            </StatusBadge>
                        )}
                        {account.tracking === AccountTracking.LedgerOnly && (
                            <Badge>{t('accounts.ledgerOnly')}</Badge>
                        )}
                        {tags.map((tag) => (
                            <span className="text-xs text-ink-muted" key={tag}>
                                #{tag}
                            </span>
                        ))}
                    </>
                }
                title={account.label}
            />
        </>
    );
}

function accountPageTabs(
    { t }: AccountDetailText,
    tabs: readonly AccountTab[],
    contents: Readonly<Record<AccountTab, ReactNode>>,
): readonly PageTab<AccountTab>[] {
    return tabs.map((tab) => ({
        content: <div className="flex flex-col gap-6">{contents[tab]}</div>,
        label: t(`state.tab.${tab}`),
        value: tab,
    }));
}

function EndedNotice({
    account,
    decisionsQuery,
    eventsQuery,
    violationsQuery,
}: {
    readonly account: StoredAccount;
    readonly decisionsQuery: ListQuery<DecisionRow>;
    readonly eventsQuery: ListQuery<AccountEventRow>;
    readonly violationsQuery: ListQuery<ViolationRow>;
}) {
    const { t } = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    if (account.status !== AccountStatus.Busted) {
        return <InfoNote>{t('values.endedNotValued')}</InfoNote>;
    }
    if (isListPending(eventsQuery) || isListPending(violationsQuery)) {
        return null;
    }
    const diagnosis = bustDiagnosisOfAttempt(
        {
            events: eventsQuery.data ?? [],
            purchasedOn: account.purchasedOn,
        },
        decisionsQuery.data ?? [],
        violationsQuery.data ?? [],
    );
    if (diagnosis === null) {
        return <InfoNote>{t('values.endedNotValued')}</InfoNote>;
    }
    return (
        <StatusRow
            detail={
                diagnosis.evidence.length === 0
                    ? t('state.bust.empty')
                    : diagnosis.evidence.map((item, index) => (
                          <span
                              className="block"
                              key={`${item.kind}-${String(index)}`}
                          >
                              {sentenceOf(
                                  accountsPartText(accountsText, item.detail),
                              )}
                          </span>
                      ))
            }
            title={t(`state.bust.kind.${diagnosis.kind}`)}
            tone={StatusTone.Fail}
        />
    );
}

function ignore(): void {
    return;
}

function olderRunOf(
    { isRunning, last }: ShownAccountFigures,
    adviceLast: LastFigures<unknown> | null,
): LastFigures<unknown> | null {
    return isRunning ? last : adviceLast;
}

function performanceTextOf(
    { format, t }: AccountDetailText,
    view: null | PerformanceCardView,
): string | undefined {
    const performance = view?.performance;
    if (performance === undefined) return undefined;
    if (performance.kind === PerformanceComparabilityKind.NotComparable) {
        return performance.reason ===
            PerformanceIncomparabilityReason.NoPreviousSnapshot
            ? undefined
            : t(`state.performance.incomparable.${performance.reason}`);
    }
    const {
        payoutsDebitedGross,
        profitPerTradingDay,
        profitSinceSnapshot,
        tradingDaysElapsed,
    } = performance;
    return t('state.performance.since', {
        days:
            tradingDaysElapsed === null
                ? 'none'
                : format.days(tradingDaysElapsed),
        pace:
            tradingDaysElapsed === null || profitPerTradingDay === null
                ? 'none'
                : format.currency(profitPerTradingDay),
        payouts:
            payoutsDebitedGross > 0
                ? format.currency(payoutsDebitedGross)
                : 'none',
        profit: format.signedCurrency(profitSinceSnapshot),
    });
}

function roomGapOf(
    { t }: AccountDetailText,
    accountsText: AccountsText,
    ready: null | ReadyState,
): null | string {
    if (ready?.account.cushion !== null) return null;
    return ready.account.state === null
        ? t('state.roomNotKnown')
        : missingCushionReason(accountsText, ready.account.pendingPayouts);
}

function roomNotesOf(
    engineText: EngineText,
    ready: null | ReadyState,
): readonly string[] {
    return (ready?.account.assumptions ?? [])
        .filter(({ kind }) => !NOT_ABOUT_ROOM.has(kind))
        .map((assumption) => assumptionText(engineText, assumption));
}

function StateLoadErrors({
    eventsQuery,
    firmCountError,
    payoutsQuery,
    rulebookError,
    snapshotsQuery,
}: {
    readonly eventsQuery: ListQuery<unknown>;
    readonly firmCountError: null | string;
    readonly payoutsQuery: ListQuery<unknown>;
    readonly rulebookError: null | string;
    readonly snapshotsQuery: ListQuery<unknown>;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <>
            <ListQueryStatus query={eventsQuery} subject="account events" />
            <ListQueryStatus query={payoutsQuery} subject="payouts" />
            <ListQueryStatus query={snapshotsQuery} subject="balances" />
            {firmCountError !== null && (
                <QueryErrorNotice
                    canRetry
                    consequence={t('state.firmCountConsequence')}
                    message={firmCountError}
                    title={ErrorNoticeTitle.FirmPayoutCount}
                />
            )}
            {rulebookError !== null && (
                <QueryErrorNotice
                    canRetry
                    consequence={t('state.rulebookConsequence')}
                    message={rulebookError}
                    title={ErrorNoticeTitle.Rulebook}
                />
            )}
        </>
    );
}

function urgentAlertOf(alerts: readonly OverviewAlert[]): null | OverviewAlert {
    return (
        alerts.find(({ kind }) => kind === AlertKind.NearFloor) ??
        alerts.find(({ severity }) => severity === AlertSeverity.Critical) ??
        null
    );
}
