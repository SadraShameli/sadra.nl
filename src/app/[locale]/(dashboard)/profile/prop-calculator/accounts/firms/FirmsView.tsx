'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Pencil } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import type { propFirmEngagementOutputSchema } from '~/lib/schemas/propRecordOutputs';

import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import {
    nullIfBlank,
    parsedOrIssues,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/formParsing';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { PendingBadge } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingBadge';
import { PendingText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingText';
import {
    EngagementsErrorNotice,
    JournalErrorNotice,
    QueryErrorNotice,
    RulebookErrorNotice,
    UnlistedFirmsErrorNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { FormDialog } from '~/components/FormDialog';
import { MissingValue } from '~/components/MissingValue';
import { useIsPagePending } from '~/components/PendingPage';
import { RowActionKind, rowActionsColumn } from '~/components/RowActionsMenu';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { DataTable, DataTableAlign } from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { SkeletonText } from '~/components/ui/skeleton';
import { useSession } from '~/lib/auth/client';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { localIsoDate } from '~/lib/localDate';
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
import { type ScaleGate, ScaleGateStatus } from '~/lib/prop-accounts/bankroll';
import { type AccountsText } from '~/lib/prop-accounts/core';
import { accountsMessage, accountsPartText } from '~/lib/prop-accounts/core';
import { ALL_JOURNAL_DAYS } from '~/lib/prop-accounts/edge';
import {
    firmEngagementFor,
    type FirmLiveTransferRate,
    type FirmRosterEntry,
    type LiveTransferRateUnavailable,
    liveTransferUnavailableText,
} from '~/lib/prop-accounts/firms';
import { type SampledEstimate } from '~/lib/prop-accounts/metrics';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import { firmEngagementSetSchema } from '~/lib/schemas/propAccounts';
import { useTRPC } from '~/trpc/react';

import { firmsModelOf } from './firmsModel';

enum FirmRosterColumn {
    Active = 'active',
    Firm = 'firm',
    FirstPurchase = 'first-purchase',
    LastActivity = 'last-activity',
    Lifetime = 'lifetime',
    MovedLive = 'moved-live',
    Status = 'status',
    TransferRate = 'transfer-rate',
}

type FirmEngagementRow = z.infer<typeof propFirmEngagementOutputSchema>;

const EMPTY_EXTERNAL_FIRMS: readonly ExternalFirmName[] = [];
const EMPTY_ENGAGEMENTS: readonly FirmEngagementRow[] = [];
const PENDING_CONDITION_LENGTHS = [39, 38, 50, 41] as const;

const firmStatusFormShape = z.object({
    reason: z.enum(FirmEngagementReason),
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
            <ScaleGateCard
                scaleGate={
                    rulebookQuery.isPending || edgeQuery.isPending
                        ? null
                        : (model?.scaleGate ?? null)
                }
            />
            <ToolPanel title={t('rosterTitle')}>
                {model?.roster.firms.length === 0 ? (
                    <EmptyState
                        description={t('emptyDescription')}
                        icon={Building2}
                        size={EmptyStateSize.Compact}
                        title={t('emptyTitle')}
                    />
                ) : (
                    <DataTable
                        columns={[
                            {
                                accessorFn: (entry) =>
                                    firmKeyLabel(
                                        accountsText,
                                        entry.firmKey,
                                        externalFirms,
                                    ),
                                cell: ({ row: { original: entry } }) =>
                                    firmKeyLabel(
                                        accountsText,
                                        entry.firmKey,
                                        externalFirms,
                                    ),
                                header: t('columns.firm'),
                                id: FirmRosterColumn.Firm,
                                meta: { isRowHeader: true },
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
                                        entry={entry}
                                        existingEngagement={firmEngagementFor(
                                            entry.firmKey,
                                            engagements,
                                        )}
                                    />
                                ),
                                header: t('columns.status'),
                                id: FirmRosterColumn.Status,
                            },
                            {
                                accessorFn: (entry) => entry.lifetimeAccounts,
                                cell: ({ row: { original: entry } }) =>
                                    entry.lifetimeAccounts,
                                header: t('columns.lifetime'),
                                id: FirmRosterColumn.Lifetime,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (entry) => entry.activeAccounts,
                                cell: ({ row: { original: entry } }) =>
                                    entry.activeAccounts,
                                header: t('columns.active'),
                                id: FirmRosterColumn.Active,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (entry) => entry.movedLiveCount,
                                cell: ({ row: { original: entry } }) =>
                                    entry.movedLiveCount,
                                header: t('columns.movedLive'),
                                id: FirmRosterColumn.MovedLive,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (entry) => entry.firstPurchaseOn,
                                cell: ({ row: { original: entry } }) =>
                                    entry.firstPurchaseOn === null ? (
                                        <MissingValue
                                            reason={t('missing.firstPurchase')}
                                        />
                                    ) : (
                                        format.date(entry.firstPurchaseOn)
                                    ),
                                header: t('columns.firstPurchase'),
                                id: FirmRosterColumn.FirstPurchase,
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
                                    pending: () => <PendingTransferRate />,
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
                        isLoading={isRosterLoading}
                        rowId={(entry) => firmKeyId(entry.firmKey)}
                    />
                )}
            </ToolPanel>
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
                        key={String(canEditEngagement)}
                        onClose={() => {
                            setEditing(null);
                        }}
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
    entry,
    existingEngagement,
}: {
    readonly entry: FirmRosterEntry;
    readonly existingEngagement: FirmEngagementRow | null;
}) {
    const accountsText = useText('propAccounts');
    const { format, t } = useText('propAccountPages.firms');
    const status = firmStatusOf(existingEngagement);
    const sinceOn = existingEngagement?.sinceOn ?? entry.firstPurchaseOn;
    return (
        <div className="flex flex-wrap items-center gap-2">
            <Badge>{firmEngagementStatusLabel(accountsText, status)}</Badge>
            {sinceOn !== null && (
                <span className="font-mono text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                    {t('cells.since', { date: format.date(sinceOn) })}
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
}: {
    readonly canEditEngagement: boolean;
    readonly entry: FirmRosterEntry;
    readonly existingEngagement: FirmEngagementRow | null;
    readonly firmLabel: string;
    readonly onClose: () => void;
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
            reason: existingEngagement?.reason ?? FirmEngagementReason.Other,
            sentLiveOn: existingEngagement?.sentLiveOn ?? '',
            sinceOn:
                existingEngagement?.sinceOn ??
                entry.firstPurchaseOn ??
                localIsoDate(new Date()),
            status: firmStatusOf(existingEngagement),
        },
        resolver: zodResolver(schema, undefined, { raw: true }),
    });
    const formId = useId();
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
            title={firmLabel}
        >
            <Controller
                control={form.control}
                name="status"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-status`}>
                            {t('form.status')}
                        </FieldLabel>
                        <Select
                            disabled={!canEditEngagement}
                            onValueChange={field.onChange}
                            value={field.value}
                        >
                            <SelectTrigger
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-status`}
                                ref={field.ref}
                            >
                                <SelectValue>
                                    {firmEngagementStatusLabel(
                                        accountsText,
                                        field.value,
                                    )}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {Object.values(FirmEngagementStatus).map(
                                    (value) => (
                                        <SelectItem key={value} value={value}>
                                            {firmEngagementStatusLabel(
                                                accountsText,
                                                value,
                                            )}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            {status !== FirmEngagementStatus.Active && (
                <Controller
                    control={form.control}
                    name="reason"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-reason`}>
                                {t('form.reason')}
                            </FieldLabel>
                            <Select
                                disabled={!canEditEngagement}
                                onValueChange={field.onChange}
                                value={field.value}
                            >
                                <SelectTrigger
                                    aria-invalid={fieldState.invalid}
                                    id={`${formId}-reason`}
                                    ref={field.ref}
                                >
                                    <SelectValue>
                                        {firmEngagementReasonLabel(
                                            accountsText,
                                            field.value,
                                        )}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.values(FirmEngagementReason).map(
                                        (value) => (
                                            <SelectItem
                                                key={value}
                                                value={value}
                                            >
                                                {firmEngagementReasonLabel(
                                                    accountsText,
                                                    value,
                                                )}
                                            </SelectItem>
                                        ),
                                    )}
                                </SelectContent>
                            </Select>
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
            )}
            {status !== FirmEngagementStatus.Active &&
                reason === FirmEngagementReason.SentLive && (
                    <Controller
                        control={form.control}
                        name="sentLiveOn"
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={`${formId}-sentLiveOn`}>
                                    {t('form.sentLiveOn')}
                                </FieldLabel>
                                <IsoDatePicker
                                    aria-invalid={fieldState.invalid}
                                    disabled={!canEditEngagement}
                                    id={`${formId}-sentLiveOn`}
                                    {...field}
                                />
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />
                )}
            <Controller
                control={form.control}
                name="sinceOn"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-sinceOn`}>
                            {t('form.since')}
                        </FieldLabel>
                        <IsoDatePicker
                            aria-invalid={fieldState.invalid}
                            disabled={!canEditEngagement}
                            id={`${formId}-sinceOn`}
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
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
        const reason =
            status === FirmEngagementStatus.Active ? null : values.reason;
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

function PendingTransferRate() {
    return (
        <div>
            <div>
                <SkeletonText className="w-20" />
            </div>
            <div className="text-xs">
                <SkeletonText className="w-16" />
            </div>
        </div>
    );
}

function ScaleGateCard({
    scaleGate,
}: {
    readonly scaleGate: null | ScaleGate;
}) {
    const accountsText = useText('propAccounts');
    const { t } = useText('propAccountPages.firms');
    return (
        <ToolPanel
            actions={
                scaleGate === null ? (
                    <PendingBadge className="w-28" />
                ) : (
                    <Badge>
                        {accountsPartText(
                            accountsText,
                            accountsMessage(`scaleGate.${scaleGate.status}`),
                        )}
                    </Badge>
                )
            }
            title={t('scaleGate.title')}
        >
            {scaleGate === null ? (
                <ul className="list-disc pl-5 text-sm text-muted-foreground">
                    {PENDING_CONDITION_LENGTHS.map((characters) => (
                        <li key={characters}>
                            <PendingText characters={characters} />
                        </li>
                    ))}
                </ul>
            ) : scaleGate.status === ScaleGateStatus.ThresholdsNotSet ? (
                <p className="text-sm text-muted-foreground">
                    {t('scaleGate.thresholdsNotSet')}
                </p>
            ) : scaleGate.unmetConditions.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    {t('scaleGate.allMet')}
                </p>
            ) : (
                <ul className="list-disc pl-5 text-sm text-muted-foreground">
                    {scaleGate.unmetConditions.map((condition) => (
                        <li key={condition}>
                            {t(`scaleGate.unmet.${condition}`)}
                        </li>
                    ))}
                </ul>
            )}
        </ToolPanel>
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
    return (
        <>
            <div>
                <TransferRateLine
                    basis="perPaidPayout"
                    estimate={transferRate?.perPaidPayout ?? null}
                    rate={transferRate}
                    unavailable={transferRate?.perPaidPayoutUnavailable ?? null}
                />
            </div>
            <div className="text-xs text-muted-foreground">
                <TransferRateLine
                    basis="perFundedAccountMonth"
                    estimate={transferRate?.perFundedAccountMonth ?? null}
                    rate={transferRate}
                    unavailable={
                        transferRate?.perFundedAccountMonthUnavailable ?? null
                    }
                />
            </div>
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

function TransferRateLine({
    basis,
    estimate,
    rate,
    unavailable,
}: {
    readonly basis: 'perFundedAccountMonth' | 'perPaidPayout';
    readonly estimate: null | SampledEstimate;
    readonly rate: FirmLiveTransferRate | null;
    readonly unavailable: LiveTransferRateUnavailable | null;
}) {
    const accountsText = useText('propAccounts');
    const text = useText('propAccountPages.firms');
    if (estimate !== null)
        return text.t(`transferRate.${basis}`, {
            estimate: formatRate(text, accountsText, estimate),
        });
    return (
        <MissingValue
            reason={
                rate === null || unavailable === null
                    ? undefined
                    : sentenceOf(
                          liveTransferUnavailableText(
                              accountsText,
                              unavailable,
                              rate,
                          ),
                      )
            }
        />
    );
}
