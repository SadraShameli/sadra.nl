'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Layers } from 'lucide-react';
import { useCallback, useId, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { useToolsRequest } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useToolsRequest';
import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import { ToolsResponseKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import { parsedOrIssues } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/formParsing';
import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { hasFigure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { SampleBadge } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/SampleBadge';
import { PendingBadge } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingBadge';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import {
    QueryErrorNotice,
    RulebookErrorNotice,
    UnlistedFirmsErrorNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { useIsPagePending } from '~/components/PendingPage';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { MoneyInput } from '~/components/TypedNumberInput';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableAlign,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemGroup,
    ItemTitle,
} from '~/components/ui/item';
import { Progress } from '~/components/ui/progress';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { SkeletonText } from '~/components/ui/skeleton';
import { WarningNote } from '~/components/WarningNote';
import { useSession } from '~/lib/auth/client';
import { errorText } from '~/lib/i18n/ErrorText';
import { useText } from '~/lib/i18n/useText';
import {
    EntryTextKind,
    parseMoneyText,
    PortfolioLedger,
} from '~/lib/prop-accounts';
import { ALL_JOURNAL_DAYS } from '~/lib/prop-accounts/edge';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import { roundCreateSchema } from '~/lib/schemas/propAccounts';
import { stableJson } from '~/lib/stableJson';
import { useTRPC } from '~/trpc/react';

import {
    firmColumnsFromSelectValue,
    firmSelectOptions,
    type NextRoundCardModel,
    nextRoundCardModelOf,
    type NextRoundOptionSummary,
    NextRoundRecommendation,
    type NextRoundResultSummary,
    nextRoundResultSummaryOf,
    roundsPageModel,
    type RoundSuggestionRow,
} from './roundsModel';

enum RoundColumn {
    Budget = 'budget',
    Cycle = 'cycle',
    Firm = 'firm',
    InProgress = 'in-progress',
    Label = 'label',
    Net = 'net',
    Payouts = 'payouts',
    PRoundLikeThisNetNegative = 'p-round-like-this-net-negative',
    RealizedMultiple = 'realized-multiple',
    Status = 'status',
    ToDateMultiple = 'to-date-multiple',
}

enum RoundsByFirmColumn {
    Closed = 'closed',
    Firm = 'firm',
    MaxMultiple = 'max-multiple',
    MeanMultiple = 'mean-multiple',
    MinMultiple = 'min-multiple',
    Rounds = 'rounds',
    Sample = 'sample',
    SharePositive = 'share-positive',
}

const EMPTY_EXTERNAL_FIRMS: Parameters<typeof firmSelectOptions>[0] = [];
const PENDING_FIRM_ROWS = 2;
const PENDING_ROUNDS = 3;

const roundFormShape = z.object({
    budgetCents: z.string(),
    firmValue: z.string(),
    label: z.string(),
    openedOn: z.string(),
});

type RoundFormValues = z.input<typeof roundFormShape>;

interface RoundPrefill {
    readonly firmValue: string;
    readonly label: string;
    readonly memberAccountIds: readonly string[];
    readonly openedOn: string;
}

export function RoundsView() {
    const text = useText('propAccountPages.rounds');
    const { t } = text;
    const accountsText = useText('propAccounts');
    const engineText = useText('propEngine');
    const api = useTRPC();
    const session = useSession();
    const accountsQuery = useQuery(
        api.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
    );
    const eventsQuery = useQuery(
        api.propAccounts.event.list.queryOptions(EVENT_LIST_INPUT),
    );
    const feesQuery = useQuery(
        api.propAccounts.fee.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const payoutsQuery = useQuery(
        api.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const roundsQuery = useQuery(api.propAccounts.round.list.queryOptions());
    const externalFirmsQuery = useQuery(
        api.propAccounts.externalFirm.list.queryOptions(),
    );
    const rulebookQuery = useQuery(
        api.propAccounts.rulebook.get.queryOptions(),
    );
    const bankrollSummaryQuery = useQuery(
        api.propAccounts.bankroll.summary.queryOptions(),
    );
    const edgeQuery = useQuery(
        api.propAccounts.edge.summary.queryOptions(ALL_JOURNAL_DAYS),
    );
    const [prefill, setPrefill] = useState<null | RoundPrefill>(null);

    const externalFirms = externalFirmsQuery.data ?? EMPTY_EXTERNAL_FIRMS;
    const rulebook = rulebookQuery.data ?? DEFAULT_RULEBOOK;
    const availableCents = bankrollSummaryQuery.data?.availableCents ?? null;
    const trades = edgeQuery.data?.summary.sampleSize ?? 0;

    const isHeld = useIsPagePending();
    const ledger = useMemo(() => {
        if (
            isHeld ||
            session.data?.user.id === undefined ||
            accountsQuery.data === undefined ||
            eventsQuery.data === undefined ||
            feesQuery.data === undefined ||
            payoutsQuery.data === undefined ||
            roundsQuery.data === undefined
        ) {
            return null;
        }
        return PortfolioLedger.fromRows(session.data.user.id, {
            accounts: accountsQuery.data,
            events: eventsQuery.data,
            fees: feesQuery.data,
            payouts: payoutsQuery.data,
            rounds: roundsQuery.data,
        });
    }, [
        accountsQuery.data,
        eventsQuery.data,
        feesQuery.data,
        isHeld,
        payoutsQuery.data,
        roundsQuery.data,
        session.data?.user.id,
    ]);

    const today = useTodayIsoDate();
    const model = useMemo(
        () =>
            ledger === null
                ? null
                : roundsPageModel(
                      text,
                      accountsText,
                      ledger,
                      rulebook.samples,
                      rulebook.bankroll.roundGapDays,
                      externalFirms,
                      today,
                  ),
        [accountsText, externalFirms, ledger, rulebook, text, today],
    );

    const nextRound = useMemo(
        () =>
            ledger === null
                ? null
                : nextRoundCardModelOf(text, accountsText, {
                      availableCents,
                      ledger,
                      rulebook,
                      runId: 0,
                      today,
                      trades,
                  }),
        [accountsText, availableCents, ledger, rulebook, text, today, trades],
    );
    const nextRoundRequestKey =
        nextRound === null ? null : stableJson(nextRound.request);
    const buildNextRoundRequest = useCallback(
        (runId: number) =>
            nextRound === null ? null : { ...nextRound.request, runId },
        [nextRound],
    );
    const worker = useToolsRequest(nextRoundRequestKey, buildNextRoundRequest);

    const isOutdated = [
        accountsQuery,
        externalFirmsQuery,
        roundsQuery,
        rulebookQuery,
    ].some((query) => query.isError);

    if (model === null) {
        const failed = [
            accountsQuery,
            eventsQuery,
            feesQuery,
            payoutsQuery,
            roundsQuery,
        ].find((query) => query.isError);
        if (failed?.error) {
            return <QueryErrorNotice query={failed} title={t('loadFailed')} />;
        }
    }

    const nextRoundResult =
        nextRound !== null &&
        worker.state.phase === ToolsWorkerPhase.Succeeded &&
        worker.state.result.kind === ToolsResponseKind.NextRound
            ? nextRoundResultSummaryOf(text, engineText, {
                  dayBudget: nextRound.request.dayBudget,
                  optionABudget: nextRound.request.optionA.startingBankroll,
                  optionAResult: worker.state.result.optionA,
                  optionBBudget: nextRound.request.optionB.startingBankroll,
                  optionBResult: worker.state.result.optionB,
                  scaleGate: nextRound.scaleGate,
              })
            : null;
    const nextRoundFailureReason =
        worker.state.phase === ToolsWorkerPhase.Failed
            ? worker.state.reason
            : null;

    const hasPerFirmRows = model === null || model.perFirm.length > 0;

    return (
        <div className="flex flex-col gap-6">
            <StaleDataNotice
                queries={[
                    accountsQuery,
                    eventsQuery,
                    feesQuery,
                    payoutsQuery,
                    roundsQuery,
                    externalFirmsQuery,
                    rulebookQuery,
                    bankrollSummaryQuery,
                ]}
                subject="rounds data"
            />
            {externalFirmsQuery.isError &&
                externalFirmsQuery.data === undefined && (
                    <UnlistedFirmsErrorNotice
                        message={externalFirmsQuery.error.message}
                    />
                )}
            {rulebookQuery.isError && rulebookQuery.data === undefined && (
                <RulebookErrorNotice message={rulebookQuery.error.message} />
            )}
            {bankrollSummaryQuery.isError &&
                bankrollSummaryQuery.data === undefined && (
                    <QueryErrorNotice
                        consequence={t('bankrollConsequence')}
                        query={bankrollSummaryQuery}
                        title={t('bankrollLoadFailed')}
                    />
                )}
            {model !== null && model.suggestions.length > 0 && (
                <SuggestionsCard
                    onAccept={(row) => {
                        setPrefill({
                            firmValue: row.firmValue,
                            label: row.label,
                            memberAccountIds: row.memberAccountIds,
                            openedOn: row.earliestPurchase,
                        });
                    }}
                    suggestions={model.suggestions}
                />
            )}
            {nextRound !== null && (
                <NextRoundCard
                    failureReason={nextRoundFailureReason}
                    model={nextRound}
                    result={nextRoundResult}
                />
            )}
            {(model === null ||
                hasPerFirmRows ||
                model.unassignedRoundCount > 0) && (
                    <ToolPanel
                        contentClassName="gap-3"
                        info={
                            hasPerFirmRows
                                ? t('byFirm.info')
                                : undefined
                        }
                        title={t('byFirm.title')}
                    >
                        {hasPerFirmRows && (
                            <DataTable
                                aria-label={t('byFirm.title')}
                                columns={[
                                    {
                                        accessorFn: (row) => row.firm,
                                        cell: ({ row }) => (
                                            <FigureText
                                                text={row.original.firm}
                                            />
                                        ),
                                        header: t('byFirm.columns.firm'),
                                        id: RoundsByFirmColumn.Firm,
                                        meta: { isRowHeader: true },
                                    },
                                    {
                                        accessorFn: (row) =>
                                            row.sortValues.rounds,
                                        cell: ({ row }) => (
                                            <FigureText
                                                text={row.original.rounds}
                                            />
                                        ),
                                        header: t('byFirm.columns.rounds'),
                                        id: RoundsByFirmColumn.Rounds,
                                        meta: { align: DataTableAlign.End },
                                    },
                                    {
                                        accessorFn: (row) =>
                                            row.sortValues.closedRounds,
                                        cell: ({ row }) => (
                                            <FigureText
                                                text={row.original.closedRounds}
                                            />
                                        ),
                                        header: t('byFirm.columns.closed'),
                                        id: RoundsByFirmColumn.Closed,
                                        meta: { align: DataTableAlign.End },
                                    },
                                    {
                                        accessorFn: (row) => row.sortValues.min,
                                        cell: ({ row }) => (
                                            <FigureText
                                                reason={t(
                                                    'missing.closedRound',
                                                )}
                                                text={row.original.min}
                                            />
                                        ),
                                        header: t('byFirm.columns.minMultiple'),
                                        id: RoundsByFirmColumn.MinMultiple,
                                        meta: { align: DataTableAlign.End },
                                    },
                                    {
                                        accessorFn: (row) =>
                                            row.sortValues.mean,
                                        cell: ({ row }) => (
                                            <FigureText
                                                reason={t(
                                                    'missing.closedRound',
                                                )}
                                                text={row.original.mean}
                                            />
                                        ),
                                        header: t(
                                            'byFirm.columns.meanMultiple',
                                        ),
                                        id: RoundsByFirmColumn.MeanMultiple,
                                        meta: { align: DataTableAlign.End },
                                    },
                                    {
                                        accessorFn: (row) => row.sortValues.max,
                                        cell: ({ row }) => (
                                            <FigureText
                                                reason={t(
                                                    'missing.closedRound',
                                                )}
                                                text={row.original.max}
                                            />
                                        ),
                                        header: t('byFirm.columns.maxMultiple'),
                                        id: RoundsByFirmColumn.MaxMultiple,
                                        meta: { align: DataTableAlign.End },
                                    },
                                    {
                                        accessorFn: (row) =>
                                            row.sortValues.sharePositive,
                                        cell: ({ row }) => (
                                            <FigureText
                                                reason={t(
                                                    'missing.closedRound',
                                                )}
                                                text={
                                                    row.original.sharePositive
                                                }
                                            />
                                        ),
                                        header: t(
                                            'byFirm.columns.sharePositive',
                                        ),
                                        id: RoundsByFirmColumn.SharePositive,
                                        meta: { align: DataTableAlign.End },
                                    },
                                    {
                                        accessorFn: (row) =>
                                            row.sampleLevel === null
                                                ? undefined
                                                : accountsText.t(
                                                      `sampleLevel.${row.sampleLevel}`,
                                                  ),
                                        cell: ({ row }) => (
                                            <>
                                                <SampleBadge
                                                    level={
                                                        row.original.sampleLevel
                                                    }
                                                />
                                            </>
                                        ),
                                        header: t('byFirm.columns.sample'),
                                        id: RoundsByFirmColumn.Sample,
                                        meta: {
                                            pending: () => (
                                                <PendingBadge className="w-16" />
                                            ),
                                        },
                                    },
                                ]}
                                data={[...(model?.perFirm ?? [])]}
                                isLoading={model === null}
                                kind={DataTableKind.Comparison}
                                rowId={(row) => row.key}
                                skeletonRows={PENDING_FIRM_ROWS}
                            />
                        )}
                        {model !== null && model.unassignedRoundCount > 0 && (
                            <p className="text-xs text-muted-foreground">
                                {t('byFirm.withoutFirm', {
                                    rounds: String(model.unassignedRoundCount),
                                })}
                            </p>
                        )}
                    </ToolPanel>
                )}
            <ToolPanel title={t('rounds.title')}>
                {model?.rounds.length === 0 ? (
                    <EmptyState
                        description={t('rounds.emptyDescription')}
                        icon={Layers}
                        size={EmptyStateSize.Compact}
                        title={t('rounds.emptyTitle')}
                    />
                ) : (
                    <DataTable
                        aria-label={t('rounds.table')}
                        columns={[
                            {
                                accessorFn: (row) => row.label,
                                cell: ({ row }) => (
                                    <FigureText text={row.original.label} />
                                ),
                                header: t('rounds.columns.label'),
                                id: RoundColumn.Label,
                                meta: { isRowHeader: true },
                            },
                            {
                                accessorFn: (row) =>
                                    hasFigure(row.firm) ? row.firm : undefined,
                                cell: ({ row }) => (
                                    <FigureText text={row.original.firm} />
                                ),
                                header: t('rounds.columns.firm'),
                                id: RoundColumn.Firm,
                            },
                            {
                                accessorFn: (row) => row.statusLabel,
                                cell: ({ row }) => (
                                    <FigureText
                                        text={row.original.statusLabel}
                                    />
                                ),
                                header: t('rounds.columns.status'),
                                id: RoundColumn.Status,
                            },
                            {
                                accessorFn: (row) => row.sortValues.spentCents,
                                cell: ({ row }) => (
                                    <>
                                        <div className="flex flex-col gap-1">
                                            <span className="text-muted-foreground">
                                                {row.original.budgetText}
                                            </span>
                                            {row.original.budgetPercentUsed !==
                                                null && (
                                                <Progress
                                                    value={
                                                        row.original
                                                            .budgetPercentUsed
                                                    }
                                                />
                                            )}
                                        </div>
                                    </>
                                ),
                                header: t('rounds.columns.budget'),
                                id: RoundColumn.Budget,
                                meta: { pending: () => <PendingBudget /> },
                            },
                            {
                                accessorFn: (row) => row.sortValues.netCents,
                                cell: ({ row }) => (
                                    <FigureText text={row.original.netCents} />
                                ),
                                header: t('rounds.columns.net'),
                                id: RoundColumn.Net,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.payoutsCents,
                                cell: ({ row }) => (
                                    <FigureText
                                        text={row.original.payoutsCents}
                                    />
                                ),
                                header: t('rounds.columns.payouts'),
                                id: RoundColumn.Payouts,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.realizedMultiple,
                                cell: ({ row }) => (
                                    <FigureText
                                        reason={t('missing.endedAccount')}
                                        text={row.original.realizedMultiple}
                                    />
                                ),
                                header: t('rounds.columns.realizedMultiple'),
                                id: RoundColumn.RealizedMultiple,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.toDateMultiple,
                                cell: ({ row }) => (
                                    <FigureText
                                        reason={t('missing.spend')}
                                        text={row.original.toDateMultiple}
                                    />
                                ),
                                header: t('rounds.columns.toDateMultiple'),
                                id: RoundColumn.ToDateMultiple,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) => row.openMemberCount,
                                cell: ({ row }) => (
                                    <FigureText
                                        text={row.original.inProgressText}
                                    />
                                ),
                                header: t('rounds.columns.inProgress'),
                                id: RoundColumn.InProgress,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) => row.sortValues.cycleDays,
                                cell: ({ row }) => (
                                    <FigureText
                                        reason={t('missing.cycle')}
                                        text={row.original.cycleDays}
                                    />
                                ),
                                header: t('rounds.columns.cycle'),
                                id: RoundColumn.Cycle,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.likeThisEndsNetNegative,
                                cell: ({ row }) => (
                                    <>
                                        <div>
                                            {
                                                row.original
                                                    .likeThisEndsNetNegativeModeled
                                            }
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {t('rounds.closedForm', {
                                                chance: row.original
                                                    .likeThisEndsNetNegativeClosedForm,
                                            })}
                                        </div>
                                    </>
                                ),
                                header: t('rounds.columns.likeThisNetNegative'),
                                id: RoundColumn.PRoundLikeThisNetNegative,
                                meta: {
                                    align: DataTableAlign.End,
                                    pending: () => <PendingLikeThis />,
                                },
                            },
                        ]}
                        data={[...(model?.rounds ?? [])]}
                        isLoading={model === null}
                        rowId={(row) => row.id}
                        skeletonRows={PENDING_ROUNDS}
                    />
                )}
            </ToolPanel>
            <RoundForm
                externalFirms={externalFirms}
                isOutdated={isOutdated}
                key={prefill === null ? 'empty' : JSON.stringify(prefill)}
                prefill={prefill}
            />
        </div>
    );
}

function emptyRoundFormValues(today: string): RoundFormValues {
    return {
        budgetCents: '',
        firmValue: '',
        label: '',
        openedOn: today,
    };
}

function NextRoundCard({
    failureReason,
    model,
    result,
}: {
    readonly failureReason: null | string;
    readonly model: NextRoundCardModel;
    readonly result: NextRoundResultSummary | null;
}) {
    const { format, t } = useText('propAccountPages.rounds');
    const basis = {
        plan: model.planLabel,
        round: model.roundLabel,
        rr: format.exact(model.modeledRr),
        winRate: `${format.fixed(model.modeledWinrate * 100, 0)}%`,
    };
    return (
        <ToolPanel contentClassName="gap-4" title={t('nextRound.title')}>
            <p className="text-sm text-muted-foreground">
                {model.realizedPassRate === null
                    ? t('nextRound.basis', basis)
                    : t('nextRound.basisWithPassRate', {
                          ...basis,
                          attempts: String(model.realizedPassRate.n),
                          passRate: `${format.fixed(model.realizedPassRate.value * 100, 0)}%`,
                      })}
            </p>
            {model.leftOutLabels.length > 0 && (
                <WarningNote className="text-xs">
                    {t('nextRound.leftOut', {
                        accounts: model.leftOutLabels.join(', '),
                        count: model.leftOutLabels.length,
                    })}
                </WarningNote>
            )}
            <p className="text-xs text-muted-foreground">
                {model.rebuyLagNote}
            </p>
            {failureReason !== null && (
                <QueryErrorNotice
                    message={failureReason}
                    title={t('nextRound.computeFailed')}
                />
            )}
            {(result !== null || failureReason === null) && (
                <p className="text-xs text-muted-foreground">
                    {result?.buyingPolicyText ?? (
                        <SkeletonText className="w-80" />
                    )}
                </p>
            )}
            {(result !== null || failureReason === null) && (
                <div className="grid gap-4 md:grid-cols-2">
                    <NextRoundOption
                        label={t('nextRound.optionA')}
                        recommended={
                            result?.recommended ===
                            NextRoundRecommendation.OptionA
                        }
                        summary={result?.optionA ?? null}
                    />
                    <NextRoundOption
                        label={t('nextRound.optionB')}
                        recommended={
                            result?.recommended ===
                            NextRoundRecommendation.OptionB
                        }
                        summary={result?.optionB ?? null}
                    />
                </div>
            )}
            {(result !== null || failureReason === null) && (
                <p className="text-xs text-muted-foreground">
                    {result?.assumptionsText ?? (
                        <>
                            <SkeletonText className="w-full" />{' '}
                            <SkeletonText className="w-full md:hidden" />{' '}
                            <SkeletonText className="w-80" />
                        </>
                    )}
                </p>
            )}
        </ToolPanel>
    );
}

function NextRoundOption({
    label,
    recommended,
    summary,
}: {
    readonly label: string;
    readonly recommended: boolean;
    readonly summary: NextRoundOptionSummary | null;
}) {
    const { t } = useText('propAccountPages.rounds');
    const nothingBought = summary?.nothingBought ?? null;
    const scaleGateNote = summary?.scaleGateNote ?? null;
    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{label}</span>
                {recommended && <Badge>{t('nextRound.recommended')}</Badge>}
            </div>
            {nothingBought === null ? (
                <StatStrip
                    isLoading={summary === null}
                    items={[
                        {
                            id: 'budget',
                            label: t('nextRound.budget'),
                            value: summary?.startingBankroll,
                        },
                        {
                            id: 'median-monthly-net',
                            label: t('nextRound.medianMonthlyNet'),
                            value: summary?.medianMonthlyNet,
                        },
                        {
                            id: 'round-net-negative',
                            label: t('nextRound.roundNetNegative'),
                            value: summary?.pRoundNetNegative,
                        },
                        {
                            id: 'path-ruin',
                            label: t('nextRound.pathRuin'),
                            value: summary?.pathRuin,
                        },
                    ]}
                />
            ) : (
                <WarningNote className="text-xs">{nothingBought}</WarningNote>
            )}
            {scaleGateNote !== null && (
                <WarningNote className="text-xs">{scaleGateNote}</WarningNote>
            )}
        </div>
    );
}

function PendingBudget() {
    return (
        <div className="flex flex-col gap-1">
            <span>
                <SkeletonText className="w-20" />
            </span>
            <Progress aria-hidden value={0} />
        </div>
    );
}

function PendingLikeThis() {
    const { t } = useText('propAccountPages.rounds');
    return (
        <div>
            <div>
                <SkeletonText className="w-20" />
            </div>
            <div className="text-xs text-muted-foreground">
                <PendingSentence
                    className="w-6"
                    write={(chance) => t('rounds.closedForm', { chance })}
                />
            </div>
        </div>
    );
}

function RoundForm({
    externalFirms,
    isOutdated,
    prefill,
}: {
    readonly externalFirms: Parameters<typeof firmSelectOptions>[0];
    readonly isOutdated: boolean;
    readonly prefill: null | RoundPrefill;
}) {
    const { t } = useText('propAccountPages.rounds');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const create = useMutation(api.propAccounts.round.create.mutationOptions());
    const assign = useMutation(api.propAccounts.round.assign.mutationOptions());
    const options = firmSelectOptions(externalFirms);
    const schema = roundFormSchema();
    const today = useTodayIsoDate();
    const form = useForm<RoundFormValues>({
        defaultValues:
            prefill === null
                ? emptyRoundFormValues(today)
                : {
                      ...emptyRoundFormValues(today),
                      firmValue: prefill.firmValue,
                      label: prefill.label,
                      openedOn: prefill.openedOn,
                  },
        resolver: zodResolver(schema, undefined, { raw: true }),
    });
    const formId = useId();

    const assignSuggestedAccounts = async (roundId: string) => {
        if (prefill === null || prefill.memberAccountIds.length === 0) return;
        for (const accountId of prefill.memberAccountIds) {
            try {
                await assign.mutateAsync({ accountId, roundId });
            } catch (error) {
                toast.error(
                    t('form.assignFailed', {
                        reason:
                            error instanceof Error
                                ? error.message
                                : t('form.couldNotSave'),
                    }),
                );
            }
        }
    };

    const save = async (values: RoundFormValues) => {
        const parsed = schema.safeParse(values);
        if (!parsed.success) return;
        try {
            const created = await create.mutateAsync(parsed.data);
            await assignSuggestedAccounts(created.id);
            toast.success(t('form.created', { label: parsed.data.label }));
            form.reset(emptyRoundFormValues(today));
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : t('form.couldNotSave'),
            );
        } finally {
            await queryClient.invalidateQueries(api.propAccounts.pathFilter());
        }
    };

    return (
        <ToolPanel title={t('form.title')}>
            <form
                aria-label={t('form.name')}
                className="grid gap-4 md:grid-cols-2"
                noValidate
                onSubmit={(event) => {
                    void form.handleSubmit(save)(event);
                }}
            >
                <Controller
                    control={form.control}
                    name="firmValue"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-firmValue`}>
                                {t('form.firm')}
                            </FieldLabel>
                            <Select
                                onValueChange={field.onChange}
                                value={field.value}
                            >
                                <SelectTrigger
                                    aria-invalid={fieldState.invalid}
                                    id={`${formId}-firmValue`}
                                    ref={field.ref}
                                >
                                    <SelectValue
                                        placeholder={t('form.chooseFirm')}
                                    >
                                        {
                                            options.find(
                                                (option) =>
                                                    option.value ===
                                                    field.value,
                                            )?.label
                                        }
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {options.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
                <Controller
                    control={form.control}
                    name="label"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-label`}>
                                {t('form.label')}
                            </FieldLabel>
                            <Input
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-label`}
                                {...field}
                            />
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
                <Controller
                    control={form.control}
                    name="openedOn"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-openedOn`}>
                                {t('form.openedOn')}
                            </FieldLabel>
                            <IsoDatePicker
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-openedOn`}
                                {...field}
                            />
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
                <Controller
                    control={form.control}
                    name="budgetCents"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-budgetCents`}>
                                {t('form.budget')}
                            </FieldLabel>
                            <MoneyInput
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-budgetCents`}
                                {...field}
                            />
                            <FieldDescription>
                                {t('form.budgetHint')}
                            </FieldDescription>
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
                <div className="md:col-span-2">
                    <Button
                        disabled={
                            create.isPending ||
                            form.formState.isSubmitting ||
                            isOutdated
                        }
                        type="submit"
                    >
                        {t('form.submit')}
                    </Button>
                </div>
            </form>
        </ToolPanel>
    );
}

function roundFormSchema() {
    return roundFormShape.transform((values, context) => {
        const firmColumns = firmColumnsFromSelectValue(values.firmValue);
        if (firmColumns === null) {
            context.addIssue({
                code: 'custom',
                message: errorText('propAccounts.accountPages.pickFirm'),
                path: ['firmValue'],
            });
            return z.NEVER;
        }
        const budget = parseMoneyText(values.budgetCents);
        if (budget.kind === EntryTextKind.Invalid) {
            context.addIssue({
                code: 'custom',
                message: budget.message,
                path: ['budgetCents'],
            });
            return z.NEVER;
        }
        const parsed = roundCreateSchema.safeParse({
            ...firmColumns,
            budgetCents:
                budget.kind === EntryTextKind.Valid ? budget.cents : null,
            label: values.label,
            openedOn: values.openedOn,
        });
        return parsedOrIssues(parsed, context);
    });
}

function SuggestionsCard({
    onAccept,
    suggestions,
}: {
    readonly onAccept: (row: RoundSuggestionRow) => void;
    readonly suggestions: readonly RoundSuggestionRow[];
}) {
    const { format, t } = useText('propAccountPages.rounds');
    return (
        <ToolPanel
            className="app-prop-accounts__round-suggestions"
            description={t('suggestions.description')}
            title={t('suggestions.title')}
        >
            <ItemGroup className="gap-2">
                {suggestions.map((row) => (
                    <Item
                        className="flex-wrap rounded-lg border-line"
                        key={row.key}
                        size="sm"
                        variant="outline"
                    >
                        <ItemContent className="min-w-0 basis-56">
                            <ItemTitle>{row.firm}</ItemTitle>
                            <ItemDescription className="line-clamp-none">
                                {row.earliestPurchase === row.latestPurchase
                                    ? t('suggestions.purchasedOn', {
                                          accounts: String(row.memberCount),
                                          date: format.date(
                                              row.earliestPurchase,
                                          ),
                                      })
                                    : t('suggestions.purchasedBetween', {
                                          accounts: String(row.memberCount),
                                          range: format.dateRange(
                                              row.earliestPurchase,
                                              row.latestPurchase,
                                          ),
                                      })}
                            </ItemDescription>
                        </ItemContent>
                        <ItemActions>
                            <Button
                                onClick={() => {
                                    onAccept(row);
                                }}
                                size="sm"
                                type="button"
                                variant="outline"
                            >
                                {t('suggestions.prefill')}
                            </Button>
                        </ItemActions>
                    </Item>
                ))}
            </ItemGroup>
        </ToolPanel>
    );
}
