'use client';

import { useQuery } from '@tanstack/react-query';
import { type ReactNode, useMemo, useState } from 'react';
import { z } from 'zod';

import { ObjectiveNotes } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ObjectiveChip';
import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import { DisclosureTrigger } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/DisclosureTrigger';
import {
    type FigureColumn,
    figureColumns,
    FigureText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { useOverviewWorker } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/useOverviewWorker';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import {
    JournalErrorNotice,
    QueryErrorNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { useIsPagePending } from '~/components/PendingPage';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Collapsible, CollapsibleContent } from '~/components/ui/collapsible';
import {
    DATA_TABLE_PAGE_SIZE,
    DataTable,
    DataTableAlign,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
    DataTableSubject,
} from '~/components/ui/data-table';
import { Field, FieldLabel } from '~/components/ui/field';
import { SkeletonText } from '~/components/ui/skeleton';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';
import {
    NextSlotListingKind,
    NextSlotSortKey,
    PortfolioLedger,
} from '~/lib/prop-accounts';
import { ALL_JOURNAL_DAYS } from '~/lib/prop-accounts/edge';
import { SizingObjective } from '~/lib/prop-calculator/advisor';
import { useTRPC } from '~/trpc/react';

import {
    type NextSlotListedRow,
    type NextSlotModel,
    nextSlotModelOf,
    type NextSlotRankedViewRow,
    nextSlotRequestsOf,
    type NextSlotText,
} from './nextSlotModel';

enum ListedColumn {
    CycleNet = 'cycle-net',
    MonthlyNet = 'documented-net',
    NoPayout = 'no-payout',
    Plan = 'plan',
    Size = 'size',
}

enum RankedColumn {
    Allocatable = 'allocatable',
    BatchLoss = 'batch-loss',
    CreditFree = 'credit-free',
    CycleNet = 'cycle-net',
    DocumentedNet = 'documented-net',
    DocumentedRank = 'documented-rank',
    FreeSlots = 'free-slots',
    Margin = 'margin',
    NoPayout = 'no-payout',
    OptimumBust = 'optimum-bust',
    OptimumNet = 'optimum-net',
    OptimumRank = 'optimum-rank',
    OptimumRequest = 'optimum-request',
    PerScreenHour = 'per-screen-hour',
    Plan = 'plan',
    Rank = 'rank',
    Request = 'request',
}

const objectiveSchema = z.enum(SizingObjective);

const SHORT_ASSUMPTIONS = 2;
const SORT_SELECT_ID = 'next-slot-sort';

