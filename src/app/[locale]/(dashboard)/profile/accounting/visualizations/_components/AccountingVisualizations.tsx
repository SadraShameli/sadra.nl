'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { z } from 'zod';

import { NoConnectionPanel } from '~/app/[locale]/(dashboard)/profile/accounting/_components/NoConnectionPanel';
import { useActiveCredentials } from '~/app/[locale]/(dashboard)/profile/accounting/_components/useActiveCredentials';
import { LoadErrorNotice, LoadNotice } from '~/components/LoadedContent';
import { PendingPage, useIsPagePending } from '~/components/PendingPage';
import {
    type StaleCheckQuery,
    StaleDataNotice,
} from '~/components/StaleDataNotice';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { EmptyState } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { CredentialRole } from '~/lib/accounting/credentials/index';
import { MutationHistoryCoverage } from '~/lib/accounting/providers/provider';
import {
    accountingChartPeriods,
    type AccountingDateRange,
    type AccountingGrouping,
    accountingGroupingOptions,
    analyzeLedgerMovements,
    analyzeMutationActivity,
    defaultAccountingGrouping,
    labelLedgerMovements,
    type LedgerMovementReport,
    type MutationHistory,
    type ReturnScope,
    suggestReturnScope,
} from '~/lib/accounting/visualization';
import { useText } from '~/lib/i18n/useText';
import { abortableQueryTransport, useTRPC } from '~/trpc/react';

import {
    AccountingChartTypeSelect,
    AccountingChartView,
    AccountingChartViewContext,
} from './AccountingChartTypeSelect';
import { AccountingDateControls } from './AccountingDateControls';
import {
    AccountingBookedFlowCharts,
    AccountingLedgerCharts,
    AccountingReturnCharts,
    AccountingReturnControls,
    type LedgerView,
} from './LedgerCharts';
import { AccountingBookingCharts, AccountingOverview } from './MutationCharts';

enum VisualizationTab {
    Bookings = 'Bookings',
    Ledgers = 'Ledgers',
    Overview = 'Overview',
    Returns = 'Returns',
}

interface LedgerReportQuery {
    readonly data: LedgerMovementReport | undefined;
    readonly error: null | { readonly message: string };
    readonly isError: boolean;
    readonly isPending: boolean;
    refetch(): Promise<unknown>;
}

interface Selection {
    readonly grouping: AccountingGrouping;
    readonly range?: AccountingDateRange;
}

const NO_RETURN_SCOPE: ReturnScope = { income: [], spending: [] };
const PLACEHOLDER_SCOPE: ReturnScope = {
    income: ['income'],
    spending: ['spending'],
};
const PLACEHOLDER_VIEW = analyzeLedgerMovements([], PLACEHOLDER_SCOPE);
const PLACEHOLDER_BOUNDS: AccountingDateRange = {
    from: '2026-01-01',
    to: '2026-12-31',
};
const PLACEHOLDER_HISTORY: MutationHistory = {
    activity: [],
    canReadLedgerMovements: true,
    coverage: MutationHistoryCoverage.AllMutations,
    ledgerNames: [],
};
const PLACEHOLDER_QUERY: StaleCheckQuery = { data: undefined, error: null };
const ANALYTICS_QUERY_OPTIONS = {
    refetchOnWindowFocus: false,
    retry: false,
    staleTime: 300_000,
};
const visualizationTabSchema = z.enum(VisualizationTab);
const TABS = [
    VisualizationTab.Overview,
    VisualizationTab.Returns,
    VisualizationTab.Ledgers,
    VisualizationTab.Bookings,
];
const PANEL_CLASS =
    'mt-0 min-h-svh [overflow-anchor:none] motion-reduce:data-[state=active]:animate-none';

export function AccountingVisualizations() {
    const loads = useTranslations('accounting.labels.loads');
    const { accounting, connections, isError, isLoading } =
        useActiveCredentials();
    if (isLoading) return <LoadingVisualizations />;
    if (isError)
        return <LoadNotice noun={loads('connections')} query={connections} />;
    if (accounting === undefined)
        return <NoConnectionPanel role={CredentialRole.Accounting} />;

    return (
        <ConnectedVisualizations
            credentialId={accounting.id}
            key={accounting.id}
        />
    );
}

