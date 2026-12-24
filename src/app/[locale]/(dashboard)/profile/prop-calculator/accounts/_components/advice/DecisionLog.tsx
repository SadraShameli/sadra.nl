'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { NotebookPen, PencilLine } from 'lucide-react';
import { useId, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { FormDialog } from '~/components/FormDialog';
import { RowActionKind, rowActionsColumn } from '~/components/RowActionsMenu';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
} from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { errorMessage } from '~/lib/errorMessage';
import { errorText } from '~/lib/i18n/ErrorText';
import { useText } from '~/lib/i18n/useText';
import {
    type AccountStage,
    usdCents,
    usdCentsFromDollars,
    usdCentsToDollars,
} from '~/lib/prop-accounts';
import {
    decisionAdherenceOf,
    isDecisionFollowed,
} from '~/lib/prop-accounts/metrics';
import { type AdviceSource } from '~/lib/prop-calculator/advisor';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

enum DecisionColumn {
    Accepted = 'accepted',
    Actual = 'actual',
    Adherence = 'adherence',
    DecidedOn = 'decided-on',
    Headline = 'headline',
}

const NEWEST_FIRST = [{ desc: true, id: DecisionColumn.DecidedOn }];

const actualRiskFormShape = z.object({ dollars: z.string() });

const actualRiskSchema = actualRiskFormShape.transform((values, context) => {
    const dollars = Number(values.dollars);
    if (
        values.dollars.trim() === '' ||
        !Number.isFinite(dollars) ||
        dollars < 0
    ) {
        context.addIssue({
            code: 'custom',
            message: errorText('propAccounts.form.actualRisk'),
            path: ['dollars'],
        });
        return z.NEVER;
    }
    return usdCentsFromDollars(dollars);
});

export type DecisionRow =
    RouterOutputs['propAccounts']['decision']['listForAccount'][number];

export interface DecisionSuggestion {
    readonly acceptedRiskCents: number;
    readonly acceptedRungsCents: readonly number[];
    readonly headlineRiskCents: number;
    readonly snapshotId: null | string;
    readonly source: AdviceSource;
    readonly stage: AccountStage;
}

export function DecisionLog({
    accountId,
    decidedOn,
    decisions,
    stepCents,
    suggestion,
}: {
    readonly accountId: string;
    readonly decidedOn: string;
    readonly decisions: readonly DecisionRow[] | undefined;
    readonly stepCents: number;
    readonly suggestion: DecisionSuggestion | null;
}) {
    const text = useText('propAccountDetail');
    const { format, t } = text;
    const api = useTRPC();
    const queryClient = useQueryClient();
    const create = useMutation(
        api.propAccounts.decision.create.mutationOptions({
            onError: (error) => {
                toast.error(errorMessage(error));
            },
            onSuccess: () => {
                toast.success(t('advicePanel.decisions.accepted'));
                return queryClient.invalidateQueries(
                    api.propAccounts.decision.pathFilter(),
                );
            },
        }),
    );

    const [recording, setRecording] = useState<DecisionRow | null>(null);
    const recordActual = useMutation(
        api.propAccounts.decision.recordActual.mutationOptions({
            onError: (error) => {
                toast.error(errorMessage(error));
            },
            onSuccess: () => {
                toast.success(t('advicePanel.decisions.actualRecorded'));
                setRecording(null);
                return queryClient.invalidateQueries(
                    api.propAccounts.decision.pathFilter(),
                );
            },
        }),
    );

    const adherence = decisionAdherenceOf(decisions ?? [], stepCents);
    const stepDollars = usdCentsToDollars(usdCents(stepCents));
    const isAlreadyAccepted =
        suggestion !== null &&
        isSuggestionAccepted(suggestion, decisions ?? []);

    return (
        <div className="flex flex-col gap-4">
            <Button
                disabled={
                    suggestion === null ||
                    decisions === undefined ||
                    isAlreadyAccepted ||
                    create.isPending
                }
                onClick={() => {
                    if (suggestion === null) return;
                    create.mutate({
                        acceptedRiskCents: suggestion.acceptedRiskCents,
                        acceptedRungsCents: [...suggestion.acceptedRungsCents],
                        accountId,
                        decidedOn,
                        headlineRiskCents: suggestion.headlineRiskCents,
                        note: null,
                        snapshotId: suggestion.snapshotId,
                        source: suggestion.source,
                        stage: suggestion.stage,
                    });
                }}
                variant="outline"
            >
                {t(
                    isAlreadyAccepted
                        ? 'advicePanel.decisions.alreadyAccepted'
                        : 'advicePanel.decisions.accept',
                )}
            </Button>
            {adherence.rate !== null && (
                <p className="text-sm">
                    {t('advicePanel.decisions.followed', {
                        followed: String(adherence.followed),
                        measured: String(adherence.measured),
                        step: format.currency(stepDollars, CURRENCY_DECIMALS),
                    })}
                </p>
            )}
            {decisions?.length === 0 ? (
                <EmptyState
                    icon={NotebookPen}
                    size={EmptyStateSize.Compact}
                    title={t('advicePanel.decisions.empty')}
                />
            ) : (
                <DataTable
                    columns={[
                        ...decisionColumns(text, stepCents),
                        rowActionsColumn<DecisionRow>({
                            actionsOf: (decision) =>
                                decision.actualRiskCents === null
                                    ? [
                                          {
                                              icon: PencilLine,
                                              kind: RowActionKind.Select,
                                              label: t(
                                                  'advicePanel.decisions.recordActual',
                                              ),
                                              onSelect: () => {
                                                  setRecording(decision);
                                              },
                                          },
                                      ]
                                    : [],
                            isPendingOf: (decision) =>
                                recordActual.isPending &&
                                recordActual.variables.id === decision.id,
                            labelOf: (decision) =>
                                t('advicePanel.decisions.row', {
                                    date: format.date(decision.decidedOn),
                                }),
                        }),
                    ]}
                    data={[...(decisions ?? [])]}
                    initialSorting={NEWEST_FIRST}
                    isLoading={decisions === undefined}
                    rowId={(decision) => decision.id}
                />
            )}
            <Dialog
                onOpenChange={(isOpen) => {
                    if (!isOpen) setRecording(null);
                }}
                open={recording !== null}
            >
                {recording !== null && (
                    <ActualRiskForm
                        decision={recording}
                        isPending={recordActual.isPending}
                        onCancel={() => {
                            setRecording(null);
                        }}
                        onRecord={(actualRiskCents) => {
                            recordActual.mutate({
                                actualRiskCents,
                                id: recording.id,
                            });
                        }}
                    />
                )}
            </Dialog>
        </div>
    );
}