export function NextSlotView({ userId }: { readonly userId: string }) {
    const text = useText('propAccountPages.nextSlot');
    const { t } = text;
    const accountsText = useText('propAccounts');
    const engineText = useText('propEngine');
    const api = useTRPC();
    const today = useTodayIsoDate();
    const [objective, setObjective] = useState<null | SizingObjective>(null);
    const [sortKey, setSortKey] = useState(NextSlotSortKey.Objective);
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
    const transfersQuery = useQuery(
        api.propAccounts.bankroll.list.queryOptions(),
    );
    const engagementsQuery = useQuery(
        api.propAccounts.firmEngagement.list.queryOptions(),
    );
    const rulebookQuery = useQuery(
        api.propAccounts.rulebook.get.queryOptions(),
    );
    const edgeQuery = useQuery(
        api.propAccounts.edge.summary.queryOptions(ALL_JOURNAL_DAYS),
    );

    const accounts = accountsQuery.data;
    const events = eventsQuery.data;
    const fees = feesQuery.data;
    const payouts = payoutsQuery.data;
    const transfers = transfersQuery.data;
    const engagements = engagementsQuery.data;
    const rulebook = rulebookQuery.data;

    const isHeld = useIsPagePending();
    const ledger = useMemo(
        () =>
            isHeld ||
            accounts === undefined ||
            events === undefined ||
            fees === undefined ||
            payouts === undefined ||
            transfers === undefined ||
            engagements === undefined
                ? null
                : PortfolioLedger.fromRows(userId, {
                      accounts,
                      events,
                      fees,
                      firmEngagements: engagements,
                      payouts,
                      transfers,
                  }),
        [
            accounts,
            engagements,
            events,
            fees,
            isHeld,
            payouts,
            transfers,
            userId,
        ],
    );
    const requests = useMemo(
        () =>
            ledger === null || rulebook === undefined
                ? []
                : nextSlotRequestsOf(ledger, rulebook, today),
        [ledger, rulebook, today],
    );
    const engine = useOverviewWorker(requests);
    const isJournalPending = edgeQuery.isPending;
    const trades = edgeQuery.data?.summary.sampleSize ?? 0;
    const model = useMemo(
        () =>
            ledger === null || rulebook === undefined || isJournalPending
                ? null
                : nextSlotModelOf(text, accountsText, engineText, {
                      engine,
                      ledger,
                      objective: objective ?? undefined,
                      requests,
                      rulebook,
                      sortKey,
                      today,
                      trades,
                  }),
        [
            text,
            accountsText,
            engineText,
            engine,
            isJournalPending,
            ledger,
            objective,
            requests,
            rulebook,
            sortKey,
            today,
            trades,
        ],
    );

    const required = [
        accountsQuery,
        eventsQuery,
        feesQuery,
        payoutsQuery,
        transfersQuery,
        engagementsQuery,
        rulebookQuery,
    ];
    const failed = required.find(
        (query) => query.isError && query.data === undefined,
    );
    if (failed?.error) {
        return <QueryErrorNotice query={failed} title={t('loadFailed')} />;
    }
    const engineFailure = model?.engineFailure ?? null;
    const isRankingShown = model !== null && hasRanking(model);
    return (
        <div className="flex flex-col gap-6">
            <StaleDataNotice
                queries={[...required, edgeQuery]}
                subject="next slot data"
            />
            {edgeQuery.isError && edgeQuery.data === undefined && (
                <JournalErrorNotice message={edgeQuery.error.message} />
            )}
            {engineFailure !== null && (
                <QueryErrorNotice
                    message={engineFailure}
                    title={t('engineFailed')}
                />
            )}
            <BeforeYouBuy model={model} />
            {model !== null && isRankingShown && (
                <Section
                    id="ranked"
                    info={<RankedInfo model={model} />}
                    isComputing={model.isProvisional}
                    title={t('rankedTitle')}
                >
                    <RankedTable
                        model={model}
                        onSortChange={(choice) => {
                            const chosen = objectiveSchema.safeParse(choice);
                            setObjective(chosen.success ? chosen.data : null);
                            setSortKey(
                                chosen.success
                                    ? NextSlotSortKey.Objective
                                    : NextSlotSortKey.Hour,
                            );
                        }}
                        pickedObjective={objective}
                    />
                </Section>
            )}
            <ListedSection isRankingShown={isRankingShown} model={model} />
        </div>
    );
}

function BeforeYouBuy({ model }: { readonly model: NextSlotModel | null }) {
    const { t } = useText('propAccountPages.nextSlot');
    const isRankingMissing = model === null || !hasRanking(model);
    return (
        <Section id="before" title={t('before.title')}>
            <CapacityRow model={model} />
            {isRankingMissing && (
                <StatusRow
                    detail={t('before.unranked.detail')}
                    title={t('before.unranked.title')}
                    tone={StatusTone.Neutral}
                />
            )}
        </Section>
    );
}

function CapacityRow({ model }: { readonly model: NextSlotModel | null }) {
    const { t } = useText('propAccountPages.nextSlot');
    if (model === null) {
        return (
            <StatusRow
                detail={<SkeletonText className="w-64" />}
                title={<SkeletonText className="w-48" />}
                tone={StatusTone.Neutral}
            />
        );
    }
    const { capacity } = model;
    if (capacity === null) {
        return (
            <StatusRow
                detail={t('before.noCapacity.detail')}
                title={t('before.noCapacity.title')}
                tone={StatusTone.Neutral}
            />
        );
    }
    const figures = {
        limit: String(capacity.limit),
        used: String(capacity.activeUnits),
    };
    return capacity.remaining === 0 ? (
        <StatusRow
            detail={t('before.full.detail', figures)}
            title={t('before.full.title')}
            tone={StatusTone.Warn}
        />
    ) : (
        <StatusRow
            detail={t('before.room.detail', figures)}
            title={t('before.room.title', { count: capacity.remaining })}
            tone={StatusTone.Pass}
        />
    );
}

function EverythingUsed({ model }: { readonly model: NextSlotModel }) {
    const { t } = useText('propAccountPages.nextSlot');
    return (
        <Collapsible>
            <DisclosureTrigger>{t('assumptions.label')}</DisclosureTrigger>
            <CollapsibleContent
                className="data-[state=closed]:hidden"
                forceMount
            >
                <ul className="m-0 flex list-disc flex-col gap-1.5 pt-3 pl-5 text-sm text-ink-muted">
                    {model.ranked.map((row) => (
                        <li key={row.key}>
                            {t('rowAssumptions', {
                                labels: row.labels.join('; '),
                                plan: `${row.firm} ${row.plan}`,
                                sizing: row.sizing,
                            })}
                        </li>
                    ))}
                    {[...model.assumptions, ...model.disclosures].map(
                        (disclosure, index) => (
                            <li key={index}>{disclosure}</li>
                        ),
                    )}
                </ul>
            </CollapsibleContent>
        </Collapsible>
    );
}