export function PendingVisualizations() {
    return (
        <VisualizationDashboard
            bounds={PLACEHOLDER_BOUNDS}
            credentialId=""
            history={PLACEHOLDER_HISTORY}
            historyQuery={PLACEHOLDER_QUERY}
            isRefreshing={false}
            refresh={ignoreRefresh}
        />
    );
}

function ConnectedVisualizations({
    credentialId,
}: {
    readonly credentialId: string;
}) {
    const t = useTranslations('accounting.visualizations.dashboard');
    const loads = useTranslations('accounting.labels.loads');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const historyQuery = useQuery(
        api.accounting.visualizations.history.queryOptions(
            { credentialId },
            ANALYTICS_QUERY_OPTIONS,
        ),
    );
    if (historyQuery.isPending) return <LoadingVisualizations />;
    const refresh = () => {
        void historyQuery.refetch();
        void queryClient.invalidateQueries(
            api.accounting.visualizations.ledgerMovements.pathFilter(),
        );
    };
    if (historyQuery.data === undefined)
        return (
            <LoadErrorNotice
                noun={loads('mutationHistory')}
                onRetry={refresh}
            />
        );

    const history = historyQuery.data;
    const first = history.activity[0]?.date;
    const last = history.activity.at(-1)?.date;
    if (first === undefined || last === undefined) {
        return (
            <ToolPanel title={t('historyTitle')}>
                <EmptyState
                    action={
                        <Button
                            onClick={refresh}
                            type="button"
                            variant="outline"
                        >
                            {t('refresh')}
                        </Button>
                    }
                    description={t('emptyDescription')}
                    title={t('emptyTitle')}
                />
            </ToolPanel>
        );
    }
    return (
        <VisualizationDashboard
            bounds={{ from: first, to: last }}
            credentialId={credentialId}
            history={history}
            historyQuery={historyQuery}
            isRefreshing={historyQuery.isFetching}
            refresh={refresh}
        />
    );
}

function ignoreRefresh(): void {
    return;
}

function LedgerVisualizations({
    history,
    lifetime,
    movements,
    returns,
    scope,
    view,
}: {
    readonly history: MutationHistory;
    readonly lifetime: LedgerReportQuery;
    readonly movements: LedgerReportQuery;
    readonly returns: boolean;
    readonly scope: ReturnScope;
    readonly view: LedgerView | null;
}) {
    const loads = useTranslations('accounting.labels.loads');
    const missing = (returns ? [movements, lifetime] : [movements]).filter(
        (query) => query.isError && query.data === undefined,
    );
    if (missing.length > 0) {
        return (
            <LoadErrorNotice
                noun={loads('ledgerMovements')}
                onRetry={() => {
                    for (const query of missing) void query.refetch();
                }}
            />
        );
    }
    if (view === null || (returns && lifetime.isPending)) {
        return (
            <PendingPage>
                {returns ? (
                    <AccountingReturnCharts
                        ledgers={history.ledgerNames}
                        scope={PLACEHOLDER_SCOPE}
                        view={PLACEHOLDER_VIEW}
                    />
                ) : (
                    <AccountingLedgerCharts
                        incomeAndSpending={
                            <AccountingBookedFlowCharts
                                scope={PLACEHOLDER_SCOPE}
                                view={PLACEHOLDER_VIEW}
                            />
                        }
                        ledgers={history.ledgerNames}
                        view={PLACEHOLDER_VIEW}
                    />
                )}
            </PendingPage>
        );
    }
    if (returns) {
        return (
            <AccountingReturnCharts
                ledgers={history.ledgerNames}
                scope={scope}
                view={view}
            />
        );
    }

    const flowFallback = lifetime.isError ? (
        <LoadErrorNotice
            noun={loads('filters')}
            onRetry={() => {
                void lifetime.refetch();
            }}
        />
    ) : (
        <PendingPage>
            <AccountingBookedFlowCharts
                scope={PLACEHOLDER_SCOPE}
                view={PLACEHOLDER_VIEW}
            />
        </PendingPage>
    );
    return (
        <AccountingLedgerCharts
            incomeAndSpending={
                lifetime.data === undefined ? (
                    flowFallback
                ) : (
                    <AccountingBookedFlowCharts scope={scope} view={view} />
                )
            }
            ledgers={history.ledgerNames}
            view={view}
        />
    );
}

