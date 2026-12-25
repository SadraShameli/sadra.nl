'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PencilLine } from 'lucide-react';
import { useId, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { SaveFailureNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/SaveFailureNotice';
import { FormDialog } from '~/components/FormDialog';
import { MissingValue } from '~/components/MissingValue';
import { RowActionKind, rowActionsColumn } from '~/components/RowActionsMenu';
import { MoneyInput } from '~/components/TypedNumberInput';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableSubject,
} from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { errorMessage } from '~/lib/errorMessage';
import { errorText } from '~/lib/i18n/ErrorText';
import { TypedNumberUnit } from '~/lib/i18n/typedNumber';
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

const PENDING_DECISIONS = 3;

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
    decisions,
    stepCents,
}: {
    readonly decisions: readonly DecisionRow[] | undefined;
    readonly stepCents: number;
}) {
    const text = useText('propAccountDetail');
    const { format, t } = text;
    const api = useTRPC();
    const queryClient = useQueryClient();
    const [recording, setRecording] = useState<DecisionRow | null>(null);
    const [failure, setFailure] = useState<null | string>(null);
    const recordActual = useMutation(
        api.propAccounts.decision.recordActual.mutationOptions({
            onError: (error) => {
                setFailure(errorMessage(error));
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

    return (
        <>
            {adherence.rate !== null && (
                <p className="text-sm">
                    {t('advicePanel.decisions.followed', {
                        followed: String(adherence.followed),
                        measured: String(adherence.measured),
                        step: format.currency(stepDollars, CURRENCY_DECIMALS),
                    })}
                </p>
            )}
            <DataTable
                columns={[
                    ...decisionColumns(text, stepCents),
                    rowActionsColumn<DecisionRow>({
                        actionsOf: (decision) => [
                            {
                                icon: PencilLine,
                                kind: RowActionKind.Select,
                                label: t('advicePanel.decisions.recordActual'),
                                onSelect: () => {
                                    setFailure(null);
                                    setRecording(decision);
                                },
                            },
                        ],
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
                searchSubject={DataTableSubject.Decisions}
                skeletonRows={PENDING_DECISIONS}
            />
            <Dialog
                onOpenChange={(isOpen) => {
                    if (!isOpen) setRecording(null);
                }}
                open={recording !== null}
            >
                {recording !== null && (
                    <ActualRiskForm
                        decision={recording}
                        failure={failure}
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
        </>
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
): null | string {
    const followed = isDecisionFollowed(decision, stepCents);
    if (followed === null) return null;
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
    failure,
    isPending,
    onCancel,
    onRecord,
}: {
    readonly decision: DecisionRow;
    readonly failure: null | string;
    readonly isPending: boolean;
    readonly onCancel: () => void;
    readonly onRecord: (actualRiskCents: number) => void;
}) {
    const { format, t } = useText('propAccountDetail');
    const inputId = useId();
    const form = useForm({
        defaultValues: {
            dollars:
                decision.actualRiskCents === null
                    ? ''
                    : String(usdCentsToDollars(decision.actualRiskCents)),
        },
        resolver: zodResolver(actualRiskSchema),
    });
    return (
        <FormDialog
            form={form}
            onCancel={onCancel}
            onSubmit={onRecord}
            pending={isPending}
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
                        <MoneyInput
                            aria-invalid={fieldState.invalid}
                            id={inputId}
                            isGrouped
                            unit={TypedNumberUnit.Dollar}
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <SaveFailureNotice message={failure} />
        </FormDialog>
    );
}

function ActualRiskText({ decision }: { readonly decision: DecisionRow }) {
    const { format, t } = useText('propAccountDetail');
    return decision.actualRiskCents === null ? (
        <MissingValue reason={t('advicePanel.decisions.notRecorded')} />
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
                format.currency(usdCentsToDollars(decision.headlineRiskCents)),
            header: t('advicePanel.decisions.column.headline'),
            id: DecisionColumn.Headline,
            meta: { kind: DataTableColumnKind.Number },
        },
        {
            accessorFn: (decision) => decision.acceptedRiskCents,
            cell: ({ row: { original: decision } }) =>
                format.currency(usdCentsToDollars(decision.acceptedRiskCents)),
            header: t('advicePanel.decisions.column.accepted'),
            id: DecisionColumn.Accepted,
            meta: { kind: DataTableColumnKind.Number },
        },
        {
            accessorFn: (decision) => decision.actualRiskCents,
            cell: ({ row: { original: decision } }) => (
                <ActualRiskText decision={decision} />
            ),
            header: t('advicePanel.decisions.column.actual'),
            id: DecisionColumn.Actual,
            meta: { kind: DataTableColumnKind.Number },
        },
        {
            accessorFn: acceptedShareOf,
            cell: ({ row: { original: decision } }) =>
                adherenceText(text, decision, stepCents) ?? <MissingValue />,
            header: t('advicePanel.decisions.column.adherence'),
            id: DecisionColumn.Adherence,
        },
    ];
}
