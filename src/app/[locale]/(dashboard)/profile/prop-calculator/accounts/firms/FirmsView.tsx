'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Pencil, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import type { propFirmEngagementOutputSchema } from '~/lib/schemas/propRecordOutputs';

import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import {
    nullIfBlank,
    parsedOrIssues,
    UNSET_SELECT_VALUE,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/formParsing';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { PendingBadge } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingBadge';
import { PendingTwoLines } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingTwoLines';
import {
    EngagementsErrorNotice,
    JournalErrorNotice,
    QueryErrorNotice,
    RulebookErrorNotice,
    UnlistedFirmsErrorNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { FormDialog } from '~/components/FormDialog';
import { FormControlField, FormSelectField } from '~/components/FormFields';
import { MissingValue } from '~/components/MissingValue';
import { useIsPagePending } from '~/components/PendingPage';
import { RowActionKind, rowActionsColumn } from '~/components/RowActionsMenu';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableCardPriority,
    DataTableColumnKind,
    DataTableSubject,
} from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import { SkeletonText } from '~/components/ui/skeleton';
import { useSession } from '~/lib/auth/client';
import { errorText } from '~/lib/i18n/ErrorText';
import { Link } from '~/lib/i18n/navigation';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import {
    type ExternalFirmName,
    type FirmColumns,
    FirmEngagementReason,
    firmEngagementReasonLabel,
    FirmEngagementStatus,
    firmEngagementStatusLabel,
    type FirmKey,
    firmKeyId,
    FirmKeyKind,
    firmKeyLabel,
    PortfolioLedger,
    tooFewForRateText,
} from '~/lib/prop-accounts';
import {
    type AccountsText,
    DEFAULT_MIN_RATE_SAMPLES,
} from '~/lib/prop-accounts/core';
import { ALL_JOURNAL_DAYS } from '~/lib/prop-accounts/edge';
import {
    firmEngagementFor,
    type FirmLiveTransferRate,
    type FirmRosterEntry,
    liveTransferUnavailableText,
} from '~/lib/prop-accounts/firms';
import { type SampledEstimate } from '~/lib/prop-accounts/metrics';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import { firmEngagementSetSchema } from '~/lib/schemas/propAccounts';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { firmsModelOf } from './firmsModel';
import { ScaleGateCard } from './ScaleGateCard';

enum FirmRosterColumn {
    Active = 'active',
    Firm = 'firm',
    LastActivity = 'last-activity',
    Lifetime = 'lifetime',
    MovedLive = 'moved-live',
    Status = 'status',
    TransferRate = 'transfer-rate',
}

type FirmEngagementRow = z.infer<typeof propFirmEngagementOutputSchema>;

const EMPTY_EXTERNAL_FIRMS: readonly ExternalFirmName[] = [];
const EMPTY_ENGAGEMENTS: readonly FirmEngagementRow[] = [];
const FIRM_ORDER = [{ desc: false, id: FirmRosterColumn.Firm }];
const PENDING_FIRMS = 5;

const FIRM_REASONS: readonly FirmEngagementReason[] = [
    ...Object.values(FirmEngagementReason).filter(
        (reason) => reason !== FirmEngagementReason.Other,
    ),
    FirmEngagementReason.Other,
];

const firmStatusFormShape = z.object({
    reason: z.union([
        z.enum(FirmEngagementReason),
        z.literal(UNSET_SELECT_VALUE),
    ]),
    sentLiveOn: z.string(),
    sinceOn: z.string(),
    status: z.enum(FirmEngagementStatus),
});

export function FirmsView() {
    const { format, t } = useText('propAccountPages.firms');
    const accountsText = useText('propAccounts');
    const today = useTodayIsoDate();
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
    const externalFirmsQuery = useQuery(
        api.propAccounts.externalFirm.list.queryOptions(),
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

    const externalFirms = externalFirmsQuery.data ?? EMPTY_EXTERNAL_FIRMS;
    const engagements = engagementsQuery.data ?? EMPTY_ENGAGEMENTS;
    const areEngagementsLoading = engagementsQuery.isPending;
    const canEditEngagement =
        !engagementsQuery.isError && !areEngagementsLoading;
    const rulebook = rulebookQuery.data ?? DEFAULT_RULEBOOK;
    const trades = edgeQuery.data?.summary.sampleSize ?? 0;
    const isHeld = useIsPagePending();
    const [editing, setEditing] = useState<FirmRosterEntry | null>(null);

    const model = useMemo(() => {
        if (
            isHeld ||
            session.data?.user.id === undefined ||
            accountsQuery.data === undefined ||
            eventsQuery.data === undefined ||
            feesQuery.data === undefined ||
            payoutsQuery.data === undefined
        ) {
            return null;
        }
        const ledger = PortfolioLedger.fromRows(session.data.user.id, {
            accounts: accountsQuery.data,
            events: eventsQuery.data,
            fees: feesQuery.data,
            firmEngagements: engagements,
            payouts: payoutsQuery.data,
        });
        return firmsModelOf({
            asOf: today,
            ledger,
            thresholds: rulebook.samples,
            trades,
        });
    }, [
        accountsQuery.data,
        engagements,
        eventsQuery.data,
        feesQuery.data,
        isHeld,
        payoutsQuery.data,
        rulebook,
        session.data?.user.id,
        today,
        trades,
    ]);

    const isRosterLoading =
        model === null || areEngagementsLoading || externalFirmsQuery.isPending;

    const hasNoFirms = model?.roster.firms.length === 0;

    if (model === null) {
        const failed = [
            accountsQuery,
            eventsQuery,
            feesQuery,
            payoutsQuery,
        ].find((query) => query.isError);
        if (failed?.error) {
            return <QueryErrorNotice query={failed} title={t('loadFailed')} />;
        }
    }

    return (
        <div className="flex flex-col gap-6">
            <StaleDataNotice
                queries={[
                    accountsQuery,
                    eventsQuery,
                    feesQuery,
                    payoutsQuery,
                    externalFirmsQuery,
                    engagementsQuery,
                    rulebookQuery,
                    edgeQuery,
                ]}
                subject="firms data"
            />
            {engagementsQuery.isError &&
                engagementsQuery.data !== undefined && (
                    <p className="text-xs text-muted-foreground">
                        {t('statusesOutdated')}
                    </p>
                )}
            {externalFirmsQuery.isError &&
                externalFirmsQuery.data === undefined && (
                    <UnlistedFirmsErrorNotice
                        message={externalFirmsQuery.error.message}
                    />
                )}
            {engagementsQuery.isError &&
                engagementsQuery.data === undefined && (
                    <EngagementsErrorNotice
                        message={engagementsQuery.error.message}
                    />
                )}
            {rulebookQuery.isError && rulebookQuery.data === undefined && (
                <RulebookErrorNotice message={rulebookQuery.error.message} />
            )}
            {edgeQuery.isError && edgeQuery.data === undefined && (
                <JournalErrorNotice message={edgeQuery.error.message} />
            )}
            {hasNoFirms ? (
                <EmptyStatePanel
                    action={
                        <Button asChild>
                            <Link href={routes.propCalculator.accounts.new}>
                                <Plus />
                                {t('addAccount')}
                            </Link>
                        </Button>
                    }
                    description={t('emptyDescription')}
                    icon={Building2}
                    title={t('emptyTitle')}
                />
            ) : (
                <ToolPanel title={t('rosterTitle')}>
                    <DataTable
                        columns={[
                            {
                                accessorFn: (entry) =>
                                    firmKeyLabel(
                                        accountsText,
                                        entry.firmKey,
                                        externalFirms,
                                    ),
                                cell: ({ row: { original: entry } }) => (
                                    <>
                                        <div>
                                            {firmKeyLabel(
                                                accountsText,
                                                entry.firmKey,
                                                externalFirms,
                                            )}
                                        </div>
                                        {entry.firstPurchaseOn !== null && (
                                            <div className="text-xs font-normal whitespace-nowrap text-muted-foreground">
                                                {t('cells.firstPurchase', {
                                                    date: format.date(
                                                        entry.firstPurchaseOn,
                                                    ),
                                                })}
                                            </div>
                                        )}
                                    </>
                                ),
                                header: t('columns.firm'),
                                id: FirmRosterColumn.Firm,
                                meta: {
                                    isRowHeader: true,
                                    pending: () => <PendingTwoLines />,
                                },
                            },
                            {
                                accessorFn: (entry) =>
                                    firmEngagementStatusLabel(
                                        accountsText,
                                        firmStatusOf(
                                            firmEngagementFor(
                                                entry.firmKey,
                                                engagements,
                                            ),
                                        ),
                                    ),
                                cell: ({ row: { original: entry } }) => (
                                    <FirmStatusCell
                                        existingEngagement={firmEngagementFor(
                                            entry.firmKey,
                                            engagements,
                                        )}
                                    />
                                ),
                                header: t('columns.status'),
                                id: FirmRosterColumn.Status,
                                meta: {
                                    cardPriority: DataTableCardPriority.Main,
                                    pending: () => <PendingFirmStatus />,
                                },
                            },
                            {
                                accessorFn: (entry) => entry.lifetimeAccounts,
                                cell: ({ row: { original: entry } }) =>
                                    entry.lifetimeAccounts,
                                header: t('columns.lifetime'),
                                id: FirmRosterColumn.Lifetime,
                                meta: {
                                    cardPriority: DataTableCardPriority.Main,
                                    kind: DataTableColumnKind.Number,
                                },
                            },
                            {
                                accessorFn: (entry) => entry.activeAccounts,
                                cell: ({ row: { original: entry } }) =>
                                    entry.activeAccounts,
                                header: t('columns.active'),
                                id: FirmRosterColumn.Active,
                                meta: {
                                    cardPriority: DataTableCardPriority.Main,
                                    kind: DataTableColumnKind.Number,
                                },
                            },
                            {
                                accessorFn: (entry) => entry.movedLiveCount,
                                cell: ({ row: { original: entry } }) =>
                                    entry.movedLiveCount,
                                header: t('columns.movedLive'),
                                id: FirmRosterColumn.MovedLive,
                                meta: {
                                    kind: DataTableColumnKind.Number,
                                },
                            },
                            {
                                accessorFn: (entry) => entry.lastActivityOn,
                                cell: ({ row: { original: entry } }) =>
                                    entry.lastActivityOn === null ? (
                                        <MissingValue
                                            reason={t('missing.lastActivity')}
                                        />
                                    ) : (
                                        format.date(entry.lastActivityOn)
                                    ),
                                header: t('columns.lastActivity'),
                                id: FirmRosterColumn.LastActivity,
                                meta: { kind: DataTableColumnKind.Date },
                            },
                            {
                                accessorFn: (entry) =>
                                    shownRateOf(
                                        accountsText,
                                        transferRateFor(
                                            entry.firmKey,
                                            model?.transferRate.perFirm ?? [],
                                        )?.perPaidPayout ?? null,
                                    ),
                                cell: ({ row: { original: entry } }) => (
                                    <TransferRateCell
                                        transferRate={transferRateFor(
                                            entry.firmKey,
                                            model?.transferRate.perFirm ?? [],
                                        )}
                                    />
                                ),
                                header: t('columns.transferRate'),
                                id: FirmRosterColumn.TransferRate,
                                meta: {
                                    isLongText: true,
                                    pending: () => (
                                        <SkeletonText className="w-20" />
                                    ),
                                },
                            },
                            rowActionsColumn<FirmRosterEntry>({
                                actionsOf: (entry) => [
                                    {
                                        icon: Pencil,
                                        kind: RowActionKind.Select,
                                        label: t('form.changeStatus'),
                                        onSelect: () => {
                                            setEditing(entry);
                                        },
                                    },
                                ],
                                labelOf: (entry) =>
                                    firmKeyLabel(
                                        accountsText,
                                        entry.firmKey,
                                        externalFirms,
                                    ),
                            }),
                        ]}
                        data={[...(model?.roster.firms ?? [])]}
                        initialSorting={FIRM_ORDER}
                        isLoading={isRosterLoading}
                        onRowOpen={setEditing}
                        rowId={(entry) => firmKeyId(entry.firmKey)}
                        searchSubject={DataTableSubject.Firms}
                        skeletonRows={PENDING_FIRMS}
                    />
                    <p className="m-0 text-sm text-muted-foreground">
                        {t('transferRate.minimum', {
                            minimum: String(DEFAULT_MIN_RATE_SAMPLES),
                        })}
                    </p>
                </ToolPanel>
            )}
            {!hasNoFirms && (
                <ScaleGateCard
                    inputs={model?.scaleGateInputs ?? null}
                    scaleGate={
                        rulebookQuery.isPending || edgeQuery.isPending
                            ? null
                            : (model?.scaleGate ?? null)
                    }
                />
            )}
            <Dialog
                onOpenChange={(isOpen) => {
                    if (!isOpen) setEditing(null);
                }}
                open={editing !== null}
            >
                {editing !== null && (
                    <FirmStatusForm
                        canEditEngagement={canEditEngagement}
                        entry={editing}
                        existingEngagement={firmEngagementFor(
                            editing.firmKey,
                            engagements,
                        )}
                        firmLabel={firmKeyLabel(
                            accountsText,
                            editing.firmKey,
                            externalFirms,
                        )}
                        key={String(engagementsQuery.data !== undefined)}
                        onClose={() => {
                            setEditing(null);
                        }}
                        today={today}
                    />
                )}
            </Dialog>
        </div>
    );
}

function firmColumnsFromKey(key: FirmKey): FirmColumns {
    return key.kind === FirmKeyKind.External
        ? { externalFirmId: key.externalFirmId, firmId: null }
        : { externalFirmId: null, firmId: key.firmId };
}

function FirmStatusCell({
    existingEngagement,
}: {
    readonly existingEngagement: FirmEngagementRow | null;
}) {
    const accountsText = useText('propAccounts');
    const { format, t } = useText('propAccountPages.firms');
    const status = firmStatusOf(existingEngagement);
    return (
        <div className="flex flex-col items-start gap-1 table-cards:items-end">
            <StatusBadge
                tone={
                    status === FirmEngagementStatus.Active
                        ? StatusBadgeTone.Neutral
                        : StatusBadgeTone.Quiet
                }
            >
                {firmEngagementStatusLabel(accountsText, status)}
            </StatusBadge>
            {existingEngagement !== null && (
                <span className="text-xs whitespace-nowrap text-muted-foreground">
                    {t('cells.since', {
                        date: format.date(existingEngagement.sinceOn),
                    })}
                </span>
            )}
        </div>
    );
}

function FirmStatusForm({
    canEditEngagement,
    entry,
    existingEngagement,
    firmLabel,
    onClose,
    today,
}: {
    readonly canEditEngagement: boolean;
    readonly entry: FirmRosterEntry;
    readonly existingEngagement: FirmEngagementRow | null;
    readonly firmLabel: string;
    readonly onClose: () => void;
    readonly today: string;
}) {
    const accountsText = useText('propAccounts');
    const { t } = useText('propAccountPages.firms');
    type FirmStatusFormValues = z.infer<typeof firmStatusFormShape>;
    const api = useTRPC();
    const queryClient = useQueryClient();
    const set = useMutation(
        api.propAccounts.firmEngagement.set.mutationOptions(),
    );
    const schema = firmStatusSchema(
        entry.firmKey,
        existingEngagement?.note ?? null,
    );
    const form = useForm<FirmStatusFormValues>({
        defaultValues: {
            reason: existingEngagement?.reason ?? UNSET_SELECT_VALUE,
            sentLiveOn: existingEngagement?.sentLiveOn ?? '',
            sinceOn:
                existingEngagement?.sinceOn ?? entry.firstPurchaseOn ?? today,
            status: firmStatusOf(existingEngagement),
        },
        resolver: zodResolver(schema, undefined, { raw: true }),
    });
    const status = useWatch({ control: form.control, name: 'status' });
    const reason = useWatch({ control: form.control, name: 'reason' });

    const save = async (values: FirmStatusFormValues) => {
        if (!canEditEngagement) return;
        const parsed = schema.safeParse(values);
        if (!parsed.success) return;
        try {
            await set.mutateAsync(parsed.data);
            toast.success(
                t('form.saved', {
                    status: firmEngagementStatusLabel(
                        accountsText,
                        parsed.data.status,
                    ),
                }),
            );
            onClose();
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : t('form.couldNotSave'),
            );
        } finally {
            await queryClient.invalidateQueries(api.propAccounts.pathFilter());
        }
    };

    return (
        <FormDialog
            description={t('form.description')}
            form={form}
            onCancel={onClose}
            onSubmit={save}
            pending={set.isPending || form.formState.isSubmitting}
            submitDisabled={!canEditEngagement}
            submitLabel={t('form.save')}
            title={t('form.title', { firm: firmLabel })}
        >
            <FormSelectField
                control={form.control}
                isDisabled={!canEditEngagement}
                keyOf={(value) => value}
                label={t('form.status')}
                name="status"
                options={Object.values(FirmEngagementStatus).map((value) => ({
                    label: firmEngagementStatusLabel(accountsText, value),
                    value,
                }))}
            />
            {status !== FirmEngagementStatus.Active && (
                <FormSelectField
                    control={form.control}
                    isDisabled={!canEditEngagement}
                    keyOf={(value) => value}
                    label={t('form.reason')}
                    name="reason"
                    options={FIRM_REASONS.map((value) => ({
                        label: firmEngagementReasonLabel(accountsText, value),
                        value,
                    }))}
                    placeholder={t('form.chooseReason')}
                />
            )}
            {status !== FirmEngagementStatus.Active &&
                reason === FirmEngagementReason.SentLive && (
                    <FormControlField
                        control={form.control}
                        isDisabled={!canEditEngagement}
                        label={t('form.sentLiveOn')}
                        name="sentLiveOn"
                    >
                        {({ describedBy, field, id, isInvalid }) => (
                            <IsoDatePicker
                                {...field}
                                aria-describedby={describedBy}
                                aria-invalid={isInvalid}
                                disabled={!canEditEngagement}
                                id={id}
                            />
                        )}
                    </FormControlField>
                )}
            <FormControlField
                control={form.control}
                isDisabled={!canEditEngagement}
                label={t('form.since')}
                name="sinceOn"
            >
                {({ describedBy, field, id, isInvalid }) => (
                    <IsoDatePicker
                        {...field}
                        aria-describedby={describedBy}
                        aria-invalid={isInvalid}
                        disabled={!canEditEngagement}
                        id={id}
                    />
                )}
            </FormControlField>
        </FormDialog>
    );
}

function firmStatusOf(
    engagement: FirmEngagementRow | null,
): FirmEngagementStatus {
    return engagement?.status ?? FirmEngagementStatus.Active;
}

function firmStatusSchema(firmKey: FirmKey, existingNote: null | string) {
    return firmStatusFormShape.transform((values, context) => {
        const status = values.status;
        const isActive = status === FirmEngagementStatus.Active;
        if (!isActive && values.reason === UNSET_SELECT_VALUE) {
            context.addIssue({
                code: 'custom',
                message: errorText('propAccounts.accountPages.reasonRequired'),
                path: ['reason'],
            });
            const { success } = firmEngagementSetSchema.shape.sinceOn.safeParse(
                values.sinceOn,
            );
            if (success) return z.NEVER;
        }
        const reason =
            isActive || values.reason === UNSET_SELECT_VALUE
                ? null
                : values.reason;
        const sentLiveOn =
            reason === FirmEngagementReason.SentLive
                ? nullIfBlank(values.sentLiveOn)
                : null;
        const parsed = firmEngagementSetSchema.safeParse({
            ...firmColumnsFromKey(firmKey),
            note: existingNote,
            reason,
            sentLiveOn,
            sinceOn: values.sinceOn,
            status,
        });
        return parsedOrIssues(parsed, context);
    });
}

function formatRate(
    { format, t }: TextContext<'propAccountPages.firms'>,
    accountsText: AccountsText,
    estimate: SampledEstimate,
): string {
    const tooFew = tooFewForRateText(accountsText, estimate.n);
    if (tooFew !== null) return tooFew;
    const rate = format.percent(estimate.value);
    const sampleSize = String(estimate.n);
    return estimate.interval === null
        ? t('transferRate.estimate', { rate, sampleSize })
        : t('transferRate.estimateWithInterval', {
              lower: format.percent(estimate.interval.lower),
              rate,
              sampleSize,
              upper: format.percent(estimate.interval.upper),
          });
}

function PendingFirmStatus() {
    return (
        <div className="flex flex-col items-start gap-1 table-cards:items-end">
            <PendingBadge className="w-14" />
            <span className="text-xs">
                <SkeletonText className="w-24" />
            </span>
        </div>
    );
}

function shownRateOf(
    accountsText: AccountsText,
    estimate: null | SampledEstimate,
): null | number {
    return estimate === null ||
        tooFewForRateText(accountsText, estimate.n) !== null
        ? null
        : estimate.value;
}

function TransferRateCell({
    transferRate,
}: {
    readonly transferRate: FirmLiveTransferRate | null;
}) {
    const accountsText = useText('propAccounts');
    const text = useText('propAccountPages.firms');
    if (transferRate === null) return <MissingValue />;
    const { t } = text;
    const lines = [
        {
            estimate: transferRate.perPaidPayout,
            label: t('transferRate.perPaidPayout'),
            unavailable: transferRate.perPaidPayoutUnavailable,
        },
        {
            estimate: transferRate.perFundedAccountMonth,
            label: t('transferRate.perFundedAccountMonth'),
            unavailable: transferRate.perFundedAccountMonthUnavailable,
        },
    ].map(({ estimate, label, unavailable }) => ({
        isKnown:
            estimate !== null &&
            tooFewForRateText(accountsText, estimate.n) === null,
        label,
        text:
            estimate === null
                ? unavailable === null
                    ? null
                    : liveTransferUnavailableText(
                          accountsText,
                          unavailable,
                          transferRate,
                      )
                : formatRate(text, accountsText, estimate),
    }));
    if (lines.every((line) => !line.isKnown)) {
        return (
            <MissingValue
                reason={lines
                    .flatMap((line) =>
                        line.text === null
                            ? []
                            : sentenceOf(`${line.label}: ${line.text}`),
                    )
                    .join(' ')}
            />
        );
    }
    return (
        <>
            {lines.map((line) => (
                <div key={line.label}>
                    {line.label}:{' '}
                    {line.isKnown ? (
                        line.text
                    ) : (
                        <MissingValue
                            reason={
                                line.text === null
                                    ? undefined
                                    : sentenceOf(line.text)
                            }
                        />
                    )}
                </div>
            ))}
        </>
    );
}

function transferRateFor(
    firmKey: FirmKey,
    perFirm: readonly FirmLiveTransferRate[],
): FirmLiveTransferRate | null {
    const targetKey = firmKeyId(firmKey);
    return (
        perFirm.find((rate) => firmKeyId(rate.firmKey) === targetKey) ?? null
    );
}