function LoadingVisualizations() {
    return (
        <PendingPage>
            <PendingVisualizations />
        </PendingPage>
    );
}

function VisualizationDashboard({
    bounds,
    credentialId,
    history,
    historyQuery,
    isRefreshing,
    refresh,
}: {
    readonly bounds: AccountingDateRange;
    readonly credentialId: string;
    readonly history: MutationHistory;
    readonly historyQuery: StaleCheckQuery;
    readonly isRefreshing: boolean;
    readonly refresh: () => void;
}) {
    const { format, t } = useText('accounting.visualizations.dashboard');
    const api = useTRPC();
    const isPending = useIsPagePending();
    const [selection, setSelection] = useState<Selection>();
    const [tab, setTab] = useState(VisualizationTab.Overview);
    const [scope, setScope] = useState<null | ReturnScope>(null);
    const [chartView, setChartView] = useState(AccountingChartView.Default);
    const range = selection?.range ?? bounds;
    const grouping =
        selection !== undefined &&
        accountingGroupingOptions(range).includes(selection.grouping)
            ? selection.grouping
            : defaultAccountingGrouping(range);
    const ledgerOptions = {
        ...ANALYTICS_QUERY_OPTIONS,
        enabled: history.canReadLedgerMovements,
    };
    const movements = useQuery(
        api.accounting.visualizations.ledgerMovements.queryOptions(
            { credentialId, grouping, range },
            { ...ledgerOptions, trpc: abortableQueryTransport },
        ),
    );
    const lifetime = useQuery(
        api.accounting.visualizations.ledgerMovements.queryOptions(
            { credentialId, range: bounds },
            ledgerOptions,
        ),
    );
    const suggestedScope = useMemo(
        () =>
            lifetime.data === undefined
                ? NO_RETURN_SCOPE
                : suggestReturnScope(lifetime.data),
        [lifetime.data],
    );
    const activeScope = scope ?? suggestedScope;
    const { format: periodFormat, t: periodT } = useText(
        'accounting.visualizations.periods',
    );
    const periods = useMemo(
        () =>
            accountingChartPeriods(
                { format: periodFormat, t: periodT },
                range,
                grouping,
            ),
        [grouping, periodFormat, periodT, range],
    );
    const ledgerView = useMemo(
        () =>
            movements.data === undefined
                ? null
                : analyzeLedgerMovements(
                      labelLedgerMovements(periods, movements.data),
                      activeScope,
                  ),
        [activeScope, movements.data, periods],
    );
    const isAllHistory = range.from === bounds.from && range.to === bounds.to;
    const view = useMemo(
        () => analyzeMutationActivity(history.activity, periods),
        [history.activity, periods],
    );

    return (
        <AccountingChartViewContext value={chartView}>
            <div className="grid min-w-0 gap-4">
                <div className="grid gap-2 rounded-xl border border-line bg-surface-raised p-3">
                    <AccountingDateControls
                        bounds={bounds}
                        grouping={grouping}
                        onChange={(next, nextGrouping, isAllTime) =>
                            setSelection({
                                grouping: nextGrouping,
                                range: isAllTime ? undefined : next,
                            })
                        }
                        range={range}
                    >
                        <div className="col-span-2 grid min-w-0 grid-cols-2 items-end gap-3 md:flex md:flex-1">
                            <AccountingChartTypeSelect
                                onChange={setChartView}
                                value={chartView}
                            />
                            <div className="flex min-w-0 items-center justify-between gap-1.5 md:flex-1 md:gap-3">
                                <p
                                    aria-live="polite"
                                    className="min-w-0 text-xs font-medium text-ink"
                                >
                                    {isPending ? (
                                        <SkeletonText className="w-36" />
                                    ) : (
                                        format.dateRange(range.from, range.to)
                                    )}
                                    {isAllHistory ? null : (
                                        <span className="sr-only">
                                            {' · '}{' '}
                                            {t('availableHistory', {
                                                range: format.dateRange(
                                                    bounds.from,
                                                    bounds.to,
                                                ),
                                            })}
                                        </span>
                                    )}
                                </p>
                                <Button
                                    aria-label={t(
                                        isRefreshing ? 'refreshing' : 'refresh',
                                    )}
                                    className="h-9 shrink-0"
                                    disabled={isRefreshing}
                                    onClick={refresh}
                                    size="sm"
                                    type="button"
                                    variant="outline"
                                >
                                    <RefreshCw aria-hidden className="size-4" />
                                    <span className="hidden md:inline">
                                        {t(
                                            isRefreshing
                                                ? 'refreshing'
                                                : 'refresh',
                                        )}
                                    </span>
                                </Button>
                            </div>
                        </div>
                    </AccountingDateControls>
                    {history.canReadLedgerMovements && (
                        <AccountingReturnControls
                            accounts={ledgerView?.accounts ?? []}
                            catalog={
                                lifetime.data?.flatMap(
                                    ({ movements }) => movements,
                                ) ?? []
                            }
                            disabled={lifetime.data === undefined}
                            isLoading={lifetime.isPending}
                            isRateLoading={
                                movements.isPending || lifetime.isPending
                            }
                            ledgers={history.ledgerNames}
                            onChangeScope={setScope}
                            onResetScope={
                                scope === null
                                    ? undefined
                                    : () => setScope(null)
                            }
                            onRetry={
                                lifetime.isError && lifetime.data === undefined
                                    ? () => {
                                          void lifetime.refetch();
                                      }
                                    : undefined
                            }
                            rate={ledgerView?.total.returnOnSpend ?? null}
                            scope={activeScope}
                        />
                    )}
                </div>
                <StaleDataNotice
                    queries={[historyQuery, movements, lifetime]}
                    subject="accounting data"
                />
                <Tabs
                    activationMode="manual"
                    className="grid min-w-0 gap-4"
                    onValueChange={(value) =>
                        setTab(visualizationTabSchema.parse(value))
                    }
                    value={tab}
                >
                    <TabsList
                        aria-label={t('tabsLabel')}
                        className="grid h-auto w-full grid-cols-4 rounded-lg md:inline-flex md:w-fit"
                    >
                        {TABS.map((value) => (
                            <TabsTrigger
                                className="min-w-0 px-1.5 transition-colors md:px-3"
                                key={value}
                                value={value}
                            >
                                {t(`tabs.${value}`)}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                    <TabsContent
                        className={PANEL_CLASS}
                        value={VisualizationTab.Overview}
                    >
                        <AccountingOverview view={view} />
                    </TabsContent>
                    <TabsContent
                        className={PANEL_CLASS}
                        value={VisualizationTab.Bookings}
                    >
                        <AccountingBookingCharts
                            history={history}
                            view={view}
                        />
                    </TabsContent>
                    {(
                        [
                            VisualizationTab.Returns,
                            VisualizationTab.Ledgers,
                        ] as const
                    ).map((value) => (
                        <TabsContent
                            className={PANEL_CLASS}
                            key={value}
                            value={value}
                        >
                            {history.canReadLedgerMovements ? (
                                <LedgerVisualizations
                                    history={history}
                                    lifetime={lifetime}
                                    movements={movements}
                                    returns={value === VisualizationTab.Returns}
                                    scope={activeScope}
                                    view={ledgerView}
                                />
                            ) : (
                                <ToolPanel title={t('ledgersTitle')}>
                                    <EmptyState
                                        description={t('ledgersUnavailable')}
                                        title={t('ledgersUnavailableTitle')}
                                    />
                                </ToolPanel>
                            )}
                        </TabsContent>
                    ))}
                </Tabs>
            </div>
        </AccountingChartViewContext>
    );
}
