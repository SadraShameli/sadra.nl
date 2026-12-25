'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CircleCheck, Plus } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { useToolsRequest } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useToolsRequest';
import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import { ToolsResponseKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import { AccountsPageHeader } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountsPageHeader';
import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { hasFigure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { PendingBadge } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingBadge';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { PendingTwoLines } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingTwoLines';
import {
    JournalErrorNotice,
    QueryErrorNotice,
    RulebookErrorNotice,
    UnlistedFirmsErrorNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { useIsPagePending } from '~/components/PendingPage';
import {
    deleteRowAction,
    editRowAction,
    RowActionKind,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatStrip } from '~/components/StatStrip';
import { Thing, THING_ICON } from '~/components/thingIcons';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
    DataTableSubject,
} from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemGroup,
    ItemTitle,
} from '~/components/ui/item';
import { Progress } from '~/components/ui/progress';
import { SkeletonText } from '~/components/ui/skeleton';
import { WarningNote } from '~/components/WarningNote';
import { useSession } from '~/lib/auth/client';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import {
    type ExternalFirmName,
    firmColumnsOf,
    firmKeyId,
    firmKeyOf,
    PortfolioLedger,
    RoundStatus,
    usdCentsToText,
} from '~/lib/prop-accounts';
import { ALL_JOURNAL_DAYS } from '~/lib/prop-accounts/edge';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import { routes } from '~/lib/site/routes';
import { stableJson } from '~/lib/stableJson';
import { useTRPC } from '~/trpc/react';

import { CloseRoundDialog } from './CloseRoundDialog';
import { RoundDialog, type RoundDraft } from './RoundDialog';
import { roundMemberIds, type StoredRound } from './roundRecords';
import {
    type NextRoundCardModel,
    nextRoundCardModelOf,
    type NextRoundOptionSummary,
    NextRoundRecommendation,
    type NextRoundResultSummary,
    nextRoundResultSummaryOf,
    roundNameFor,
    type RoundRow,
    ROUNDS_CHANCE_DRAWS,
    roundsPageModel,
    type RoundsText,
    type RoundSuggestionRow,
} from './roundsModel';

enum RoundColumn {
    Budget = 'budget',
    Chance = 'chance',
    InProgress = 'in-progress',
    Label = 'label',
    Net = 'net',
    Payouts = 'payouts',
    Started = 'started',
    Status = 'status',
    ToDateMultiple = 'to-date-multiple',
}

enum RoundsByFirmColumn {
    Closed = 'closed',
    Firm = 'firm',
    MeanMultiple = 'mean-multiple',
    Rounds = 'rounds',
    SharePositive = 'share-positive',
}

const EMPTY_EXTERNAL_FIRMS: readonly ExternalFirmName[] = [];
const NEWEST_ROUND_FIRST = [{ desc: true, id: RoundColumn.Started }];
const PENDING_FIRM_ROWS = 2;
const PENDING_ROUNDS = 3;

export function RoundsView({ title }: { readonly title: string }) {
    const text = useText('propAccountPages.rounds');
    const { format, t } = text;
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
    const queryClient = useQueryClient();
    const [draft, setDraft] = useState<null | RoundDraft>(null);
    const [closing, setClosing] = useState<null | StoredRound>(null);
    const remove = useMutation(
        api.propAccounts.round.remove.mutationOptions({
            onError: (error) => {
                toast.error(error.message);
            },
            onSettled: () =>
                queryClient.invalidateQueries(api.propAccounts.pathFilter()),
        }),
    );

    const externalFirms = externalFirmsQuery.data ?? EMPTY_EXTERNAL_FIRMS;
    const isRulebookLoading = rulebookQuery.isPending;
    const rulebook = rulebookQuery.data ?? DEFAULT_RULEBOOK;
    const availableCents = bankrollSummaryQuery.data?.availableCents ?? null;
    const trades = edgeQuery.data?.summary.sampleSize;
    const areNextRoundInputsLoading =
        bankrollSummaryQuery.isPending || edgeQuery.isPending;

    const isHeld = useIsPagePending();
    const ledger = useMemo(() => {
        if (
            isHeld ||
            isRulebookLoading ||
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
        isRulebookLoading,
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
            ledger === null || areNextRoundInputsLoading || trades === undefined
                ? null
                : nextRoundCardModelOf(text, accountsText, {
                      availableCents,
                      ledger,
                      rulebook,
                      runId: 0,
                      today,
                      trades,
                  }),
        [
            accountsText,
            areNextRoundInputsLoading,
            availableCents,
            ledger,
            rulebook,
            text,
            today,
            trades,
        ],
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
            return (
                <>
                    <AccountsPageHeader description={t('lead')} title={title} />
                    <QueryErrorNotice query={failed} title={t('loadFailed')} />
                </>
            );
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
    const isEmpty = model?.rounds.length === 0;
    const accounts = accountsQuery.data ?? [];
    const rounds = roundsQuery.data ?? [];
    const hasNoAccounts = model !== null && accounts.length === 0;
    const allNames = new Set(rounds.map((round) => round.label));
    const takenNames = new Set(
        rounds
            .filter((round) => round.id !== draft?.round?.id)
            .map((round) => round.label),
    );
    const startAdding = () => {
        setDraft({
            accountIds: [],
            budgetCents: '',
            firmValue: '',
            name: '',
            openedOn: today,
            round: null,
        });
    };
    const startEditing = (round: StoredRound) => {
        const firm = firmColumnsOf(round);
        setDraft({
            accountIds: roundMemberIds(accounts, round),
            budgetCents:
                round.budgetCents === null
                    ? ''
                    : usdCentsToText(round.budgetCents),
            firmValue:
                round.firmId === null && round.externalFirmId === null
                    ? ''
                    : firmKeyId(firmKeyOf(firm)),
            name: round.label,
            openedOn: round.openedOn,
            round,
        });
    };
    const storedRoundOf = (row: RoundRow) =>
        rounds.find((round) => round.id === row.id);
    const addButton = (
        <Button
            disabled={model === null || hasNoAccounts || isOutdated}
            onClick={startAdding}
            type="button"
        >
            <Plus />
            {t('form.add')}
        </Button>
    );
    const actionsColumn = rowActionsColumn<RoundRow>({
        actionsOf: (row) => {
            const round = storedRoundOf(row);
            if (round === undefined) return [];
            const memberCount = roundMemberIds(accounts, round).length;
            return [
                editRowAction(() => {
                    startEditing(round);
                }, isOutdated),
                ...(round.closedOn === null
                    ? [
                          {
                              icon: CircleCheck,
                              isDisabled: isOutdated,
                              kind: RowActionKind.Select as const,
                              label: t('close.action'),
                              onSelect: () => {
                                  setClosing(round);
                              },
                          },
                      ]
                    : []),
                deleteRowAction({
                    description: t('delete.description', {
                        accounts: String(memberCount),
                        count: memberCount,
                    }),
                    isDisabled: isOutdated,
                    onDelete: () => {
                        remove.mutate(
                            { id: round.id },
                            {
                                onSuccess: () => {
                                    toast.success(
                                        t('delete.deleted', {
                                            name: round.label,
                                        }),
                                    );
                                },
                            },
                        );
                    },
                    title: t('delete.title', { name: round.label }),
                }),
            ];
        },
        isPendingOf: (row) =>
            remove.isPending && remove.variables.id === row.id,
        labelOf: (row) => row.label,
    });

    return (
        <>
            <AccountsPageHeader
                action={addButton}
                description={t('lead')}
                title={title}
            />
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
                        edgeQuery,
                    ]}
                    subject="rounds data"
                />
                {edgeQuery.isError && edgeQuery.data === undefined && (
                    <JournalErrorNotice message={edgeQuery.error.message} />
                )}
                {externalFirmsQuery.isError &&
                    externalFirmsQuery.data === undefined && (
                        <UnlistedFirmsErrorNotice
                            message={externalFirmsQuery.error.message}
                        />
                    )}
                {rulebookQuery.isError && rulebookQuery.data === undefined && (
                    <RulebookErrorNotice
                        message={rulebookQuery.error.message}
                    />
                )}
                {bankrollSummaryQuery.isError &&
                    bankrollSummaryQuery.data === undefined && (
                        <QueryErrorNotice
                            consequence={t('bankrollConsequence')}
                            query={bankrollSummaryQuery}
                            title={t('bankrollLoadFailed')}
                        />
                    )}
                {isEmpty ? (
                    <EmptyStatePanel
                        action={
                            hasNoAccounts ? (
                                <Button asChild>
                                    <Link
                                        href={
                                            routes.propCalculator.accounts.new
                                        }
                                    >
                                        <Plus />
                                        {t('addAccount')}
                                    </Link>
                                </Button>
                            ) : undefined
                        }
                        description={t(
                            hasNoAccounts
                                ? 'rounds.emptyWithoutAccounts'
                                : 'rounds.emptyDescription',
                        )}
                        icon={THING_ICON[Thing.Round]}
                        title={t('rounds.emptyTitle')}
                    />
                ) : (
                    <ToolPanel
                        info={
                            <>
                                <p>{t('rounds.infoReturn')}</p>
                                <p>{t('rounds.infoCycle')}</p>
                            </>
                        }
                        title={t('rounds.title')}
                    >
                        <DataTable
                            aria-label={t('rounds.table')}
                            columns={[
                                ...roundColumns(
                                    text,
                                    model !== null &&
                                        model.chanceMissingReason === null,
                                ),
                                actionsColumn,
                            ]}
                            data={[...(model?.rounds ?? [])]}
                            initialSorting={NEWEST_ROUND_FIRST}
                            isLoading={model === null}
                            onRowOpen={(row) => {
                                const round = storedRoundOf(row);
                                if (round !== undefined && !isOutdated) {
                                    startEditing(round);
                                }
                            }}
                            rowId={(row) => row.id}
                            searchSubject={DataTableSubject.Rounds}
                            skeletonRows={PENDING_ROUNDS}
                        />
                        <p className="m-0 text-sm text-muted-foreground">
                            {model === null ? (
                                <PendingSentence
                                    className="w-48"
                                    write={(reason) =>
                                        t('rounds.chanceMissing', { reason })
                                    }
                                />
                            ) : model.chanceMissingReason === null ? (
                                t('rounds.chanceKnown', {
                                    draws: format.number(ROUNDS_CHANCE_DRAWS),
                                })
                            ) : (
                                t('rounds.chanceMissing', {
                                    reason: model.chanceMissingReason,
                                })
                            )}
                        </p>
                    </ToolPanel>
                )}
                {(model === null ||
                    hasPerFirmRows ||
                    model.unassignedRoundCount > 0) && (
                    <ToolPanel
                        contentClassName="gap-3"
                        info={hasPerFirmRows ? t('byFirm.info') : undefined}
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
                                        meta: {
                                            kind: DataTableColumnKind.Number,
                                        },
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
                                        meta: {
                                            kind: DataTableColumnKind.Number,
                                        },
                                    },
                                    {
                                        accessorFn: (row) =>
                                            row.sortValues.mean,
                                        cell: ({ row }) => (
                                            <>
                                                <FigureText
                                                    reason={t(
                                                        'missing.closedRound',
                                                    )}
                                                    text={row.original.mean}
                                                />
                                                {row.original.spread !==
                                                    null && (
                                                    <div className="text-xs text-muted-foreground">
                                                        {row.original.spread}
                                                    </div>
                                                )}
                                            </>
                                        ),
                                        header: t(
                                            'byFirm.columns.meanMultiple',
                                        ),
                                        id: RoundsByFirmColumn.MeanMultiple,
                                        meta: {
                                            kind: DataTableColumnKind.Number,
                                        },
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
                                        meta: {
                                            kind: DataTableColumnKind.Number,
                                        },
                                    },
                                ]}
                                data={[...(model?.perFirm ?? [])]}
                                isLoading={model === null}
                                kind={DataTableKind.Comparison}
                                rowId={(row) => row.key}
                                searchSubject={DataTableSubject.Firms}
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
                {model !== null && model.suggestions.length > 0 && (
                    <SuggestionsCard
                        isDisabled={isOutdated}
                        onAccept={(row) => {
                            setDraft({
                                accountIds: row.memberAccountIds,
                                budgetCents: '',
                                firmValue: row.firmValue,
                                name: roundNameFor(format, row, allNames),
                                openedOn: row.earliestPurchase,
                                round: null,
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
                <Dialog
                    onOpenChange={(isOpen) => {
                        if (!isOpen) setDraft(null);
                    }}
                    open={draft !== null}
                >
                    {draft !== null && (
                        <RoundDialog
                            accounts={accounts}
                            draft={draft}
                            externalFirms={externalFirms}
                            isOutdated={isOutdated}
                            onDone={() => {
                                setDraft(null);
                            }}
                            spentCents={
                                model?.rounds.find(
                                    (row) => row.id === draft.round?.id,
                                )?.sortValues.spentCents ?? 0
                            }
                            takenNames={takenNames}
                        />
                    )}
                </Dialog>
                <Dialog
                    onOpenChange={(isOpen) => {
                        if (!isOpen) setClosing(null);
                    }}
                    open={closing !== null}
                >
                    {closing !== null && (
                        <CloseRoundDialog
                            onDone={() => {
                                setClosing(null);
                            }}
                            round={closing}
                            today={today}
                        />
                    )}
                </Dialog>
            </div>
        </>
    );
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
        winRate: format.exactPercent(model.modeledWinrate),
    };
    return (
        <ToolPanel contentClassName="gap-4" title={t('nextRound.title')}>
            <p className="text-sm text-muted-foreground">
                {model.realizedPassRate === null
                    ? t('nextRound.basis', basis)
                    : t('nextRound.basisWithPassRate', {
                          ...basis,
                          attempts: String(model.realizedPassRate.n),
                          passRate: format.percent(
                              model.realizedPassRate.value,
                          ),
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
            {result !== null && result.recommended === null && (
                <p className="text-sm">{t('nextRound.noRecommendation')}</p>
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
        <div className="flex w-32 flex-col gap-1.5">
            <span>
                <SkeletonText className="w-20" />
            </span>
            <Progress aria-hidden value={0} />
        </div>
    );
}

function roundColumns(
    { format, t }: RoundsText,
    hasChance: boolean,
): DataTableColumn<RoundRow>[] {
    const columns: DataTableColumn<RoundRow>[] = [
        {
            accessorFn: (row) => row.label,
            cell: ({ row: { original: row } }) => (
                <>
                    <div>{row.label}</div>
                    {hasFigure(row.firm) && (
                        <div className="text-xs font-normal text-muted-foreground">
                            {row.firm}
                        </div>
                    )}
                </>
            ),
            header: t('rounds.columns.label'),
            id: RoundColumn.Label,
            meta: { isRowHeader: true, pending: () => <PendingTwoLines /> },
        },
        {
            accessorFn: (row) => row.statusLabel,
            cell: ({ row: { original: row } }) => (
                <StatusBadge
                    tone={
                        row.status === RoundStatus.Closed
                            ? StatusBadgeTone.Quiet
                            : StatusBadgeTone.Neutral
                    }
                >
                    {row.statusLabel}
                </StatusBadge>
            ),
            header: t('rounds.columns.status'),
            id: RoundColumn.Status,
            meta: {
                cardPriority: DataTableCardPriority.Main,
                pending: () => <PendingBadge className="w-14" />,
            },
        },
        {
            accessorFn: (row) => row.openedOn,
            cell: ({ row: { original: row } }) => (
                <>
                    <div>{format.date(row.openedOn)}</div>
                    {row.closedOn !== null && (
                        <div className="text-xs text-muted-foreground">
                            {t('rounds.closedOn', {
                                date: format.date(row.closedOn),
                            })}
                        </div>
                    )}
                </>
            ),
            header: t('rounds.columns.started'),
            id: RoundColumn.Started,
            meta: { kind: DataTableColumnKind.Date },
        },
        {
            accessorFn: (row) => row.sortValues.netCents,
            cell: ({ row }) => <FigureText text={row.original.netCents} />,
            header: t('rounds.columns.net'),
            id: RoundColumn.Net,
            meta: {
                cardPriority: DataTableCardPriority.Main,
                kind: DataTableColumnKind.Number,
            },
        },
        {
            accessorFn: (row) => row.sortValues.payoutsCents,
            cell: ({ row }) => <FigureText text={row.original.payoutsCents} />,
            header: t('rounds.columns.payouts'),
            id: RoundColumn.Payouts,
            meta: { kind: DataTableColumnKind.Number },
        },
        {
            accessorFn: (row) => row.sortValues.spentCents,
            cell: ({ row: { original: row } }) => (
                <div className="flex w-32 flex-col gap-1.5">
                    <span className="whitespace-nowrap tabular-nums">
                        {row.budgetText}
                    </span>
                    {row.budgetPercentUsed !== null && (
                        <Progress
                            aria-label={row.budgetText}
                            value={row.budgetPercentUsed}
                        />
                    )}
                </div>
            ),
            header: t('rounds.columns.budget'),
            id: RoundColumn.Budget,
            meta: {
                cardPriority: DataTableCardPriority.Main,
                pending: () => <PendingBudget />,
            },
        },
        {
            accessorFn: (row) => row.sortValues.toDateMultiple,
            cell: ({ row: { original: row } }) => (
                <>
                    <FigureText
                        reason={t('missing.spend')}
                        text={row.toDateMultiple}
                    />
                    {hasFigure(row.cycleDays) && (
                        <div className="text-xs text-muted-foreground">
                            {t('rounds.inDays', { days: row.cycleDays })}
                        </div>
                    )}
                    {hasFigure(row.realizedMultiple) && (
                        <div className="text-xs text-muted-foreground">
                            {t('rounds.endedMultiple', {
                                multiple: row.realizedMultiple,
                            })}
                        </div>
                    )}
                </>
            ),
            header: t('rounds.columns.toDateMultiple'),
            id: RoundColumn.ToDateMultiple,
            meta: { kind: DataTableColumnKind.Number },
        },
        {
            accessorFn: (row) => row.openMemberCount,
            header: t('rounds.columns.inProgress'),
            id: RoundColumn.InProgress,
            meta: { kind: DataTableColumnKind.Number },
        },
        {
            accessorFn: (row) => row.sortValues.likeThisEndsNetNegative,
            cell: ({ row: { original: row } }) => (
                <>
                    <FigureText text={row.chance} />
                    {row.chanceBasis !== null && (
                        <div className="max-w-32 text-xs whitespace-normal text-muted-foreground">
                            {row.chanceBasis}
                        </div>
                    )}
                </>
            ),
            header: t('rounds.columns.chance'),
            id: RoundColumn.Chance,
            meta: { kind: DataTableColumnKind.Number },
        },
    ];
    return hasChance
        ? columns
        : columns.filter((column) => column.id !== RoundColumn.Chance);
}

function SuggestionsCard({
    isDisabled,
    onAccept,
    suggestions,
}: {
    readonly isDisabled: boolean;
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
                                disabled={isDisabled}
                                onClick={() => {
                                    onAccept(row);
                                }}
                                size="sm"
                                type="button"
                                variant="outline"
                            >
                                <Plus />
                                {t('suggestions.accept')}
                            </Button>
                        </ItemActions>
                    </Item>
                ))}
            </ItemGroup>
        </ToolPanel>
    );
}