function hasRanking({ listed, ranked }: NextSlotModel): boolean {
    return (
        ranked.length > 0 ||
        listed.some(({ kind }) => kind === NextSlotListingKind.Pending)
    );
}

function listedColumnsOf(
    { format, t }: NextSlotText,
    toolsT: ToolsText['t'],
): DataTableColumn<NextSlotListedRow>[] {
    const figure = (
        id:
            | ListedColumn.CycleNet
            | ListedColumn.MonthlyNet
            | ListedColumn.NoPayout,
        figureOf: (row: NextSlotListedRow) => NextSlotListedRow['monthlyNet'],
        cardPriority: DataTableCardPriority,
    ): DataTableColumn<NextSlotListedRow> => ({
        accessorFn: (row) => figureOf(row).value ?? undefined,
        cell: ({ row: { original: row } }) => (
            <FigureText
                reason={toolsT('missingReason.nextSlotNet')}
                text={figureOf(row).text}
            />
        ),
        header: t(`columns.${id}`),
        id,
        meta: { cardPriority, kind: DataTableColumnKind.Number },
    });
    return [
        {
            accessorFn: (row) => `${row.firm} ${row.plan}`,
            cell: ({ row: { original: row } }) => (
                <span className="flex flex-col">
                    {row.firm}
                    <span className="font-normal text-ink-muted">
                        {row.plan}
                    </span>
                </span>
            ),
            header: t('columns.plan'),
            id: ListedColumn.Plan,
            meta: { isLongText: true, isRowHeader: true },
        },
        {
            accessorFn: (row) => row.size,
            cell: ({ row: { original: row } }) =>
                format.compactCurrency(row.size),
            header: t('columns.size'),
            id: ListedColumn.Size,
            meta: {
                cardPriority: DataTableCardPriority.Main,
                kind: DataTableColumnKind.Number,
            },
        },
        figure(
            ListedColumn.MonthlyNet,
            (row) => row.monthlyNet,
            DataTableCardPriority.Main,
        ),
        figure(
            ListedColumn.CycleNet,
            (row) => row.cycleNet,
            DataTableCardPriority.Detail,
        ),
        figure(
            ListedColumn.NoPayout,
            (row) => row.noPayout,
            DataTableCardPriority.Detail,
        ),
    ];
}

function ListedSection({
    isRankingShown,
    model,
}: {
    readonly isRankingShown: boolean;
    readonly model: NextSlotModel | null;
}) {
    const text = useText('propAccountPages.nextSlot');
    const { t } = text;
    const { t: toolsT } = useText('propTools');
    if (model?.listed.length === 0) return null;
    return (
        <Section
            description={
                model === null || model.isProvisional ? (
                    <PendingSentence
                        className="w-5"
                        write={() =>
                            t('progress', {
                                computed: String(model?.computed ?? 0),
                                requested: String(model?.requested ?? 0),
                            })
                        }
                    />
                ) : (
                    t('listed.description')
                )
            }
            id="listed"
            info={
                isRankingShown || model === null ? undefined : (
                    <RankedInfo model={model} />
                )
            }
            title={t(isRankingShown ? 'listed.others' : 'listed.all')}
        >
            <DataTable
                columns={listedColumnsOf(text, toolsT)}
                data={[...(model?.listed ?? [])]}
                initialSorting={[{ desc: true, id: ListedColumn.MonthlyNet }]}
                isLoading={model === null}
                kind={DataTableKind.Comparison}
                labelledBy="next-slot-listed"
                rowId={(row) => row.key}
                rowNote={({ reasons }) =>
                    reasons.length === 0 ? null : (
                        <span className="text-ink-muted">
                            {reasons.join(' ')}
                        </span>
                    )
                }
                searchSubject={DataTableSubject.Plans}
                skeletonRows={DATA_TABLE_PAGE_SIZE}
            />
            {model !== null && <EverythingUsed model={model} />}
        </Section>
    );
}

