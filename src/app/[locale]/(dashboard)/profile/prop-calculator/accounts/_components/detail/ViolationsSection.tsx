'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react';
import { useId } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import {
    useFollowToday,
    useTodayIsoDate,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { FormDialog } from '~/components/FormDialog';
import { LoadNotice } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import {
    deleteRowAction,
    editRowAction,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { MoneyInput } from '~/components/TypedNumberInput';
import {
    DataTable,
    DataTableCardPriority,
    DataTableColumnKind,
    DataTableSubject,
} from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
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
import { Textarea } from '~/components/ui/textarea';
import { TypedNumberUnit } from '~/lib/i18n/typedNumber';
import { useText } from '~/lib/i18n/useText';
import {
    RuleViolationKind,
    ruleViolationKindLabel,
    usdCentsText,
} from '~/lib/prop-accounts';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import {
    AddRecordButton,
    DetailSection,
    hasListRows,
    isListPending,
    type ListQuery,
    ListQueryStatus,
    withoutEmptyColumns,
} from './DetailParts';
import { UNSET_SELECT_VALUE } from './formParsing';
import { SaveFailureNotice } from './SaveFailureNotice';
import { useRecordDialog } from './useRecordDialog';
import { useSaveFailure } from './useSaveFailure';
import {
    emptyViolationFormValues,
    NO_LINKED_DECISION,
    violationEditFormValues,
    violationFormSchema,
    type ViolationFormValues,
} from './violationForm';

enum ViolationsSectionColumn {
    Cost = 'cost',
    Date = 'date',
    Kind = 'kind',
    LinkedDecision = 'linked-decision',
    Note = 'note',
}

const NEWEST_FIRST = [{ desc: true, id: ViolationsSectionColumn.Date }];

export type ViolationDecisionOption = Pick<DecisionRow, 'decidedOn' | 'id'>;

type DecisionRow =
    RouterOutputs['propAccounts']['decision']['listForAccount'][number];

type ViolationRow = RouterOutputs['propAccounts']['violation']['list'][number];

export function ViolationForm({
    accountId,
    decisions,
    editing = null,
    initial,
    isDecisionLocked = false,
    onDone,
    onFailure,
}: {
    readonly accountId: string;
    readonly decisions: readonly ViolationDecisionOption[];
    readonly editing?: null | ViolationRow;
    readonly initial?: ViolationFormValues;
    readonly isDecisionLocked?: boolean;
    readonly onDone: () => void;
    readonly onFailure: (error: unknown) => void;
}) {
    const text = useText('propAccountDetail');
    const { t } = text;
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const create = useMutation(
        api.propAccounts.violation.create.mutationOptions(),
    );
    const update = useMutation(
        api.propAccounts.violation.update.mutationOptions(),
    );
    const schema = violationFormSchema(accountId);
    const today = useTodayIsoDate();
    const form = useForm<ViolationFormValues>({
        defaultValues:
            editing === null
                ? (initial ?? emptyViolationFormValues(today))
                : violationEditFormValues(editing),
        resolver: zodResolver(schema, undefined, { raw: true }),
    });
    const formId = useId();
    const failure = useSaveFailure(onFailure);
    useFollowToday({
        isEnabled: editing === null && initial === undefined,
        read: () => form.getValues('occurredOn'),
        today,
        write: (day) => {
            form.resetField('occurredOn', { defaultValue: day });
        },
    });
    const kind = useWatch({ control: form.control, name: 'kind' });

    const save = async (values: ViolationFormValues) => {
        const parsed = schema.safeParse(values);
        if (!parsed.success) return;
        failure.clear();
        const draft = parsed.data;
        try {
            if (editing === null) {
                await create.mutateAsync(draft);
                toast.success(t('ledgerRecords.violations.recorded'));
            } else {
                await update.mutateAsync({
                    costCents: draft.costCents,
                    decisionId: draft.decisionId,
                    id: editing.id,
                    kind: draft.kind,
                    note: draft.note,
                    occurredOn: draft.occurredOn,
                });
                toast.success(t('ledgerRecords.violations.saved'));
            }
            onDone();
        } catch (error) {
            failure.report(error);
        } finally {
            await queryClient.invalidateQueries(api.propAccounts.pathFilter());
        }
    };

    return (
        <FormDialog
            form={form}
            onCancel={onDone}
            onSubmit={save}
            pending={create.isPending || update.isPending}
            submitLabel={t(
                editing === null
                    ? 'ledgerRecords.violations.add'
                    : 'ledgerRecords.violations.save',
            )}
            title={formTitleOf(text, editing, initial)}
        >
            <Controller
                control={form.control}
                name="kind"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-kind`}>
                            {t('ledgerRecords.kind')}
                        </FieldLabel>
                        <Select
                            onValueChange={(next) => {
                                const parsed = z
                                    .enum(RuleViolationKind)
                                    .safeParse(next).data;
                                if (parsed !== undefined) {
                                    field.onChange(parsed);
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
                                        'ledgerRecords.violations.chooseKind',
                                    )}
                                >
                                    {field.value === UNSET_SELECT_VALUE
                                        ? undefined
                                        : ruleViolationKindLabel(
                                              accountsText,
                                              field.value,
                                          )}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {Object.values(RuleViolationKind).map(
                                    (candidate) => (
                                        <SelectItem
                                            key={candidate}
                                            value={candidate}
                                        >
                                            {ruleViolationKindLabel(
                                                accountsText,
                                                candidate,
                                            )}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                        <FieldError errors={[fieldState.error]} />
                        {kind === RuleViolationKind.ForcedRecovery && (
                            <FieldDescription>
                                {t('ledgerRecords.violations.forcedRecovery')}
                            </FieldDescription>
                        )}
                    </Field>
                )}
            />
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
                name="costCents"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-costCents`} isOptional>
                            {t('ledgerRecords.violations.cost')}
                        </FieldLabel>
                        <MoneyInput
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-costCents`}
                            isGrouped
                            unit={TypedNumberUnit.Dollar}
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                        {!fieldState.invalid && (
                            <FieldDescription>
                                {t('ledgerRecords.violations.costHint')}
                            </FieldDescription>
                        )}
                    </Field>
                )}
            />
            <Controller
                control={form.control}
                name="decisionId"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-decisionId`} isOptional>
                            {t('ledgerRecords.violations.linkedDecision')}
                        </FieldLabel>
                        <Select
                            disabled={isDecisionLocked}
                            onValueChange={field.onChange}
                            value={field.value}
                        >
                            <SelectTrigger
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-decisionId`}
                                ref={field.ref}
                            >
                                <SelectValue>
                                    {decisionOptionLabel(
                                        text,
                                        field.value,
                                        decisions,
                                    )}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={NO_LINKED_DECISION}>
                                    {t('ledgerRecords.violations.noDecision')}
                                </SelectItem>
                                {decisions.map((decision) => (
                                    <SelectItem
                                        key={decision.id}
                                        value={decision.id}
                                    >
                                        {decisionOptionLabel(
                                            text,
                                            decision.id,
                                            decisions,
                                        )}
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
                name="note"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-note`} isOptional>
                            {t('ledgerRecords.note')}
                        </FieldLabel>
                        <Textarea
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-note`}
                            rows={2}
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <SaveFailureNotice message={failure.message} />
        </FormDialog>
    );
}

export function ViolationsSection({
    accountId,
    canRecord,
    onFailure,
    query,
}: {
    readonly accountId: string;
    readonly canRecord: boolean;
    readonly onFailure: (error: unknown) => void;
    readonly query: ListQuery<ViolationRow>;
}) {
    const { format, t } = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const dialog = useRecordDialog<ViolationRow>();
    const queryClient = useQueryClient();
    const decisionsQuery = useQuery(
        api.propAccounts.decision.listForAccount.queryOptions({
            id: accountId,
        }),
    );
    const decisions = decisionsQuery.data ?? [];
    const decisionsById = new Map(
        decisions.map((decision) => [decision.id, decision]),
    );
    const linkedDecisionOf = (row: ViolationRow) =>
        row.decisionId === null ? undefined : decisionsById.get(row.decisionId);
    const remove = useMutation(
        api.propAccounts.violation.remove.mutationOptions({
            onError: onFailure,
            onSuccess: () => {
                toast.success(t('ledgerRecords.violations.deleted'));
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );
    const rows = query.data;
    return (
        <DetailSection
            actions={
                canRecord && (
                    <AddRecordButton
                        isDisabled={query.error !== null}
                        label={t('ledgerRecords.violations.add')}
                        onAdd={dialog.startAdding}
                    />
                )
            }
            id="violations"
            title={t('state.section.violations')}
        >
            <ListQueryStatus query={query} subject="rule violations" />
            <LoadNotice
                noun={t('ledgerRecords.violations.linkedDecisions')}
                query={decisionsQuery}
            />
            {rows?.length === 0 && (
                <EmptyState
                    icon={ShieldCheck}
                    size={EmptyStateSize.Compact}
                    title={t('ledgerRecords.violations.empty')}
                />
            )}
            {hasListRows(query) && (
                <DataTable
                    columns={withoutEmptyColumns<ViolationRow>(
                        [
                            {
                                accessorFn: (row) => row.occurredOn,
                                cell: ({ row: { original: row } }) => (
                                    <div className="tabular-nums">
                                        {format.date(row.occurredOn)}
                                    </div>
                                ),
                                header: t('ledgerRecords.date'),
                                id: ViolationsSectionColumn.Date,
                                meta: {
                                    isRowHeader: true,
                                    kind: DataTableColumnKind.Date,
                                },
                            },
                            {
                                accessorFn: (row) =>
                                    ruleViolationKindLabel(
                                        accountsText,
                                        row.kind,
                                    ),
                                cell: ({ row: { original: row } }) => {
                                    const label = ruleViolationKindLabel(
                                        accountsText,
                                        row.kind,
                                    );
                                    return <>{label}</>;
                                },
                                header: t('ledgerRecords.kind'),
                                id: ViolationsSectionColumn.Kind,
                                meta: {
                                    cardPriority: DataTableCardPriority.Main,
                                },
                            },
                            {
                                accessorFn: (row) => row.costCents,
                                cell: ({ row: { original: row } }) => (
                                    <>
                                        {row.costCents === null ? (
                                            <MissingValue
                                                reason={t(
                                                    'ledgerRecords.violations.costMissing',
                                                )}
                                            />
                                        ) : (
                                            usdCentsText(format, row.costCents)
                                        )}
                                    </>
                                ),
                                header: t('ledgerRecords.violations.cost'),
                                id: ViolationsSectionColumn.Cost,
                                meta: {
                                    cardPriority: DataTableCardPriority.Main,
                                    kind: DataTableColumnKind.Number,
                                },
                            },
                            {
                                accessorFn: (row) =>
                                    linkedDecisionOf(row)?.decidedOn,
                                cell: ({ row: { original: row } }) => {
                                    const linkedDecision =
                                        linkedDecisionOf(row);
                                    return linkedDecision === undefined ? (
                                        <MissingValue />
                                    ) : (
                                        format.date(linkedDecision.decidedOn)
                                    );
                                },
                                header: t(
                                    'ledgerRecords.violations.linkedDecision',
                                ),
                                id: ViolationsSectionColumn.LinkedDecision,
                            },
                            {
                                accessorFn: (row) => row.note,
                                cell: ({ row: { original: row } }) =>
                                    row.note ?? <MissingValue />,
                                header: t('ledgerRecords.note'),
                                id: ViolationsSectionColumn.Note,
                                meta: { isLongText: true },
                            },
                            rowActionsColumn<ViolationRow>({
                                actionsOf: (row) => [
                                    ...(canRecord
                                        ? [
                                              editRowAction(() => {
                                                  dialog.startEditing(row);
                                              }),
                                          ]
                                        : []),
                                    deleteRowAction({
                                        description: t(
                                            'ledgerRecords.violations.deleteDescription',
                                        ),
                                        onDelete: () => {
                                            remove.mutate({ id: row.id });
                                        },
                                        title: t(
                                            'ledgerRecords.violations.deleteTitle',
                                            {
                                                date: format.date(
                                                    row.occurredOn,
                                                ),
                                                kind: ruleViolationKindLabel(
                                                    accountsText,
                                                    row.kind,
                                                ),
                                            },
                                        ),
                                    }),
                                ],
                                isPendingOf: (row) =>
                                    remove.isPending &&
                                    remove.variables.id === row.id,
                                labelOf: (row) =>
                                    t('ledgerRecords.violations.row', {
                                        date: format.date(row.occurredOn),
                                        kind: ruleViolationKindLabel(
                                            accountsText,
                                            row.kind,
                                        ),
                                    }),
                            }),
                        ],
                        query,
                    )}
                    data={[...(rows ?? [])]}
                    initialSorting={NEWEST_FIRST}
                    isLoading={isListPending(query)}
                    rowId={(row) => row.id}
                    searchSubject={DataTableSubject.RuleBreaks}
                    skeletonRows={1}
                />
            )}
            <Dialog onOpenChange={dialog.onOpenChange} open={dialog.isOpen}>
                {dialog.isOpen && (
                    <ViolationForm
                        accountId={accountId}
                        decisions={decisions}
                        editing={dialog.editing}
                        onDone={dialog.close}
                        onFailure={onFailure}
                    />
                )}
            </Dialog>
        </DetailSection>
    );
}

function decisionOptionLabel(
    { format, t }: AccountDetailText,
    decisionId: string,
    decisions: readonly { readonly decidedOn: string; readonly id: string }[],
): string | undefined {
    if (decisionId === NO_LINKED_DECISION) {
        return t('ledgerRecords.violations.noDecision');
    }
    const decision = decisions.find((candidate) => candidate.id === decisionId);
    return decision === undefined
        ? undefined
        : t('ledgerRecords.violations.decisionOn', {
              date: format.date(decision.decidedOn),
          });
}

function formTitleOf(
    { t }: AccountDetailText,
    editing: null | ViolationRow,
    initial: undefined | ViolationFormValues,
): string {
    if (editing !== null) return t('ledgerRecords.violations.editTitle');
    return t(
        initial === undefined
            ? 'ledgerRecords.violations.addTitle'
            : 'ledgerRecords.violations.logTitle',
    );
}
