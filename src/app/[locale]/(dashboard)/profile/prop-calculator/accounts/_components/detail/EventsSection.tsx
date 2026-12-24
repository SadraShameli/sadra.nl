'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { History } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import {
    useFollowToday,
    useTodayIsoDate,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import {
    ACCOUNT_LIST_INPUT,
    type AccountListAccount,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import { accountEventKindLabel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { InfoNote } from '~/components/InfoNote';
import { type LoadedQuery } from '~/components/LoadedContent';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { CheckboxCard } from '~/components/ToggleCard';
import { Button } from '~/components/ui/button';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '~/components/ui/field';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { SkeletonText } from '~/components/ui/skeleton';
import { Textarea } from '~/components/ui/textarea';
import { errorText } from '~/lib/i18n/ErrorText';
import { useText } from '~/lib/i18n/useText';
import {
    AccountEventKind,
    type AccountLifecycleState,
    AccountTracking,
    BustCause,
    bustCauseLabel,
    type ExternalFirmName,
    FirmEngagementReason,
    FirmEngagementStatus,
    firmKeyLabel,
    firmKeyOf,
    type PlanLifecycleFacts,
} from '~/lib/prop-accounts';
import { type FirmId, parseFirmId } from '~/lib/prop-calculator';
import { eventRecordSchema } from '~/lib/schemas/propAccounts';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { isListPending, type ListQuery, ListQueryStatus } from './DetailParts';
import {
    type EventOption,
    eventOptions,
    type EventPreview,
    type EventPreviewer,
    NO_EVENT_PREVIEW,
} from './eventOptions';
import { nullIfBlank, parsedOrIssues, UNSET_SELECT_VALUE } from './formParsing';
import { liveExclusivityPreviewOf } from './liveExclusivityPreview';

type AccountFirmColumns = Pick<
    RouterOutputs['propAccounts']['account']['get'],
    'externalFirmId' | 'firmId'
>;

type EngagementFirmColumns =
    | { readonly externalFirmId: null; readonly firmId: FirmId }
    | { readonly externalFirmId: string; readonly firmId: null };

type EventRow =
    RouterOutputs['propAccounts']['event']['listForAccount'][number];

const PENDING_EVENT_WIDTHS = ['w-32', 'w-24', 'w-28'] as const;

const eventFormShape = z.object({
    bustCause: z.enum(BustCause),
    kind: z.union([z.enum(AccountEventKind), z.literal(UNSET_SELECT_VALUE)]),
    note: z.string(),
    occurredOn: z.string(),
});

export function EventsSection({
    accountId,
    onFailure,
    plan,
    preview = NO_EVENT_PREVIEW,
    query,
    state,
    tracking,
}: {
    readonly accountId: string;
    readonly onFailure: (error: unknown) => void;
    readonly plan: null | PlanLifecycleFacts;
    readonly preview?: EventPreviewer;
    readonly query: ListQuery<EventRow>;
    readonly state: AccountLifecycleState;
    readonly tracking: AccountTracking;
}) {
    const { format, t } = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const options =
        plan === null ? [] : eventOptions(accountsText, plan, state);
    const rows = query.data;
    const accountQuery = useQuery(
        api.propAccounts.account.get.queryOptions({
            id: accountId,
        }),
    );
    const externalFirmsQuery = useQuery(
        api.propAccounts.externalFirm.list.queryOptions(),
    );
    const accountsQuery = useQuery(
        api.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
    );
    const firmColumns = firmColumnsOf(accountQuery.data);
    const externalFirms = externalFirmsQuery.data ?? [];
    const [movedLiveOn, setMovedLiveOn] = useState<null | string>(null);
    return (
        <>
            <ListQueryStatus query={query} subject="account events" />
            {rows?.length === 0 && (
                <EmptyState
                    icon={History}
                    size={EmptyStateSize.Compact}
                    title={t('ledgerRecords.events.empty')}
                />
            )}
            {isListPending(query) && (
                <ol className="flex flex-col gap-2 text-sm">
                    {PENDING_EVENT_WIDTHS.map((width) => (
                        <li className="flex flex-col" key={width}>
                            <span>
                                <SkeletonText className="w-20" />{' '}
                                <SkeletonText className={width} />
                            </span>
                        </li>
                    ))}
                </ol>
            )}
            {rows !== undefined && rows.length > 0 && (
                <ol className="flex flex-col gap-2 text-sm">
                    {rows.map((row) => (
                        <li className="flex flex-col" key={row.id}>
                            <span>
                                <span className="tabular-nums">
                                    {format.date(row.occurredOn)}
                                </span>{' '}
                                <span className="font-medium">
                                    {accountEventKindLabel(
                                        accountsText,
                                        row.kind,
                                    )}
                                </span>
                            </span>
                            {row.detail.changes.map((change) => (
                                <span
                                    className="text-xs text-muted-foreground"
                                    key={change.field}
                                >
                                    {t('ledgerRecords.events.change', {
                                        field: change.field,
                                        from: String(change.from),
                                        to: String(change.to),
                                    })}
                                </span>
                            ))}
                            {row.detail.note !== null && (
                                <span className="text-xs whitespace-pre-line text-muted-foreground">
                                    {row.detail.note}
                                </span>
                            )}
                        </li>
                    ))}
                </ol>
            )}
            {plan !== null && tracking === AccountTracking.LedgerOnly && (
                <p className="text-sm text-muted-foreground">
                    {t('ledgerRecords.events.ledgerOnly')}
                </p>
            )}
            {plan === null && (
                <p className="text-sm text-muted-foreground">
                    {t('ledgerRecords.events.planUnreadable')}
                </p>
            )}
            {plan !== null && options.length === 0 && (
                <EmptyState
                    size={EmptyStateSize.Compact}
                    title={t('ledgerRecords.events.noneApply')}
                />
            )}
            {options.length > 0 && (
                <EventForm
                    accountId={accountId}
                    accountsQuery={accountsQuery}
                    key={options.map((option) => option.kind).join(',')}
                    onFailure={onFailure}
                    onRecorded={(kind, occurredOn) => {
                        setMovedLiveOn(
                            kind === AccountEventKind.MovedLive
                                ? occurredOn
                                : null,
                        );
                    }}
                    options={options}
                    preview={preview}
                />
            )}
            {movedLiveOn !== null && firmColumns !== null && (
                <MovedLiveSuggestion
                    externalFirms={externalFirms}
                    firmColumns={firmColumns}
                    onDismiss={() => {
                        setMovedLiveOn(null);
                    }}
                    sentLiveOn={movedLiveOn}
                />
            )}
        </>
    );
}

function EventForm({
    accountId,
    accountsQuery,
    onFailure,
    onRecorded,
    options,
    preview,
}: {
    readonly accountId: string;
    readonly accountsQuery: LoadedQuery & {
        readonly data: readonly AccountListAccount[] | undefined;
    };
    readonly onFailure: (error: unknown) => void;
    readonly onRecorded: (kind: AccountEventKind, occurredOn: string) => void;
    readonly options: readonly EventOption[];
    readonly preview: EventPreviewer;
}) {
    const text = useText('propAccountDetail');
    const { t } = text;
    const tCommon = useTranslations('common.actions');
    const accountsText = useText('propAccounts');
    type EventFormValues = z.input<typeof eventFormShape>;
    const api = useTRPC();
    const queryClient = useQueryClient();
    const record = useMutation(api.propAccounts.event.record.mutationOptions());
    const schema = eventFormSchema(accountId);
    const today = useTodayIsoDate();
    const form = useForm<EventFormValues>({
        defaultValues: {
            bustCause: BustCause.Unknown,
            kind: UNSET_SELECT_VALUE,
            note: '',
            occurredOn: today,
        },
        resolver: zodResolver(schema, undefined, { raw: true }),
    });
    const formId = useId();
    useFollowToday({
        isEnabled: true,
        read: () => form.getValues('occurredOn'),
        today,
        write: (day) => {
            form.resetField('occurredOn', { defaultValue: day });
        },
    });
    const kind = useWatch({ control: form.control, name: 'kind' });
    const isBusted = kind === AccountEventKind.Busted;
    const selected = options.find((option) => option.kind === kind);
    const draft = schema.safeParse(useWatch({ control: form.control }));
    const shown = draft.success ? preview(draft.data) : null;
    const shownKey = shown === null ? null : previewKey(shown);
    const [confirmedKey, setConfirmedKey] = useState<null | string>(null);
    const confirmId = useId();
    const isConfirmed = shownKey !== null && confirmedKey === shownKey;
    const isAwaitingConfirmation =
        shown?.requiresConfirmation === true && !isConfirmed;
    const isMovedLive = kind === AccountEventKind.MovedLive;
    const accounts = accountsQuery.data;
    const isAwaitingAccounts =
        isMovedLive && accounts === undefined && !accountsQuery.isError;
    const isAccountListOutdated = isMovedLive && accountsQuery.isError;
    const exclusivity = useMemo(
        () =>
            isMovedLive && accounts !== undefined
                ? liveExclusivityPreviewOf(text, accounts, accountId)
                : null,
        [accountId, accounts, isMovedLive, text],
    );
    const exclusivityKey =
        exclusivity === null ? null : exclusivity.confirmedAccountIds.join(',');
    const [suspendedKey, setSuspendedKey] = useState<null | string>(null);
    const suspendId = useId();
    const suspendedIds =
        exclusivity !== null &&
        exclusivityKey !== '' &&
        suspendedKey === exclusivityKey
            ? exclusivity.confirmedAccountIds
            : [];
    const isAwaitingSuspensions =
        exclusivity !== null &&
        exclusivity.confirmedAccountIds.length > 0 &&
        suspendedIds.length === 0;

    const save = async (values: EventFormValues) => {
        const parsed = schema.safeParse(values);
        if (
            isAwaitingConfirmation ||
            isAwaitingAccounts ||
            isAccountListOutdated ||
            isAwaitingSuspensions ||
            !parsed.success
        ) {
            return;
        }
        try {
            await record.mutateAsync(
                suspendedIds.length > 0
                    ? {
                          ...parsed.data,
                          confirmedExclusivityAccountIds: [...suspendedIds],
                      }
                    : parsed.data,
            );
            toast.success(
                t('ledgerRecords.events.recorded', {
                    event: accountEventKindLabel(
                        accountsText,
                        parsed.data.kind,
                    ),
                }),
            );
            setConfirmedKey(null);
            setSuspendedKey(null);
            onRecorded(parsed.data.kind, parsed.data.occurredOn);
            form.reset({
                bustCause: BustCause.Unknown,
                kind: UNSET_SELECT_VALUE,
                note: '',
                occurredOn: today,
            });
        } catch (error) {
            onFailure(error);
        } finally {
            await queryClient.invalidateQueries(api.propAccounts.pathFilter());
        }
    };

    return (
        <form
            aria-label={t('ledgerRecords.events.formLabel')}
            className="grid gap-4 md:grid-cols-2"
            noValidate
            onSubmit={(event) => {
                void form.handleSubmit(save)(event);
            }}
        >
            <Controller
                control={form.control}
                name="kind"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-kind`}>
                            {t('ledgerRecords.events.event')}
                        </FieldLabel>
                        <Select
                            onValueChange={(next) => {
                                const nextKind = z
                                    .enum(AccountEventKind)
                                    .safeParse(next).data;
                                const option = options.find(
                                    (candidate) => candidate.kind === nextKind,
                                );
                                if (option !== undefined) {
                                    field.onChange(option.kind);
                                }
                            }}
                            value={field.value}
                        >
                            <SelectTrigger
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-kind`}
                                ref={field.ref}
                            >
                                <SelectValue
                                    placeholder={t(
                                        'ledgerRecords.events.choose',
                                    )}
                                >
                                    {
                                        options.find(
                                            (option) =>
                                                option.kind === field.value,
                                        )?.label
                                    }
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {options.map((option) => (
                                    <SelectItem
                                        key={option.kind}
                                        value={option.kind}
                                    >
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FieldDescription>
                            {t('ledgerRecords.events.eventHint')}
                        </FieldDescription>
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            {isBusted && (
                <Controller
                    control={form.control}
                    name="bustCause"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-bustCause`}>
                                {t('ledgerRecords.events.bustCause')}
                            </FieldLabel>
                            <Select
                                onValueChange={(next) => {
                                    const parsed = z
                                        .enum(BustCause)
                                        .safeParse(next).data;
                                    if (parsed !== undefined) {
                                        field.onChange(parsed);
                                    }
                                }}
                                value={field.value}
                            >
                                <SelectTrigger
                                    aria-invalid={fieldState.invalid}
                                    id={`${formId}-bustCause`}
                                    ref={field.ref}
                                >
                                    <SelectValue>
                                        {bustCauseLabel(
                                            accountsText,
                                            field.value,
                                        )}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.values(BustCause).map((cause) => (
                                        <SelectItem key={cause} value={cause}>
                                            {bustCauseLabel(
                                                accountsText,
                                                cause,
                                            )}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
            )}
            <Controller
                control={form.control}
                name="occurredOn"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-occurredOn`}>
                            {t('ledgerRecords.date')}
                        </FieldLabel>
                        <IsoDatePicker
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-occurredOn`}
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <Controller
                control={form.control}
                name="note"
                render={({ field, fieldState }) => (
                    <Field
                        className="md:col-span-2"
                        data-invalid={fieldState.invalid}
                    >
                        <FieldLabel htmlFor={`${formId}-note`}>
                            {t('ledgerRecords.note')}
                        </FieldLabel>
                        <Textarea
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-note`}
                            rows={2}
                            {...field}
                        />
                        {selected?.requiresNote === true && (
                            <FieldDescription>
                                {t('ledgerRecords.events.reversalNote')}
                            </FieldDescription>
                        )}
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            {shown !== null && (
                <StatusRow
                    className="md:col-span-2"
                    detail={<LineSpans lines={shown.lines} />}
                    title={shown.title}
                    tone={
                        shown.requiresConfirmation
                            ? StatusTone.Warn
                            : StatusTone.Neutral
                    }
                />
            )}
            {isAwaitingAccounts && (
                <InfoNote className="md:col-span-2">
                    {t('ledgerRecords.events.affectedLoading')}
                </InfoNote>
            )}
            {isAccountListOutdated && (
                <QueryErrorNotice
                    actions={
                        <Button
                            className="mt-2"
                            onClick={() => void accountsQuery.refetch()}
                            size="sm"
                            type="button"
                            variant="outline"
                        >
                            {tCommon('tryAgain')}
                        </Button>
                    }
                    className="md:col-span-2"
                    message={t(
                        accounts === undefined
                            ? 'ledgerRecords.events.affectedUnavailable'
                            : 'ledgerRecords.events.affectedOutdated',
                    )}
                    title={t(
                        accounts === undefined
                            ? 'ledgerRecords.events.affectedUnavailableTitle'
                            : 'ledgerRecords.events.affectedOutdatedTitle',
                    )}
                />
            )}
            {exclusivity !== null && (
                <StatusRow
                    className="md:col-span-2"
                    detail={<LineSpans lines={exclusivity.lines} />}
                    title={exclusivity.title}
                    tone={
                        exclusivity.effects.length === 0
                            ? StatusTone.Neutral
                            : StatusTone.Warn
                    }
                />
            )}
            {exclusivity !== null &&
                exclusivity.confirmedAccountIds.length > 0 && (
                    <CheckboxCard
                        checked={suspendedIds.length > 0}
                        className="md:col-span-2"
                        id={suspendId}
                        label={t('ledgerRecords.events.suspend')}
                        onCheckedChange={(isChecked) => {
                            setSuspendedKey(isChecked ? exclusivityKey : null);
                        }}
                    />
                )}
            {isAwaitingSuspensions && (
                <p className="text-sm text-muted-foreground md:col-span-2">
                    {t('ledgerRecords.events.suspendRequired')}
                </p>
            )}
            {shown?.requiresConfirmation === true && (
                <CheckboxCard
                    checked={isConfirmed}
                    className="md:col-span-2"
                    id={confirmId}
                    label={t('ledgerRecords.events.confirmRead')}
                    onCheckedChange={(isChecked) => {
                        setConfirmedKey(isChecked ? shownKey : null);
                    }}
                />
            )}
            <div className="md:col-span-2">
                <Button
                    disabled={
                        record.isPending ||
                        isAwaitingConfirmation ||
                        isAwaitingAccounts ||
                        isAccountListOutdated ||
                        isAwaitingSuspensions
                    }
                    type="submit"
                >
                    {t('ledgerRecords.events.record')}
                </Button>
            </div>
        </form>
    );
}

function eventFormSchema(accountId: string) {
    return eventFormShape.transform((values, context) => {
        if (values.kind === UNSET_SELECT_VALUE) {
            context.addIssue({
                code: 'custom',
                message: errorText('propAccounts.form.eventKind'),
                path: ['kind'],
            });
            return z.NEVER;
        }
        const parsed = eventRecordSchema.safeParse({
            accountId,
            bustCause:
                values.kind === AccountEventKind.Busted
                    ? values.bustCause
                    : undefined,
            kind: values.kind,
            note: nullIfBlank(values.note),
            occurredOn: values.occurredOn,
        });
        return parsedOrIssues(parsed, context);
    });
}

function firmColumnsOf(
    data: AccountFirmColumns | undefined,
): EngagementFirmColumns | null {
    if (data === undefined) return null;
    const { externalFirmId, firmId } = data;
    if (firmId !== null && externalFirmId === null) {
        const parsed = parseFirmId(firmId);
        return parsed === undefined
            ? null
            : { externalFirmId: null, firmId: parsed };
    }
    return externalFirmId !== null && firmId === null
        ? { externalFirmId, firmId: null }
        : null;
}

function LineSpans({ lines }: { readonly lines: readonly string[] }) {
    return lines.map((line, index) => (
        <span className="block" key={String(index)}>
            {line}
        </span>
    ));
}

function MovedLiveSuggestion({
    externalFirms,
    firmColumns,
    onDismiss,
    sentLiveOn,
}: {
    readonly externalFirms: readonly ExternalFirmName[];
    readonly firmColumns: EngagementFirmColumns;
    readonly onDismiss: () => void;
    readonly sentLiveOn: string;
}) {
    const { t } = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const firmLabel = firmKeyLabel(
        accountsText,
        firmKeyOf(firmColumns),
        externalFirms,
    );
    const engagementMutation = useMutation(
        api.propAccounts.firmEngagement.set.mutationOptions({
            onError: (error) => {
                toast.error(error.message);
            },
            onSuccess: () => {
                toast.success(
                    t('ledgerRecords.events.sentLive.done', {
                        firm: firmLabel,
                    }),
                );
                onDismiss();
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );

    return (
        <StatusRow
            actions={
                <>
                    <Button
                        disabled={engagementMutation.isPending}
                        onClick={() => {
                            engagementMutation.mutate({
                                ...firmColumns,
                                note: null,
                                reason: FirmEngagementReason.SentLive,
                                sentLiveOn,
                                sinceOn: sentLiveOn,
                                status: FirmEngagementStatus.Retired,
                            });
                        }}
                        size="sm"
                        type="button"
                    >
                        {t('ledgerRecords.events.sentLive.mark', {
                            firm: firmLabel,
                        })}
                    </Button>
                    <Button
                        onClick={onDismiss}
                        size="sm"
                        type="button"
                        variant="ghost"
                    >
                        {t('ledgerRecords.events.sentLive.notNow')}
                    </Button>
                </>
            }
            className="mt-4"
            detail={t('ledgerRecords.events.sentLive.detail', {
                firm: firmLabel,
            })}
            title={t('ledgerRecords.events.sentLive.title', {
                firm: firmLabel,
            })}
            tone={StatusTone.Neutral}
        />
    );
}

function previewKey(preview: EventPreview): string {
    return [preview.title, ...preview.lines].join('\n');
}