function rankedFigure(
    t: NextSlotText['t'],
    id: RankedColumn,
    textOf: (row: NextSlotRankedViewRow) => string,
    sortValueOf: (
        ranking: NextSlotRankedViewRow['ranking'],
    ) => null | number | undefined,
    options: {
        readonly isMuted?: boolean;
        readonly missingReason?: string;
    } = {},
): FigureColumn<NextSlotRankedViewRow> {
    return {
        align: DataTableAlign.End,
        className: options.isMuted ? 'text-muted-foreground' : undefined,
        header: t(`columns.${id}`),
        id,
        missingReason: options.missingReason,
        sortValueOf: ({ ranking }) => sortValueOf(ranking),
        textOf,
    };
}

function rankedFigureColumns(
    t: NextSlotText['t'],
    toolsT: ToolsText['t'],
): readonly FigureColumn<NextSlotRankedViewRow>[] {
    return [
        rankedFigure(
            t,
            RankedColumn.DocumentedNet,
            (row) => row.documentedNet,
            ({ figures }) => figures.documented.creditInclusive.value,
        ),
        rankedFigure(
            t,
            RankedColumn.Margin,
            (row) => row.documentedMargin,
            ({ figures }) => figures.documented.creditInclusive.standardError,
            { isMuted: true },
        ),
        rankedFigure(
            t,
            RankedColumn.CreditFree,
            (row) => row.creditFree,
            ({ figures }) => figures.documented.creditFree.value,
            { isMuted: true },
        ),
        rankedFigure(
            t,
            RankedColumn.Request,
            (row) => row.request,
            ({ figures }) => figures.documented.requestSize,
        ),
        rankedFigure(
            t,
            RankedColumn.OptimumNet,
            (row) => row.optimumNet,
            ({ figures }) => figures.optimum?.creditInclusive.value,
            { missingReason: toolsT('missingReason.nextSlotOptimum') },
        ),
        rankedFigure(
            t,
            RankedColumn.OptimumRequest,
            (row) => row.optimumRequest,
            ({ figures }) => figures.optimum?.requestSize,
            { missingReason: toolsT('missingReason.nextSlotOptimum') },
        ),
        rankedFigure(
            t,
            RankedColumn.OptimumBust,
            (row) => row.optimumBust,
            ({ figures }) => figures.optimum?.fundedBustProbability.value,
            { missingReason: toolsT('missingReason.nextSlotOptimum') },
        ),
        rankedFigure(
            t,
            RankedColumn.DocumentedRank,
            (row) => row.documentedRank,
            ({ documentedRank }) => documentedRank,
        ),
        rankedFigure(
            t,
            RankedColumn.OptimumRank,
            (row) => row.optimumRank,
            ({ optimumRank }) => optimumRank,
            { missingReason: toolsT('missingReason.nextSlotOptimum') },
        ),
        rankedFigure(
            t,
            RankedColumn.CycleNet,
            (row) => row.cycleNet,
            ({ figures }) => figures.cycleNet.value,
        ),
        rankedFigure(
            t,
            RankedColumn.NoPayout,
            (row) => row.noPayout,
            ({ figures }) => figures.noPayoutProbability,
            { missingReason: toolsT('missingReason.engine') },
        ),
        rankedFigure(
            t,
            RankedColumn.BatchLoss,
            (row) => row.batchLoss,
            ({ figures }) => figures.batchLossProbability,
            { missingReason: toolsT('missingReason.nextSlotBatchLoss') },
        ),
        rankedFigure(
            t,
            RankedColumn.PerScreenHour,
            (row) => row.perScreenHour,
            ({ figures }) => figures.netPerScreenHour,
            { missingReason: toolsT('missingReason.nextSlotScreenHour') },
        ),
        rankedFigure(
            t,
            RankedColumn.FreeSlots,
            (row) => row.freeSlots,
            ({ freeSlots }) => freeSlots,
        ),
        rankedFigure(
            t,
            RankedColumn.Allocatable,
            (row) => row.allocatable,
            ({ allocatableSlots }) => allocatableSlots,
        ),
    ];
}

function RankedInfo({ model }: { readonly model: NextSlotModel }) {
    const { t } = useText('propAccountPages.nextSlot');
    return (
        <>
            {model.assumptions.slice(0, SHORT_ASSUMPTIONS).map((assumption) => (
                <p key={assumption}>{assumption}</p>
            ))}
            <p>{t('assumptions.belowTable')}</p>
        </>
    );
}