function acceptedShareOf({
    acceptedRiskCents,
    actualRiskCents,
}: DecisionRow): null | number {
    return actualRiskCents === null || acceptedRiskCents === 0
        ? null
        : actualRiskCents / acceptedRiskCents;
}

function adherenceText(
    { format, t }: AccountDetailText,
    decision: DecisionRow,
    stepCents: number,
): string {
    const followed = isDecisionFollowed(decision, stepCents);
    if (followed === null) return '';
    const acceptedShare = acceptedShareOf(decision);
    if (acceptedShare === null) {
        return t(
            followed
                ? 'advicePanel.decisions.adherence.followed'
                : 'advicePanel.decisions.adherence.notFollowed',
        );
    }
    return t(
        followed
            ? 'advicePanel.decisions.adherence.followedRatio'
            : 'advicePanel.decisions.adherence.notFollowedRatio',
        {
            share: format.percent(acceptedShare, 0),
        },
    );
}

const CURRENCY_DECIMALS = 2;

function ActualRiskForm({
    decision,
    isPending,
    onCancel,
    onRecord,
}: {
    readonly decision: DecisionRow;
    readonly isPending: boolean;
    readonly onCancel: () => void;
    readonly onRecord: (actualRiskCents: number) => void;
}) {
    const { format, t } = useText('propAccountDetail');
    const inputId = useId();
    const form = useForm({
        defaultValues: { dollars: '' },
        resolver: zodResolver(actualRiskSchema),
    });
    const dollars = useWatch({ control: form.control, name: 'dollars' });
    return (
        <FormDialog
            form={form}
            onCancel={onCancel}
            onSubmit={onRecord}
            pending={isPending}
            submitDisabled={dollars === ''}
            submitLabel={t('advicePanel.decisions.record')}
            title={t('advicePanel.decisions.actualFor', {
                date: format.date(decision.decidedOn),
            })}
        >
            <Controller
                control={form.control}
                name="dollars"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={inputId}>
                            {t('advicePanel.decisions.actualRisk')}
                        </FieldLabel>
                        <Input
                            aria-invalid={fieldState.invalid}
                            id={inputId}
                            inputMode="decimal"
                            type="number"
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
        </FormDialog>
    );
}

function ActualRiskText({ decision }: { readonly decision: DecisionRow }) {
    const { format, t } = useText('propAccountDetail');
    return decision.actualRiskCents === null ? (
        <span className="text-muted-foreground">
            {t('advicePanel.decisions.notRecorded')}
        </span>
    ) : (
        format.currency(
            usdCentsToDollars(decision.actualRiskCents),
            CURRENCY_DECIMALS,
        )
    );
}

function decisionColumns(
    text: AccountDetailText,
    stepCents: number,
): DataTableColumn<DecisionRow>[] {
    const { format, t } = text;
    return [
        {
            accessorFn: (decision) => decision.decidedOn,
            cell: ({ row: { original: decision } }) =>
                format.date(decision.decidedOn),
            header: t('advicePanel.decisions.column.decidedOn'),
            id: DecisionColumn.DecidedOn,
            meta: { isRowHeader: true },
        },
        {
            accessorFn: (decision) => decision.headlineRiskCents,
            cell: ({ row: { original: decision } }) =>
                format.currency(
                    usdCentsToDollars(decision.headlineRiskCents),
                    CURRENCY_DECIMALS,
                ),
            header: t('advicePanel.decisions.column.headline'),
            id: DecisionColumn.Headline,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (decision) => decision.acceptedRiskCents,
            cell: ({ row: { original: decision } }) =>
                format.currency(
                    usdCentsToDollars(decision.acceptedRiskCents),
                    CURRENCY_DECIMALS,
                ),
            header: t('advicePanel.decisions.column.accepted'),
            id: DecisionColumn.Accepted,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (decision) => decision.actualRiskCents,
            cell: ({ row: { original: decision } }) => (
                <ActualRiskText decision={decision} />
            ),
            header: t('advicePanel.decisions.column.actual'),
            id: DecisionColumn.Actual,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: acceptedShareOf,
            cell: ({ row: { original: decision } }) =>
                adherenceText(text, decision, stepCents),
            header: t('advicePanel.decisions.column.adherence'),
            id: DecisionColumn.Adherence,
        },
    ];
}

function isSuggestionAccepted(
    suggestion: DecisionSuggestion,
    decisions: readonly DecisionRow[],
): boolean {
    return (
        suggestion.snapshotId !== null &&
        decisions.some(
            (decision) =>
                decision.snapshotId === suggestion.snapshotId &&
                decision.acceptedRungsCents.length ===
                    suggestion.acceptedRungsCents.length &&
                decision.acceptedRungsCents.every(
                    (cents, index) =>
                        cents === suggestion.acceptedRungsCents[index],
                ),
        )
    );
}
