'use client';

import { useQuery } from '@tanstack/react-query';
import { ListOrdered } from 'lucide-react';
import { type ReactNode, useId, useMemo, useState } from 'react';
import { z } from 'zod';

import {
    ObjectiveNotes,
    ObjectiveSelect,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ObjectiveChip';
import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import {
    type FigureColumn,
    figureColumns,
    FigureText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import {
    hasFigure,
    isPendingFigure,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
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
import { InfoNote } from '~/components/InfoNote';
import { useIsPagePending } from '~/components/PendingPage';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { Field, FieldLabel } from '~/components/ui/field';
import InfoPopover from '~/components/ui/info-popover';
import { Select, SelectTrigger } from '~/components/ui/select';
import { SkeletonText } from '~/components/ui/skeleton';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';
import { NextSlotSortKey, PortfolioLedger } from '~/lib/prop-accounts';
import { ALL_JOURNAL_DAYS } from '~/lib/prop-accounts/edge';
import { type SizingObjective } from '~/lib/prop-calculator/advisor';
import { useTRPC } from '~/trpc/react';

import {
    type NextSlotListedFirmGroup,
    type NextSlotModel,
    nextSlotModelOf,
    type NextSlotRankedViewRow,
    nextSlotRequestsOf,
    type NextSlotText,
} from './nextSlotModel';

enum ListedColumn {
    DocumentedNet = 'documented-net',
    Plan = 'plan',
    PlanReason = 'plan-reason',
}

enum RankedColumn {
    Allocatable = 'allocatable',
    BatchLoss = 'batch-loss',
    CreditFree = 'credit-free',
    CycleNet = 'cycle-net',
    DocumentedNet = 'documented-net',
    DocumentedRank = 'documented-rank',
    FreeSlots = 'free-slots',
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

const sortKeySchema = z.enum(NextSlotSortKey);

const SORT_SELECT_ID = 'next-slot-sort';

enum ListedLine {
    Firm = 'firm',
    Plan = 'plan',
}

type ListedLineRow =
    | {
          readonly group: NextSlotListedFirmGroup;
          readonly kind: ListedLine.Firm;
      }
    | { readonly kind: ListedLine.Plan; readonly row: ListedPlanRow };

type ListedPlanRow = NextSlotListedFirmGroup['plans'][number];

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
    return (
        <div className="flex flex-col gap-8">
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
            <Progress model={model} />
            <Section
                id="ranked"
                info={model === null ? undefined : <RankedInfo model={model} />}
                isComputing={model?.isProvisional ?? true}
                title={t('rankedTitle')}
            >
                <RankedTable
                    model={model}
                    onObjectiveChange={setObjective}
                    onSortKeyChange={setSortKey}
                    pickedObjective={objective}
                />
            </Section>
            <ListedSection
                description={t('listed.unverified.description')}
                groups={model?.unverified ?? null}
                id="unverified"
                title={t('listed.unverified.title')}
            />
            <ListedSection
                description={t('listed.refused.description')}
                groups={model?.refused ?? []}
                id="not-rankable"
                title={t('listed.refused.title')}
            />
            <ListedSection
                description={t('listed.pending.description')}
                groups={model?.pending ?? []}
                id="pending"
                title={t('listed.pending.title')}
            />
            <ListedSection
                description={t('listed.excluded.description')}
                groups={model?.excluded ?? []}
                id="excluded"
                title={t('listed.excluded.title')}
            />
        </div>
    );
}

function listedColumnsOf(
    t: NextSlotText['t'],
    toolsT: ToolsText['t'],
    groups: null | readonly NextSlotListedFirmGroup[],
): DataTableColumn<ListedLineRow>[] {
    const plans = (groups ?? []).flatMap((group) => group.plans);
    const hasPlanReason = plans.some((row) => row.reasons.length > 0);
    const hasDocumentedNet =
        groups === null || plans.some((row) => hasFigure(row.documentedNet));
    return [
        {
            cell: listedPlanCell((row) => row.plan),
            header: t('columns.plan'),
            id: ListedColumn.Plan,
            meta: { isRowHeader: true },
        },
        ...(hasDocumentedNet
            ? [
                  {
                      cell: listedPlanCell((row) => (
                          <FigureText
                              reason={toolsT('missingReason.nextSlotNet')}
                              text={row.documentedNet}
                          />
                      )),
                      header: t('columns.documented-net'),
                      id: ListedColumn.DocumentedNet,
                      meta: { align: DataTableAlign.End },
                  },
              ]
            : []),
        ...(hasPlanReason
            ? [
                  {
                      cell: listedPlanCell((row) => (
                          <ReasonList reasons={row.reasons} />
                      )),
                      header: t('columns.plan-reason'),
                      id: ListedColumn.PlanReason,
                  },
              ]
            : []),
    ];
}

function listedLinesOf(
    groups: readonly NextSlotListedFirmGroup[],
): ListedLineRow[] {
    return groups.flatMap((group): ListedLineRow[] => [
        { group, kind: ListedLine.Firm },
        ...group.plans.map((row): ListedLineRow => ({
            kind: ListedLine.Plan,
            row,
        })),
    ]);
}

function listedPlanCell(
    render: (row: ListedPlanRow) => ReactNode,
): DataTableColumn<ListedLineRow>['cell'] {
    return ({ row: { original: line } }) =>
        line.kind === ListedLine.Plan ? render(line.row) : null;
}

function ListedSection({
    description,
    groups,
    id,
    title,
}: {
    readonly description: string;
    readonly groups: null | readonly NextSlotListedFirmGroup[];
    readonly id: string;
    readonly title: string;
}) {
    const { t } = useText('propAccountPages.nextSlot');
    const { t: toolsT } = useText('propTools');
    if (groups?.length === 0) return null;
    const isComputing =
        groups === null ||
        groups.some((group) =>
            group.plans.some((row) => isPendingFigure(row.documentedNet)),
        );
    return (
        <Section
            description={description}
            id={id}
            isComputing={isComputing}
            title={title}
        >
            <DataTable
                columns={listedColumnsOf(t, toolsT, groups)}
                data={listedLinesOf(groups ?? [])}
                isLoading={groups === null}
                kind={DataTableKind.Sequence}
                labelledBy={`next-slot-${id}`}
                rowGroupHeading={(line) =>
                    line.kind === ListedLine.Firm ? (
                        <span className="flex flex-wrap items-center gap-2">
                            {line.group.firm}
                            <Badge>{t('listed.badge')}</Badge>
                            {line.group.reasons.length > 0 && (
                                <InfoPopover
                                    title={t('listed.why', {
                                        firm: line.group.firm,
                                    })}
                                >
                                    <ReasonList reasons={line.group.reasons} />
                                </InfoPopover>
                            )}
                        </span>
                    ) : undefined
                }
                rowId={(line) =>
                    line.kind === ListedLine.Firm
                        ? `firm-${line.group.key}`
                        : line.row.key
                }
            />
        </Section>
    );
}

function PendingObjectiveSelect() {
    const { t } = useText('propTools');
    const selectId = useId();
    return (
        <Field
            className="w-auto max-w-full min-w-0 gap-2"
            orientation="horizontal"
        >
            <FieldLabel htmlFor={selectId}>{t('objective.select')}</FieldLabel>
            <Select disabled>
                <SelectTrigger className="w-auto min-w-0" id={selectId}>
                    <SkeletonText className="w-20" />
                </SelectTrigger>
            </Select>
            <InfoPopover title={t('objective.select')}>
                <SkeletonText />
            </InfoPopover>
        </Field>
    );
}

function Progress({ model }: { readonly model: NextSlotModel | null }) {
    const { t } = useText('propAccountPages.nextSlot');
    if (model !== null && !model.isProvisional) return null;
    return (
        <StatusRow
            detail={t('progress.detail')}
            title={
                model === null ? (
                    <PendingSentence
                        className="w-5"
                        write={(gap) =>
                            t('progress.title', {
                                computed: gap,
                                requested: gap,
                            })
                        }
                    />
                ) : (
                    t('progress.title', {
                        computed: String(model.computed),
                        requested: String(model.requested),
                    })
                )
            }
            tone={StatusTone.Warn}
        />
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
        <div className="flex flex-col gap-2">
            {model.ranked.map((row) => (
                <p key={row.key}>
                    {t('rowAssumptions', {
                        labels: row.labels.join('; '),
                        plan: `${row.firm} ${row.plan}`,
                        sizing: row.sizing,
                    })}
                </p>
            ))}
            <ul
                aria-label={t('assumptions.label')}
                className="flex list-disc flex-col gap-1 pl-5"
            >
                {[...model.assumptions, ...model.disclosures].map(
                    (disclosure, index) => (
                        <li key={index}>{disclosure}</li>
                    ),
                )}
            </ul>
        </div>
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
    onObjectiveChange,
    onSortKeyChange,
    pickedObjective,
}: {
    readonly model: NextSlotModel | null;
    readonly onObjectiveChange: (objective: SizingObjective) => void;
    readonly onSortKeyChange: (sortKey: NextSlotSortKey) => void;
    readonly pickedObjective: null | SizingObjective;
}) {
    const { t } = useText('propAccountPages.nextSlot');
    const { t: toolsT } = useText('propTools');
    const capacityNote = model?.capacityNote ?? null;
    const ranked = model?.ranked ?? [];
    const isLoading =
        model === null || (model.isProvisional && ranked.length === 0);
    const choiceNotes =
        model === null
            ? []
            : [
                  model.objectiveChoiceNote,
                  model.objectiveFallbackNote,
                  model.objectiveNotAppliedNote,
              ].filter((note): note is string => note !== null);
    return (
        <>
            <ObjectiveNotes choiceNotes={choiceNotes} />
            <InfoNote>
                {model?.sortNote ?? t('sort.objective')}
            </InfoNote>
            {model === null && (
                <InfoNote>
                    <PendingSentence
                        className="w-3"
                        write={(gap) =>
                            t('capacity', {
                                limit: gap,
                                remaining: gap,
                                used: gap,
                            })
                        }
                    />
                </InfoNote>
            )}
            {capacityNote !== null && <InfoNote>{capacityNote}</InfoNote>}
            <DataTable
                columns={[
                    ...rankedLeadColumns(t),
                    ...figureColumns(rankedFigureColumns(t, toolsT), ranked, {
                        isLoading,
                    }),
                ]}
                data={[...ranked]}
                emptyState={
                    <EmptyState
                        description={t('emptyDescription')}
                        icon={ListOrdered}
                        size={EmptyStateSize.Compact}
                        title={t('emptyTitle')}
                    />
                }
                headerActions={
                    <>
                        {model === null ? (
                            <PendingObjectiveSelect />
                        ) : (
                            <ObjectiveSelect
                                objective={
                                    pickedObjective ?? model.automaticObjective
                                }
                                onChange={onObjectiveChange}
                            />
                        )}
                        <Field
                            className="w-auto gap-2"
                            orientation="horizontal"
                        >
                            <FieldLabel htmlFor={SORT_SELECT_ID}>
                                {t('controls.rankBy')}
                            </FieldLabel>
                            <SortKeySelect
                                isHourKeyAvailable={
                                    model?.isHourKeyAvailable ?? false
                                }
                                onChange={onSortKeyChange}
                                sortKey={
                                    model?.sortKey ?? NextSlotSortKey.Objective
                                }
                            />
                        </Field>
                    </>
                }
                initialSorting={[{ desc: false, id: RankedColumn.Rank }]}
                isLoading={isLoading}
                kind={DataTableKind.Comparison}
                labelledBy="next-slot-ranked"
                rowId={(row) => row.key}
            />
        </>
    );
}

function ReasonList({ reasons }: { readonly reasons: readonly string[] }) {
    if (reasons.length === 0) return null;
    return (
        <ul className="flex flex-col gap-1 font-normal text-muted-foreground">
            {reasons.map((reason, index) => (
                <li key={index}>{reason}</li>
            ))}
        </ul>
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
    readonly description?: string;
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

function SortKeySelect({
    isHourKeyAvailable,
    onChange,
    sortKey,
}: {
    readonly isHourKeyAvailable: boolean;
    readonly onChange: (sortKey: NextSlotSortKey) => void;
    readonly sortKey: NextSlotSortKey;
}) {
    const { t } = useText('propAccountPages.nextSlot');
    return (
        <ToolbarSelect
            disabled={!isHourKeyAvailable}
            id={SORT_SELECT_ID}
            label={t('controls.rankBy')}
            onValueChange={(value) => {
                const chosen = sortKeySchema.safeParse(value);
                if (chosen.success) onChange(chosen.data);
            }}
            options={[
                {
                    label: t('controls.objective'),
                    value: NextSlotSortKey.Objective,
                },
                {
                    label: t('controls.screenHour'),
                    value: NextSlotSortKey.Hour,
                },
            ]}
            value={sortKey}
        />
    );
}
