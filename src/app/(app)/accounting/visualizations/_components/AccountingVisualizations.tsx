'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { z } from 'zod';

import { AccountingDataSkeleton } from '~/app/(app)/accounting/_components/AccountingDataSkeleton';
import { NoConnectionState } from '~/app/(app)/accounting/_components/NoConnectionState';
import { useActiveCredentials } from '~/app/(app)/accounting/_components/useActiveCredentials';
import { ChartSkeleton } from '~/components/ChartSkeleton';
import {
    type StaleCheckQuery,
    StaleDataNotice,
} from '~/components/StaleDataNotice';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';
import { EmptyState } from '~/components/ui/empty-state';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { CredentialRole } from '~/lib/accounting/credentials/index';
import {
    accountingChartPeriods,
    type AccountingDateRange,
    type AccountingGrouping,
    accountingGroupingOptions,
    analyzeLedgerMovements,
    analyzeMutationActivity,
    defaultAccountingGrouping,
    type LedgerMovementReport,
    type MutationHistory,
    type ReturnScope,
    suggestReturnScope,
} from '~/lib/accounting/visualization';
import { formatDisplayDateRange } from '~/lib/format';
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
    const { accounting, isError, isLoading, retry } = useActiveCredentials();
    if (isLoading) return <AccountingDataSkeleton />;
    if (isError)
        return (
            <ReadError
                action={retry}
                title="Could not load accounting connections"
            />
        );
    if (accounting === undefined)
        return <NoConnectionState role={CredentialRole.Accounting} />;

    return (
        <ConnectedVisualizations
            credentialId={accounting.id}
            key={accounting.id}
        />
    );
}

function ConnectedVisualizations({
    credentialId,
}: {
    readonly credentialId: string;
}) {
    const api = useTRPC();
    const queryClient = useQueryClient();
    const historyQuery = useQuery(
        api.accounting.visualizations.history.queryOptions(
            { credentialId },
            ANALYTICS_QUERY_OPTIONS,
        ),
    );
    if (historyQuery.isPending) return <AccountingDataSkeleton />;
    const refresh = () => {
        void historyQuery.refetch();
        void queryClient.invalidateQueries(
            api.accounting.visualizations.ledgerMovements.pathFilter(),
        );
    };
    if (historyQuery.data === undefined)
        return (
            <ReadError
                action={refresh}
                title="Could not read mutation history"
            />
        );

    const history = historyQuery.data;
    const first = history.activity[0]?.date;
    const last = history.activity.at(-1)?.date;
    if (first === undefined || last === undefined) {
        return (
            <ToolPanel title="Booking history">
                <EmptyState
                    action={
                        <Button
                            onClick={refresh}
                            type="button"
                            variant="outline"
                        >
                            Refresh data
                        </Button>
                    }
                    description="Visualizations will appear once this connection has mutations."
                    title="No mutations available"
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
    const missing = (returns ? [movements, lifetime] : [movements]).filter(
        (query) => query.isError && query.data === undefined,
    );
    if (missing.length > 0) {
        return (
            <ReadError
                action={() => {
                    for (const query of missing) void query.refetch();
                }}
                title="Could not read ledger movements"
            />
        );
    }
    if (view === null || (returns && lifetime.isPending)) {
        return (
            <ToolPanel
                aria-busy="true"
                role="status"
                title={returns ? 'Returns' : 'Profit and loss'}
            >
                <span className="sr-only">Loading ledger movements</span>
                <ChartSkeleton />
            </ToolPanel>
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
        <ReadError
            action={() => {
                void lifetime.refetch();
            }}
            title="Could not load the income and spending filters"
        />
    ) : (
        <AccountingDataSkeleton />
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

function ReadError({
    action,
    title,
}: {
    readonly action: () => void;
    readonly title: string;
}) {
    return (
        <Alert variant="destructive">
            <AlertTitle>{title}</AlertTitle>
            <AlertDescription>
                <Button
                    className="mt-2"
                    onClick={action}
                    size="sm"
                    type="button"
                    variant="outline"
                >
                    Try again
                </Button>
            </AlertDescription>
        </Alert>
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
    const api = useTRPC();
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
    const ledgerView = useMemo(
        () =>
            movements.data === undefined
                ? null
                : analyzeLedgerMovements(movements.data, activeScope),
        [activeScope, movements.data],
    );
    const isAllHistory = range.from === bounds.from && range.to === bounds.to;
    const view = useMemo(
        () =>
            analyzeMutationActivity(
                history.activity,
                accountingChartPeriods(range, grouping),
            ),
        [grouping, history.activity, range],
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
                                    {formatDisplayDateRange(
                                        range.from,
                                        range.to,
                                    )}
                                    {isAllHistory ? null : (
                                        <span className="sr-only">
                                            {' · '} Available history{' '}
                                            {formatDisplayDateRange(
                                                bounds.from,
                                                bounds.to,
                                            )}
                                        </span>
                                    )}
                                </p>
                                <Button
                                    aria-label={
                                        isRefreshing
                                            ? 'Refreshing data'
                                            : 'Refresh data'
                                    }
                                    className="h-9 shrink-0"
                                    disabled={isRefreshing}
                                    onClick={refresh}
                                    size="sm"
                                    type="button"
                                    variant="outline"
                                >
                                    <RefreshCw aria-hidden className="size-4" />
                                    <span className="hidden md:inline">
                                        {isRefreshing
                                            ? 'Refreshing data'
                                            : 'Refresh data'}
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
                        aria-label="Accounting visualizations"
                        className="grid h-auto w-full grid-cols-4 rounded-lg md:inline-flex md:w-fit"
                    >
                        {TABS.map((value) => (
                            <TabsTrigger
                                className="min-w-0 px-1.5 transition-colors md:px-3"
                                key={value}
                                value={value}
                            >
                                {value}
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
                                <ToolPanel title="Ledger movements">
                                    <EmptyState
                                        description="This provider supplies mutation history. Ledger movement reports are unavailable on this connection."
                                        title="Ledger movements unavailable"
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