function rankedLeadColumns(
    t: NextSlotText['t'],
): DataTableColumn<NextSlotRankedViewRow>[] {
    return [
        {
            accessorFn: (row) => row.ranking.rank,
            cell: ({ row: { original: row } }) => (
                <span className="tabular-nums">{row.rank}</span>
            ),
            header: t('columns.rank'),
            id: RankedColumn.Rank,
        },
        {
            accessorFn: (row) => `${row.firm} ${row.plan}`,
            cell: ({ row: { original: row } }) => (
                <>
                    {row.firm} {row.plan}
                    {rankedNotesOf(row).map((note, index) => (
                        <WarningNote className="flex text-xs" key={index}>
                            {note}
                        </WarningNote>
                    ))}
                    {row.liveTransferNotes.length > 0 && (
                        <ul
                            aria-label={t('transferNotes')}
                            className="mt-1 flex flex-col gap-1 text-xs text-muted-foreground"
                        >
                            {row.liveTransferNotes.map((note, index) => (
                                <li key={index}>{note}</li>
                            ))}
                        </ul>
                    )}
                </>
            ),
            header: t('columns.plan'),
            id: RankedColumn.Plan,
            meta: { isRowHeader: true },
        },
    ];
}

function rankedNotesOf(row: NextSlotRankedViewRow): readonly string[] {
    return [
        row.policySensitiveNote,
        row.optimumNote,
        row.minimumNote,
        row.nonPositiveNote,
        row.scaleNote,
        row.capacityNote,
        ...row.notes,
    ].filter((note): note is string => note !== null);
}

function RankedTable({
    model,
    onSortChange,
    pickedObjective,
}: {
    readonly model: NextSlotModel;
    readonly onSortChange: (choice: string) => void;
    readonly pickedObjective: null | SizingObjective;
}) {
    const { t } = useText('propAccountPages.nextSlot');
    const { t: toolsT } = useText('propTools');
    const engineText = useText('propEngine');
    const { ranked } = model;
    const isLoading = model.isProvisional && ranked.length === 0;
    const choiceNotes = [
        model.objectiveChoiceNote,
        model.objectiveFallbackNote,
        model.objectiveNotAppliedNote,
        model.isHourKeyAvailable ? null : t('needsHours'),
    ].filter((note): note is string => note !== null);
    return (
        <>
            <ObjectiveNotes choiceNotes={choiceNotes} />
            <DataTable
                areFiltersPermanent
                columns={[
                    ...rankedLeadColumns(t),
                    ...figureColumns(rankedFigureColumns(t, toolsT), ranked, {
                        isLoading,
                    }),
                ]}
                data={[...ranked]}
                headerActions={
                    <Field className="gap-2 md:w-auto md:flex-row md:items-center">
                        <FieldLabel htmlFor={SORT_SELECT_ID}>
                            {t('rankBy')}
                        </FieldLabel>
                        <ToolbarSelect
                            className="max-md:w-full max-md:max-w-none"
                            id={SORT_SELECT_ID}
                            label={t('rankBy')}
                            onValueChange={onSortChange}
                            options={[
                                ...Object.values(SizingObjective).map(
                                    (option) => ({
                                        label: engineText.t(
                                            `advisor.objective.label.${option}`,
                                        ),
                                        value: option,
                                    }),
                                ),
                                ...(model.isHourKeyAvailable
                                    ? [
                                          {
                                              label: t(
                                                  'columns.per-screen-hour',
                                              ),
                                              value: NextSlotSortKey.Hour,
                                          },
                                      ]
                                    : []),
                            ]}
                            value={
                                model.sortKey === NextSlotSortKey.Hour
                                    ? NextSlotSortKey.Hour
                                    : (pickedObjective ??
                                      model.automaticObjective)
                            }
                        />
                    </Field>
                }
                initialSorting={[{ desc: false, id: RankedColumn.Rank }]}
                isLoading={isLoading}
                kind={DataTableKind.Comparison}
                labelledBy="next-slot-ranked"
                rowId={(row) => row.key}
                searchSubject={DataTableSubject.Plans}
            />
        </>
    );
}

function Section({
    children,
    description,
    id,
    info,
    isComputing = false,
    title,
}: {
    readonly children: ReactNode;
    readonly description?: ReactNode;
    readonly id: string;
    readonly info?: ReactNode;
    readonly isComputing?: boolean;
    readonly title: string;
}) {
    return (
        <section aria-labelledby={`next-slot-${id}`}>
            <ToolPanel
                description={description}
                info={info}
                isComputing={isComputing}
                title={title}
                titleId={`next-slot-${id}`}
            >
                {children}
            </ToolPanel>
        </section>
    );
}
