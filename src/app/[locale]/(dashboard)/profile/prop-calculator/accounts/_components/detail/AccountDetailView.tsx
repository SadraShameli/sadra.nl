'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChartLine, Pencil, RefreshCw } from 'lucide-react';
import dynamic from 'next/dynamic';
import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { useIntentPrefetch } from '~/app/[locale]/(app)/_components/useIntentPrefetch';
import { PageCrumb } from '~/app/[locale]/(dashboard)/_components/PageCrumb';
import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import {
    ACCOUNT_LIST_INPUT,
    accountFirmLabel,
    accountPlanLabel,
    accountStatusLabel,
    readIssuesOf,
    readOnlyAccountNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import {
    AccountPlanIntent,
    type AccountPlanSelection,
    upgradePlanSelection,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountPlanOptions';
import { AccountPlanPicker } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountPlanPicker';
import { ArchiveAccountButton } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountsTable';
import { ACCOUNT_STATUS_TONE } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountStatusTone';
import { reconstructedMaxRiskOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/personalRuleOptions';
import { DeleteAccountDialog } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/DeleteAccountDialog';
import {
    measuredRebuyLagOf,
    type RebuyLagLine,
    RebuyLagLineKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/measuredRebuyLag';
import { AlertsCenter } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/AlertsCenter';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
    type OverviewAlerts,
    OverviewSectionStatus,
    PortfolioSource,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { PendingText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingText';
import {
    ErrorNoticeTitle,
    FirmListNotice,
    QueryErrorNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { periodTerminated } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { useAccountDetailValues } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/useAccountValues';
import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { InfoNote } from '~/components/InfoNote';
import { NearViewport } from '~/components/NearViewport';
import { PageHeader } from '~/components/PageHeader';
import { PanelSubheading } from '~/components/PanelSubheading';
import { PendingPage } from '~/components/PendingPage';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { deleteRowAction, rowActionsColumn } from '~/components/RowActionsMenu';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { CheckboxCard } from '~/components/ToggleCard';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import { DataTable, DataTableAlign } from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { errorMessage } from '~/lib/errorMessage';
import { type Messages } from '~/lib/i18n/messages';
import { Link, useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import {
    type AccountLifecycleState,
    AccountStage,
    accountStageLabel,
    AccountStatus,
    AccountTracking,
    bustDiagnosisOfAttempt,
    type ExternalFirmName,
    hasUnreadablePersonalRules,
    isActiveAccount,
    isEndedAccountRow,
    isModeledAccount,
    latestTwoSnapshots,
    LEDGER_ONLY_LIFECYCLE_FACTS,
    type ModeledAccountRow,
    PlanKeyResolutionKind,
    resolvePlanKey,
    type SnapshotAccountRow,
    trackedAccountOf,
    type TrackedAccountRow,
    upgradeChanges,
    upgradeChangeText,
    usdCentsText,
} from '~/lib/prop-accounts';
import { type Plan, TradingPhase } from '~/lib/prop-calculator';
import {
    type MeasuredRebuyLag,
    pendingPayoutCountsOf,
    type RulebookParameters,
} from '~/lib/prop-calculator/advisor';
import {
    PropRecord,
    type PropRejection,
    propRejectionOf,
    PropStoredRecordRejection,
} from '~/lib/schemas/propAccountOutputs';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { accountAlerts } from './accountAlerts';
import { BustDiagnosisCard } from './BustDiagnosisCard';
import { DetailHeaderFigures } from './DetailHeaderFigures';
import {
    DetailSection,
    hasListRows,
    isListPending,
    type ListQuery,
    ListQueryStatus,
    RemoveRecordDialog,
} from './DetailParts';
import {
    FirmPayoutCountKind,
    type FirmPayoutCountOutcome,
    firmPayoutCountOutcomeOf,
    ledgerQueryFailureOf,
    liveAccountOf,
    liveRulesCardOf,
    performanceCardOf,
    previousReconstructionOf,
    StateCardKind,
    stateCardOf,
} from './detailState';
import { EventsSection } from './EventsSection';
import { FeesSection } from './FeesSection';
import { type FromStateDetail } from './fromStateDetail';
import { LedgerOnlySnapshotForm } from './LedgerOnlySnapshotForm';
import { LiveRulesCard } from './LiveRulesCard';
import { LiveTransitionPreviewCard } from './LiveTransitionPreviewCard';
import { NextPayoutSection } from './NextPayoutSection';
import { PayoutsSection } from './PayoutsSection';
import {
    PendingAccountHeader,
    PendingAccountState,
    PendingHeaderFigures,
    PendingPlanRules,
} from './PendingDetailParts';
import { PerformanceCard } from './PerformanceCard';
import { PlanPayoutLink } from './PlanPayoutLink';
import { LedgerOnlyPlanSummary, PlanRulesSummary } from './PlanRulesSummary';
import { SimulateAccountLink } from './SimulateAccountLink';
import { snapshotSeries } from './snapshotSeries';
import { StateCard } from './StateCard';
import { ViolationsSection } from './ViolationsSection';

const SnapshotHistoryChart = dynamic(
    async () => {
        const chart = await import('./SnapshotHistoryChart');
        return chart.SnapshotHistoryChart;
    },
    { loading: () => <ChartSkeleton size={ChartSize.Compact} /> },
);

enum AccountDetailViewColumn {
    AsOf = 'as-of',
    Balance = 'balance',
    HighestEndOfDay = 'highest-end-of-day',
    TradingDays = 'trading-days',
}

const PENDING_LIFECYCLE: AccountLifecycleState = {
    stage: AccountStage.Funded,
    status: AccountStatus.Active,
};

const PENDING_ACCOUNT_ALERTS = 1;

const PENDING_LIST = { data: undefined, error: null } as const;

const NEWEST_SNAPSHOT_FIRST = [
    { desc: true, id: AccountDetailViewColumn.AsOf },
];

enum LagLineKind {
    Failed = 'failed',
    Measured = 'measured',
}

type AccountEventRow = RouterOutputs['propAccounts']['event']['list'][number];

type DecisionRow =
    RouterOutputs['propAccounts']['decision']['listForAccount'][number];

interface LagLine {
    readonly kind: LagLineKind;
    readonly text: string;
}

type ListedAccount = RouterOutputs['propAccounts']['account']['list'][number];

type PayoutRow = RouterOutputs['propAccounts']['payout']['list'][number];

interface ReplacementView {
    readonly lag: LagLine | null;
    readonly replacedBy: readonly ListedAccount[];
    readonly replaces: ListedAccount | null;
}

type SnapshotRow =
    RouterOutputs['propAccounts']['snapshot']['listForAccount'][number];

type StoredAccount = TrackedAccountRow<
    RouterOutputs['propAccounts']['account']['get']
>;

interface StoredRecordIssue {
    readonly message: string;
    readonly rejection: PropRejection;
}

type ViolationRow = RouterOutputs['propAccounts']['violation']['list'][number];

export function AccountDetailView({
    advice,
    id,
    userId,
}: {
    readonly advice?: ReactNode;
    readonly id: string;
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

    const account =
        accountQuery.data === undefined
            ? undefined
            : trackedAccountOf(accountQuery.data);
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

    if (account === undefined) {
        return accountQuery.error === null ? (
            <PendingAccountDetail advice={advice} />
        ) : (
            <QueryErrorNotice
                query={accountQuery}
                title={ErrorNoticeTitle.Account}
                titleAs="h2"
            />
        );
    }

    const resolution = resolvePlanKey(account);
    const issues = readIssuesOf(account, resolution);
    const plan =
        resolution.kind === PlanKeyResolutionKind.Resolved
            ? resolution.plan
            : null;
    const isLedgerOnly = account.tracking === AccountTracking.LedgerOnly;
    const isReadOnly = (plan === null && !isLedgerOnly) || issues.length > 0;
    const externalFirms = externalFirmsQuery.data ?? [];
    const firmName = accountFirmLabel(accountsText, account, externalFirms);
    const lifecycleFacts = isLedgerOnly ? LEDGER_ONLY_LIFECYCLE_FACTS : plan;

    return (
        <div className="flex flex-col gap-8">
            <AccountHeader
                account={account}
                firmName={firmName}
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
            {isActiveAccount(account) && (
                <DetailHeaderFigures
                    accountId={account.id}
                    values={accountValues}
                />
            )}
            <DetailSection id="rules" title={t('state.section.planRules')}>
                {account.tracking === AccountTracking.LedgerOnly ? (
                    <>
                        <LedgerOnlyPlanSummary
                            accountSize={account.accountSize}
                            firmName={firmName}
                            planLabel={account.planLabel}
                        />
                        {issues.length === 0 && (
                            <UpgradeToModeled
                                account={account}
                                externalFirms={externalFirms}
                            />
                        )}
                    </>
                ) : plan === null ? (
                    <p className="text-sm text-muted-foreground">
                        {t('state.planRules.unavailable')}
                    </p>
                ) : (
                    <PlanRulesSummary
                        firmName={firmName}
                        optIns={account.optIns}
                        plan={plan}
                        stage={account.stage}
                    />
                )}
            </DetailSection>
            {plan !== null && isModeledAccount(account) && (
                <DetailSection
                    id="state"
                    title={t('state.section.accountState')}
                >
                    <AccountStateSection
                        account={account}
                        eventsQuery={eventsQuery}
                        firmPayoutCount={firmPayoutCount}
                        firmPayoutCountAt={firmPayoutCountAt}
                        fromStateDetail={fromStateDetail}
                        measuredRebuyLag={
                            rebuyLag?.kind === RebuyLagLineKind.Measured
                                ? rebuyLag.value
                                : null
                        }
                        payoutsQuery={payoutsQuery}
                        plan={plan}
                        rulebook={rulebookQuery.data}
                        rulebookError={
                            rulebookQuery.error === null
                                ? null
                                : errorMessage(rulebookQuery.error)
                        }
                        snapshotsQuery={snapshotsQuery}
                        today={today}
                    />
                </DetailSection>
            )}
            {advice}
            <DetailSection id="alerts" title={t('state.section.alerts')}>
                <AccountAlerts alerts={alerts} />
            </DetailSection>
            <DetailSection id="snapshots" title={t('state.section.snapshots')}>
                <SnapshotHistory
                    eventsQuery={eventsQuery}
                    onFailure={reportFailure}
                    query={snapshotsQuery}
                />
                {isLedgerOnly && !isReadOnly && (
                    <LedgerOnlySnapshotForm
                        accountId={account.id}
                        onFailure={reportFailure}
                    />
                )}
            </DetailSection>
            <DetailSection id="payouts" title={t('state.section.payouts')}>
                <PayoutsSection
                    accountId={account.id}
                    canRecord={!isReadOnly}
                    onFailure={reportFailure}
                    query={payoutsQuery}
                />
            </DetailSection>
            <DetailSection id="fees" title={t('state.section.fees')}>
                <FeesSection
                    accountId={account.id}
                    canRecord={!isReadOnly}
                    onFailure={reportFailure}
                    plan={plan}
                    query={feesQuery}
                />
            </DetailSection>
            <DetailSection id="events" title={t('state.section.events')}>
                <EventsSection
                    accountId={account.id}
                    onFailure={reportFailure}
                    plan={isReadOnly ? null : lifecycleFacts}
                    query={eventsQuery}
                    state={account}
                    tracking={account.tracking}
                />
            </DetailSection>
            <DetailSection
                id="violations"
                title={t('state.section.violations')}
            >
                <ViolationsSection
                    accountId={account.id}
                    canRecord={!isReadOnly}
                    onFailure={reportFailure}
                    query={violationsQuery}
                />
                {account.status === AccountStatus.Busted && (
                    <BustDiagnosisSubsection
                        account={account}
                        decisionsQuery={decisionsQuery}
                        eventsQuery={eventsQuery}
                        violationsQuery={violationsQuery}
                    />
                )}
            </DetailSection>
            <DetailSection
                id="replacement"
                title={t('state.section.replacement')}
            >
                <ReplacementChain
                    account={account}
                    accountsQuery={accountsQuery}
                    eventsQuery={allEventsQuery}
                    rebuyLag={rebuyLag}
                />
            </DetailSection>
        </div>
    );
}

export function PendingAccountDetail({
    advice,
}: {
    readonly advice?: ReactNode;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <PendingPage>
            <div className="flex flex-col gap-8">
                <PendingAccountHeader />
                <PendingHeaderFigures />
                <DetailSection id="rules" title={t('state.section.planRules')}>
                    <PendingPlanRules />
                </DetailSection>
                <DetailSection
                    id="state"
                    title={t('state.section.accountState')}
                >
                    <PendingAccountState />
                </DetailSection>
                {advice}
                <DetailSection id="alerts" title={t('state.section.alerts')}>
                    <AlertsCenter
                        alerts={[]}
                        pendingAlerts={PENDING_ACCOUNT_ALERTS}
                    />
                </DetailSection>
                <DetailSection
                    id="snapshots"
                    title={t('state.section.snapshots')}
                >
                    <SnapshotHistory
                        eventsQuery={PENDING_LIST}
                        onFailure={ignoreFailure}
                        query={PENDING_LIST}
                    />
                </DetailSection>
                <DetailSection id="payouts" title={t('state.section.payouts')}>
                    <PayoutsSection
                        accountId=""
                        canRecord
                        onFailure={ignoreFailure}
                        query={PENDING_LIST}
                    />
                </DetailSection>
                <DetailSection id="fees" title={t('state.section.fees')}>
                    <FeesSection
                        accountId=""
                        canRecord
                        onFailure={ignoreFailure}
                        plan={null}
                        query={PENDING_LIST}
                    />
                </DetailSection>
                <DetailSection id="events" title={t('state.section.events')}>
                    <EventsSection
                        accountId=""
                        onFailure={ignoreFailure}
                        plan={LEDGER_ONLY_LIFECYCLE_FACTS}
                        query={PENDING_LIST}
                        state={PENDING_LIFECYCLE}
                        tracking={AccountTracking.Modeled}
                    />
                </DetailSection>
                <DetailSection
                    id="violations"
                    title={t('state.section.violations')}
                >
                    <ViolationsSection
                        accountId=""
                        canRecord
                        onFailure={ignoreFailure}
                        query={PENDING_LIST}
                    />
                </DetailSection>
                <DetailSection
                    id="replacement"
                    title={t('state.section.replacement')}
                >
                    <PendingReplacement />
                </DetailSection>
            </div>
        </PendingPage>
    );
}

function AccountAlerts({ alerts }: { readonly alerts: OverviewAlerts }) {
    switch (alerts.kind) {
        case OverviewSectionStatus.Failed: {
            return <QueryErrorNotice message={alerts.message} />;
        }
        case OverviewSectionStatus.Pending: {
            return (
                <PendingPage>
                    <AlertsCenter
                        alerts={[]}
                        pendingAlerts={PENDING_ACCOUNT_ALERTS}
                    />
                </PendingPage>
            );
        }
        case OverviewSectionStatus.Ready: {
            return (
                <>
                    {alerts.accountStatesCaveat !== null && (
                        <InfoNote>{alerts.accountStatesCaveat}</InfoNote>
                    )}
                    <AlertsCenter alerts={alerts.alerts} />
                </>
            );
        }
    }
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
    const planName = t('state.planRules.name', {
        firm: firmName,
        plan: accountPlanLabel(account),
    });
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
                        <ArchiveAccountButton account={account} />
                        <DeleteAccountDialog
                            accountId={account.id}
                            label={account.label}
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
                lead={
                    account.externalAlias === null
                        ? planName
                        : t('state.dashboardName', {
                              alias: account.externalAlias,
                              plan: planName,
                          })
                }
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
                        {account.tags.map((tag) => (
                            <Badge key={tag}>{tag}</Badge>
                        ))}
                    </>
                }
                title={account.label}
            />
        </>
    );
}

function AccountStateQueryErrors({
    eventsQuery,
    payoutsQuery,
    snapshotsQuery,
}: {
    readonly eventsQuery: ListQuery<AccountEventRow>;
    readonly payoutsQuery: ListQuery<PayoutRow>;
    readonly snapshotsQuery: ListQuery<SnapshotRow>;
}) {
    return (
        <div className="flex flex-col gap-4">
            <ListQueryStatus query={eventsQuery} subject="account events" />
            <ListQueryStatus query={payoutsQuery} subject="payouts" />
            <ListQueryStatus query={snapshotsQuery} subject="balances" />
        </div>
    );
}

function AccountStateSection({
    account,
    eventsQuery,
    firmPayoutCount,
    firmPayoutCountAt,
    fromStateDetail,
    measuredRebuyLag,
    payoutsQuery,
    plan,
    rulebook,
    rulebookError,
    snapshotsQuery,
    today,
}: {
    readonly account: ModeledAccountRow<
        Pick<
            StoredAccount,
            'archivedAt' | 'personalRules' | 'readIssues' | 'status'
        > &
            SnapshotAccountRow
    >;
    readonly eventsQuery: ListQuery<AccountEventRow>;
    readonly firmPayoutCount: FirmPayoutCountOutcome;
    readonly firmPayoutCountAt: (asOf: string) => FirmPayoutCountOutcome;
    readonly fromStateDetail: FromStateDetail;
    readonly measuredRebuyLag: MeasuredRebuyLag | null;
    readonly payoutsQuery: ListQuery<PayoutRow>;
    readonly plan: Plan;
    readonly rulebook: RulebookParameters | undefined;
    readonly rulebookError: null | string;
    readonly snapshotsQuery: ListQuery<SnapshotRow>;
    readonly today: string;
}) {
    const { t } = useText('propAccountDetail');
    const isEnded = isEndedAccountRow(account);
    const events = eventsQuery.data;
    const payouts = payoutsQuery.data;
    const snapshots = snapshotsQuery.data;
    const view = useMemo(() => {
        if (
            events === undefined ||
            payouts === undefined ||
            snapshots === undefined ||
            rulebook === undefined ||
            firmPayoutCount.kind !== FirmPayoutCountKind.Ready
        ) {
            return null;
        }
        const { latest, previous } = latestTwoSnapshots(snapshots);
        const state = stateCardOf(
            plan,
            account,
            latest,
            events,
            payouts,
            today,
            firmPayoutCount.count,
            rulebook.live.cushionPercent,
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
                      rulebook.live.cushionPercent,
                  );
        const liveRules = liveRulesCardOf(plan, liveAccountOf(state));
        const performance =
            state.kind === StateCardKind.Ready
                ? performanceCardOf(
                      {
                          account: state.account,
                          asOf: state.asOf,
                          input: state.input,
                      },
                      previousReconstruction,
                      events,
                      payouts,
                  )
                : null;
        return {
            liveRules,
            paidPayoutsSinceLastLiveAccount:
                firmPayoutCount.count.paidPayoutsSinceLastLiveAccount,
            performance,
            state,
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

    const hasQueryError =
        eventsQuery.error !== null ||
        payoutsQuery.error !== null ||
        snapshotsQuery.error !== null;
    const queryErrors = hasQueryError && (
        <AccountStateQueryErrors
            eventsQuery={eventsQuery}
            payoutsQuery={payoutsQuery}
            snapshotsQuery={snapshotsQuery}
        />
    );

    const firmCountFailure = firmPayoutCount.kind ===
        FirmPayoutCountKind.Failed && (
        <QueryErrorNotice
            canRetry
            consequence={t('state.firmCountConsequence')}
            message={firmPayoutCount.message}
            title={ErrorNoticeTitle.FirmPayoutCount}
        />
    );

    const rulebookFailure = rulebook === undefined &&
        rulebookError !== null && (
            <QueryErrorNotice
                canRetry
                consequence={t('state.rulebookConsequence')}
                message={rulebookError}
                title={ErrorNoticeTitle.Rulebook}
            />
        );

    if (view === null) {
        return hasQueryError || firmCountFailure || rulebookFailure ? (
            <>
                {queryErrors}
                {firmCountFailure}
                {rulebookFailure}
            </>
        ) : (
            <PendingPage>
                <PendingAccountState />
            </PendingPage>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            {queryErrors}
            <StateCard view={view.state} />
            {view.performance !== null && (
                <div className="flex flex-col gap-2">
                    <PanelSubheading>
                        {t('state.section.performance')}
                    </PanelSubheading>
                    <PerformanceCard view={view.performance} />
                </div>
            )}
            {account.stage === AccountStage.Live && (
                <div className="flex flex-col gap-2">
                    <PanelSubheading>
                        {t('state.section.liveRules')}
                    </PanelSubheading>
                    <LiveRulesCard view={view.liveRules} />
                </div>
            )}
            {view.state.kind === StateCardKind.Ready && (
                <>
                    {isEnded ? (
                        <EndedAccountValue />
                    ) : (
                        <>
                            <div className="flex flex-col gap-2">
                                <PanelSubheading>
                                    {t('state.section.valueAndPayout')}
                                </PanelSubheading>
                                <NextPayoutSection
                                    account={view.state.account}
                                    detail={fromStateDetail}
                                    input={view.state.input}
                                    rulebook={rulebook}
                                    rulebookError={rulebookError}
                                />
                                {view.state.account.kind ===
                                TradingPhase.Funded ? (
                                    <PlanPayoutLink
                                        account={account}
                                        paidPayoutsSinceLastLiveAccount={
                                            view.paidPayoutsSinceLastLiveAccount
                                        }
                                        pendingPayoutCounts={pendingPayoutCountsOf(
                                            view.state.account,
                                        )}
                                        plan={plan}
                                        snapshot={view.state.input}
                                    />
                                ) : null}
                            </div>
                            <div className="flex flex-col gap-2">
                                <PanelSubheading>
                                    {t('state.section.livePreview')}
                                </PanelSubheading>
                                <LiveTransitionPreviewCard
                                    account={view.state.account}
                                    plan={plan}
                                />
                            </div>
                        </>
                    )}
                    {!hasUnreadablePersonalRules(account) && (
                        <div className="flex flex-col gap-2">
                            <PanelSubheading>
                                {t('state.section.simulate')}
                            </PanelSubheading>
                            <SimulateAccountLink
                                measuredRebuyLag={measuredRebuyLag}
                                personalMaxRiskPerTrade={reconstructedMaxRiskOf(
                                    view.state.account,
                                )}
                                plan={plan}
                                rulebook={rulebook}
                                rulebookError={rulebookError}
                                stage={view.state.input.stage}
                            />
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

function BustDiagnosisSubsection({
    account,
    decisionsQuery,
    eventsQuery,
    violationsQuery,
}: {
    readonly account: Pick<StoredAccount, 'purchasedOn'>;
    readonly decisionsQuery: ListQuery<DecisionRow>;
    readonly eventsQuery: ListQuery<AccountEventRow>;
    readonly violationsQuery: ListQuery<ViolationRow>;
}) {
    const { t } = useText('propAccountDetail');
    const diagnosis = bustDiagnosisOfAttempt(
        { events: eventsQuery.data ?? [], purchasedOn: account.purchasedOn },
        decisionsQuery.data ?? [],
        violationsQuery.data ?? [],
    );
    if (diagnosis === null) return null;
    return (
        <div className="flex flex-col gap-2">
            <PanelSubheading>{t('state.bust.title')}</PanelSubheading>
            <BustDiagnosisCard diagnosis={diagnosis} />
        </div>
    );
}

function EndedAccountValue() {
    const { t } = useText('propAccountDetail');
    return (
        <div className="flex flex-col gap-2">
            <PanelSubheading>
                {t('state.section.valueAndPayout')}
            </PanelSubheading>
            <InfoNote>{t('values.endedNotValued')}</InfoNote>
        </div>
    );
}

function ignoreFailure(): void {
    return;
}

function lagLineOf(
    { format, t, writeError }: AccountDetailText,
    line: null | RebuyLagLine,
): LagLine | null {
    if (line === null) return null;
    return line.kind === RebuyLagLineKind.Failed
        ? {
              kind: LagLineKind.Failed,
              text: t('state.replacement.rebuyLagFailed', {
                  reason: periodTerminated(writeError(line.message)),
              }),
          }
        : {
              kind: LagLineKind.Measured,
              text: t('state.replacement.measuredLag', {
                  days: format.number(line.value.days, 1),
                  n: String(line.value.samples),
              }),
          };
}

function PendingReplacement() {
    return (
        <p className="text-sm">
            <SkeletonText className="w-72" />
        </p>
    );
}

function ReplacedAccount({ account }: { readonly account: ListedAccount }) {
    const { t } = useText('propAccountDetail');
    return t.rich('state.replacement.replaces', {
        account: (chunks) => (
            <Link
                className="font-medium underline underline-offset-4"
                href={routes.propCalculator.accounts.detail(account.id)}
            >
                {chunks}
            </Link>
        ),
        name: account.label,
    });
}

function ReplacementChain({
    account,
    accountsQuery,
    eventsQuery,
    rebuyLag,
}: {
    readonly account: StoredAccount;
    readonly accountsQuery: ListQuery<ListedAccount>;
    readonly eventsQuery: ListQuery<AccountEventRow>;
    readonly rebuyLag: null | RebuyLagLine;
}) {
    const text = useText('propAccountDetail');
    const { t } = text;
    const accounts = accountsQuery.data;
    const events = eventsQuery.data;
    const view = useMemo<null | ReplacementView>(
        () =>
            accounts === undefined || events === undefined
                ? null
                : {
                      lag: lagLineOf(text, rebuyLag),
                      replacedBy: accounts.filter(
                          (candidate) =>
                              candidate.replacesAccountId === account.id,
                      ),
                      replaces:
                          accounts.find(
                              (candidate) =>
                                  candidate.id === account.replacesAccountId,
                          ) ?? null,
                  },
        [account, accounts, events, rebuyLag, text],
    );
    return (
        <>
            <ListQueryStatus query={accountsQuery} subject="accounts" />
            <ListQueryStatus query={eventsQuery} subject="account events" />
            {(isListPending(accountsQuery) || isListPending(eventsQuery)) && (
                <PendingReplacement />
            )}
            {view?.replaces === null &&
                account.replacesAccountId === null &&
                view.replacedBy.length === 0 &&
                view.lag === null && (
                    <EmptyState
                        icon={RefreshCw}
                        size={EmptyStateSize.Compact}
                        title={t('state.replacement.empty')}
                    />
                )}
            {view !== null && (
                <div className="flex flex-col gap-2 text-sm">
                    {view.replaces === null ? (
                        account.replacesAccountId !== null && (
                            <p className="text-muted-foreground">
                                {t('state.replacement.missing')}
                            </p>
                        )
                    ) : (
                        <p>
                            <ReplacedAccount account={view.replaces} />
                        </p>
                    )}
                    {view.replacedBy.length > 0 && (
                        <p>
                            {t.rich('state.replacement.replacedBy', {
                                accounts: () =>
                                    view.replacedBy.map(
                                        (replacement, index) => (
                                            <span key={replacement.id}>
                                                {index > 0 && ', '}
                                                <Link
                                                    className="font-medium underline underline-offset-4"
                                                    href={routes.propCalculator.accounts.detail(
                                                        replacement.id,
                                                    )}
                                                >
                                                    {replacement.label}
                                                </Link>
                                            </span>
                                        ),
                                    ),
                            })}
                        </p>
                    )}
                    {view.lag !== null &&
                        (view.lag.kind === LagLineKind.Failed ? (
                            <QueryErrorNotice message={view.lag.text} />
                        ) : (
                            <p className="text-muted-foreground">
                                {view.lag.text}
                            </p>
                        ))}
                </div>
            )}
        </>
    );
}

function SnapshotHistory({
    eventsQuery,
    onFailure,
    query,
}: {
    readonly eventsQuery: ListQuery<AccountEventRow>;
    readonly onFailure: (error: unknown) => void;
    readonly query: ListQuery<SnapshotRow>;
}) {
    const { format, t } = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const remove = useMutation(
        api.propAccounts.snapshot.remove.mutationOptions({
            onError: onFailure,
            onSuccess: () => {
                toast.success(t('state.history.deleted'));
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );
    const rows = query.data;
    const events = eventsQuery.data;
    const series = useMemo(
        () => snapshotSeries(accountsText, rows ?? [], events ?? []),
        [accountsText, rows, events],
    );
    const [latest] = rows ?? [];
    return (
        <>
            <ListQueryStatus query={query} subject="balances" />
            {(rows !== undefined || isListPending(query)) && (
                <>
                    {rows === undefined && (
                        <p className="text-sm">
                            <PendingText characters={110} />
                        </p>
                    )}
                    {latest !== undefined && (
                        <p className="text-sm">
                            {t.rich('state.history.latest', {
                                balance: usdCentsText(
                                    format,
                                    latest.balanceCents,
                                ),
                                date: format.date(latest.asOf),
                                days:
                                    latest.tradingDays === null
                                        ? 'none'
                                        : String(latest.tradingDays),
                                highest:
                                    latest.highestEodBalanceCents === null
                                        ? 'none'
                                        : usdCentsText(
                                              format,
                                              latest.highestEodBalanceCents,
                                          ),
                                strong: (chunks) => (
                                    <span className="font-medium tabular-nums">
                                        {chunks}
                                    </span>
                                ),
                            })}
                        </p>
                    )}
                    <div className="flex flex-col gap-3">
                        {rows === undefined ? (
                            <ChartSkeleton size={ChartSize.Compact} />
                        ) : series.points.length === 0 ? (
                            <ChartEmpty
                                icon={ChartLine}
                                size={ChartSize.Compact}
                                title={t('state.history.empty')}
                            />
                        ) : (
                            <NearViewport
                                fallback={
                                    <ChartSkeleton size={ChartSize.Compact} />
                                }
                                margin={240}
                            >
                                <SnapshotHistoryChart series={series} />
                            </NearViewport>
                        )}
                        {rows === undefined && (
                            <p className="text-xs">
                                <PendingText characters={40} />
                            </p>
                        )}
                        {series.markers.length > 0 && (
                            <ul
                                aria-label={t('state.history.lifecycleEvents')}
                                className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"
                            >
                                {series.markers.map((marker) => (
                                    <li key={marker.id}>
                                        <span className="tabular-nums">
                                            {format.date(marker.on)}
                                        </span>{' '}
                                        {marker.label}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                    {hasListRows(query) && (
                        <DataTable
                            columns={[
                                {
                                    accessorFn: (row) => row.asOf,
                                    cell: ({ row: { original: row } }) => (
                                        <div className="tabular-nums">
                                            {format.date(row.asOf)}
                                        </div>
                                    ),
                                    header: t('state.history.asOf'),
                                    id: AccountDetailViewColumn.AsOf,
                                    meta: { isRowHeader: true },
                                },
                                {
                                    accessorFn: (row) => row.balanceCents,
                                    cell: ({ row: { original: row } }) => (
                                        <>
                                            {usdCentsText(
                                                format,
                                                row.balanceCents,
                                            )}
                                        </>
                                    ),
                                    header: t('state.history.balance'),
                                    id: AccountDetailViewColumn.Balance,
                                    meta: { align: DataTableAlign.End },
                                },
                                {
                                    accessorFn: (row) =>
                                        row.highestEodBalanceCents,
                                    cell: ({ row: { original: row } }) => (
                                        <>
                                            {row.highestEodBalanceCents === null
                                                ? ''
                                                : usdCentsText(
                                                      format,
                                                      row.highestEodBalanceCents,
                                                  )}
                                        </>
                                    ),
                                    header: t('state.history.highestEod'),
                                    id: AccountDetailViewColumn.HighestEndOfDay,
                                    meta: { align: DataTableAlign.End },
                                },
                                {
                                    accessorFn: (row) => row.tradingDays,
                                    cell: ({ row: { original: row } }) => (
                                        <>{row.tradingDays ?? ''}</>
                                    ),
                                    header: t('state.history.tradingDays'),
                                    id: AccountDetailViewColumn.TradingDays,
                                    meta: { align: DataTableAlign.End },
                                },
                                rowActionsColumn<SnapshotRow>({
                                    actionsOf: (row) => [
                                        deleteRowAction({
                                            description: t(
                                                'state.history.deleteDescription',
                                            ),
                                            onDelete: () => {
                                                remove.mutate({ id: row.id });
                                            },
                                            title: t(
                                                'state.history.deleteTitle',
                                            ),
                                        }),
                                    ],
                                    isPendingOf: (row) =>
                                        remove.isPending &&
                                        remove.variables.id === row.id,
                                    labelOf: (row) =>
                                        t('state.history.row', {
                                            date: format.date(row.asOf),
                                        }),
                                }),
                            ]}
                            data={[...(rows ?? [])]}
                            initialSorting={NEWEST_SNAPSHOT_FIRST}
                            isLoading={isListPending(query)}
                            rowId={(row) => row.id}
                        />
                    )}
                </>
            )}
        </>
    );
}

function StoredRecordActions({
    account,
    onResolved,
    rejection,
}: {
    readonly account: StoredAccount;
    readonly onResolved: () => void;
    readonly rejection: PropRejection;
}) {
    const api = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();
    const removed = {
        onError: (error: { readonly message: string }) => {
            toast.error(error.message);
        },
        onSuccess: () => {
            onResolved();
            return queryClient.invalidateQueries(api.propAccounts.pathFilter());
        },
    };
    const payoutRemoval = useMutation(
        api.propAccounts.payout.remove.mutationOptions(removed),
    );
    const feeRemoval = useMutation(
        api.propAccounts.fee.remove.mutationOptions(removed),
    );
    const snapshotRemoval = useMutation(
        api.propAccounts.snapshot.remove.mutationOptions(removed),
    );
    const { record, recordId } = rejection;
    if (record === null || recordId === null) return null;
    switch (record) {
        case PropRecord.Account: {
            return recordId === account.id ? (
                <div className="mt-2 flex items-center gap-1">
                    <ArchiveAccountButton account={account} />
                    <DeleteAccountDialog
                        accountId={account.id}
                        label={account.label}
                        onDeleted={() => {
                            router.push(routes.propCalculator.accounts.index);
                        }}
                    />
                </div>
            ) : null;
        }
        case PropRecord.BankrollTransfer:
        case PropRecord.CopyGroup:
        case PropRecord.Decision:
        case PropRecord.Event:
        case PropRecord.ExternalFirm:
        case PropRecord.FirmEngagement:
        case PropRecord.FirmStatement:
        case PropRecord.Round:
        case PropRecord.Rulebook:
        case PropRecord.Scenario:
        case PropRecord.Violation: {
            return null;
        }
        case PropRecord.Fee: {
            return (
                <StoredRecordRemoval
                    isPending={feeRemoval.isPending}
                    onConfirm={() => {
                        feeRemoval.mutate({ id: recordId });
                    }}
                    record={record}
                />
            );
        }
        case PropRecord.Payout: {
            return (
                <StoredRecordRemoval
                    isPending={payoutRemoval.isPending}
                    onConfirm={() => {
                        payoutRemoval.mutate({ id: recordId });
                    }}
                    record={record}
                />
            );
        }
        case PropRecord.Snapshot: {
            return (
                <StoredRecordRemoval
                    isPending={snapshotRemoval.isPending}
                    onConfirm={() => {
                        snapshotRemoval.mutate({ id: recordId });
                    }}
                    record={record}
                />
            );
        }
    }
}

function StoredRecordNotice({
    account,
    issue,
    onResolved,
}: {
    readonly account: StoredAccount;
    readonly issue: StoredRecordIssue;
    readonly onResolved: () => void;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <QueryErrorNotice
            actions={
                <StoredRecordActions
                    account={account}
                    onResolved={onResolved}
                    rejection={issue.rejection}
                />
            }
            message={issue.message}
            title={t('state.storedRecord.title')}
        />
    );
}

function StoredRecordRemoval({
    isPending,
    onConfirm,
    record,
}: {
    readonly isPending: boolean;
    readonly onConfirm: () => void;
    readonly record: `${PropRecord}` &
        keyof Messages['propAccountDetail']['state']['storedRecord'];
}) {
    const { t } = useText('propAccountDetail');
    return (
        <div className="mt-2">
            <RemoveRecordDialog
                confirmText={t('state.storedRecord.remove')}
                description={t(`state.storedRecord.${record}.description`)}
                isPending={isPending}
                onConfirm={onConfirm}
                title={t(`state.storedRecord.${record}.title`)}
                triggerLabel={t(`state.storedRecord.${record}.trigger`)}
            />
        </div>
    );
}

function UpgradeToModeled({
    account,
    externalFirms,
}: {
    readonly account: StoredAccount;
    readonly externalFirms: readonly ExternalFirmName[];
}) {
    const { t } = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const upgrade = useMutation(
        api.propAccounts.account.upgradeToModeled.mutationOptions(),
    );
    const [selection, setSelection] = useState<AccountPlanSelection>(() =>
        upgradePlanSelection(
            account.firmId,
            account.accountSize,
            AccountPlanIntent.ExistingAccount,
        ),
    );
    const [isConfirmed, setConfirmed] = useState(false);
    const changes = upgradeChanges(account, selection).map((change) =>
        t('state.upgrade.change', {
            change: upgradeChangeText(accountsText, change, externalFirms),
        }),
    );
    const requiresConfirmation = changes.length > 0;
    const changesId = 'account-upgrade-changes';
    const submit = async () => {
        try {
            await upgrade.mutateAsync({
                ...selection,
                confirmSizeOrFirmChange: requiresConfirmation,
                id: account.id,
            });
            toast.success(t('state.upgrade.done', { account: account.label }));
            await queryClient.invalidateQueries(api.propAccounts.pathFilter());
        } catch (error) {
            toast.error(errorMessage(error));
        }
    };
    return (
        <form
            className="flex flex-col gap-4"
            noValidate
            onSubmit={(event) => {
                event.preventDefault();
                void submit();
            }}
        >
            <PanelSubheading>{t('state.upgrade.title')}</PanelSubheading>
            <p className="text-sm text-muted-foreground">
                {t('state.upgrade.intro')}
            </p>
            <AccountPlanPicker
                errors={[]}
                intent={AccountPlanIntent.ExistingAccount}
                onChange={(next) => {
                    setSelection(next);
                    setConfirmed(false);
                }}
                value={selection}
            />
            <div
                className="flex flex-col gap-2 text-sm"
                id={changesId}
                role="status"
            >
                {changes.map((change, index) => (
                    <p key={String(index)}>{change}</p>
                ))}
            </div>
            {requiresConfirmation && (
                <CheckboxCard
                    aria-describedby={changesId}
                    checked={isConfirmed}
                    id="account-upgrade-confirm"
                    label={t('state.upgrade.confirm')}
                    onCheckedChange={setConfirmed}
                />
            )}
            <Button
                aria-describedby={requiresConfirmation ? changesId : undefined}
                className="self-start"
                disabled={
                    upgrade.isPending || (requiresConfirmation && !isConfirmed)
                }
                id="account-upgrade"
                type="submit"
                variant="outline"
            >
                {t('state.upgrade.submit')}
            </Button>
        </form>
    );
}
