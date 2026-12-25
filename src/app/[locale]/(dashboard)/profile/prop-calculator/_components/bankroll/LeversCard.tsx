'use client';

import { type ReactNode, useCallback, useMemo } from 'react';

import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import {
    type BankrollLeverRowSummary,
    ToolsResponseKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { MissingValue } from '~/components/MissingValue';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { FieldRow } from '~/components/ui/field';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import {
    BankrollLeverKind,
    BankrollLeverLabel,
    LOSS_RISK_DRAWS,
} from '~/lib/prop-calculator/economics';
import { stableJson } from '~/lib/stableJson';

import { BankrollField } from './BankrollField';
import { BankrollListId, BankrollNumberId } from './bankrollFields';
import {
    type BankrollLeverCandidates,
    bankrollLeversRequest,
} from './bankrollModel';
import {
    BankrollRunStatus,
    isAwaitingRequestedResult,
} from './BankrollRunStatus';
import { BankrollSection } from './BankrollSection';
import { rulebookOwnerOf } from './rulebookSource';
import { type BankrollFields } from './useBankrollFields';
import { useBankrollVariant } from './useBankrollVariant';
import { useToolsRequest } from './useToolsRequest';

enum LeverColumn {
    DeltaEvPerAttempt = 'delta-ev-per-attempt',
    DeltaMonthlyNet = 'delta-monthly-net',
    DeltaPassProbability = 'delta-pass-probability',
    DeltaPaysProbability = 'delta-pays-probability',
    Lever = 'lever',
    LossRisk = 'loss-risk',
}

type ChangeKind = 'currency' | 'percent';

const LEVER_LABEL_KEYS = {
    [BankrollLeverLabel.ConflictsWithHardRule3]:
        'label.conflictsWithEvalSizing',
    [BankrollLeverLabel.RequestUnchanged]: 'label.requestUnchanged',
} as const satisfies Record<BankrollLeverLabel, string>;

const LEVER_NOTES = Object.values(BankrollLeverLabel);

const LEVER_LISTS = [
    BankrollListId.Risks,
    BankrollListId.TradesPerDay,
    BankrollListId.RequestSizes,
] as const;

export function LeversCard({ fields }: { readonly fields: BankrollFields }) {
    const toolText = useText('propToolPages');
    const { t } = useText('propToolPages.bankroll.levers');
    const { rulebookSource, variant } = useBankrollVariant();

    const { bankroll, requestSizes, risks, tradesPerDay } = fields.values;
    const candidates: BankrollLeverCandidates = useMemo(
        () => ({ requestSizes, risks, tradesPerDay }),
        [requestSizes, risks, tradesPerDay],
    );
    const hasCandidates =
        candidates.risks !== null ||
        candidates.tradesPerDay !== null ||
        candidates.requestSizes !== null;

    const isRefused = fields.hasRefused([
        BankrollNumberId.Bankroll,
        ...LEVER_LISTS,
    ]);
    const canRun = bankroll !== null && hasCandidates && !isRefused;
    const requestKey = canRun
        ? stableJson({ bankroll, candidates, variant })
        : null;

    const buildRequest = useCallback(
        (runId: number) =>
            bankroll === null || !hasCandidates
                ? null
                : bankrollLeversRequest(variant, bankroll, candidates, runId),
        [bankroll, candidates, hasCandidates, variant],
    );
    const worker = useToolsRequest(requestKey, buildRequest);

    const rows =
        worker.state.phase === ToolsWorkerPhase.Succeeded &&
        worker.state.result.kind === ToolsResponseKind.Levers
            ? worker.state.result.rows
            : null;

    const hasLadder = variant.evalDayPolicy !== undefined;

    return (
        <BankrollSection
            headingId="bankroll-levers-heading"
            info={t('info')}
            isComputing={isAwaitingRequestedResult(canRun, worker.state)}
            title={t('title')}
        >
            <FieldRow columns={3}>
                {LEVER_LISTS.map((id) => (
                    <BankrollField fields={fields} id={id} key={id} />
                ))}
            </FieldRow>
            {rows === null ? (
                <BankrollRunStatus
                    emptyText={t('empty')}
                    isRefused={isRefused}
                    isRequested={canRun}
                    skeleton={
                        <LeversTable
                            isLoading
                            rows={[]}
                            skeletonRows={
                                1 +
                                (risks?.length ?? 0) +
                                (tradesPerDay?.length ?? 0) +
                                (requestSizes?.length ?? 0)
                            }
                        />
                    }
                    state={worker.state}
                />
            ) : (
                <>
                    <LeversTable isLoading={false} rows={rows} />
                    <p className="m-0 text-sm text-ink-muted">{t('changes')}</p>
                    {hasLadder && rows.some(isEvalSizingRow) ? (
                        <p className="m-0 text-sm text-ink-muted">
                            {toolText.t('bankroll.evalLadder')}
                        </p>
                    ) : null}
                    {LEVER_NOTES.filter(
                        (label) =>
                            !(
                                hasLadder &&
                                label ===
                                    BankrollLeverLabel.ConflictsWithHardRule3
                            ) &&
                            rows.some(
                                (row) =>
                                    row.label === label && !isSameAsBase(row),
                            ),
                    ).map((label) => (
                        <p className="m-0 text-sm text-ink-muted" key={label}>
                            {t(LEVER_LABEL_KEYS[label], {
                                owner: rulebookOwnerOf(rulebookSource),
                            })}
                        </p>
                    ))}
                </>
            )}
        </BankrollSection>
    );
}

function changeText(
    format: LocaleFormat,
    kind: ChangeKind,
    current: number,
    base = 0,
): string {
    const { positive, text } = format.delta(current, base, kind);
    return positive === null ? format.count(0) : text;
}

function isEvalSizingRow({ kind }: BankrollLeverRowSummary): boolean {
    return (
        kind === BankrollLeverKind.Risk ||
        kind === BankrollLeverKind.TradesPerDay
    );
}

function isSameAsBase({
    deltaAttemptPaysProbability,
    deltaEvPerAttempt,
    deltaLossProbability,
    deltaMonthlyNet,
    deltaPassProbability,
    kind,
}: BankrollLeverRowSummary): boolean {
    return (
        kind !== BankrollLeverKind.Base &&
        [
            deltaAttemptPaysProbability,
            deltaEvPerAttempt,
            deltaLossProbability,
            deltaMonthlyNet,
            deltaPassProbability,
        ].every((delta) => delta === 0)
    );
}

function leverName(
    { format, t }: TextContext<'propToolPages.bankroll.levers'>,
    { kind, value }: BankrollLeverRowSummary,
): string {
    const name = t(`kind.${kind}`);
    switch (kind) {
        case BankrollLeverKind.Base: {
            return name;
        }
        case BankrollLeverKind.RequestSize:
        case BankrollLeverKind.Risk: {
            return value === null
                ? name
                : t('named', {
                      name,
                      value: format.wholeOrCentsCurrency(value),
                  });
        }
        case BankrollLeverKind.TradesPerDay: {
            return value === null
                ? name
                : t('named', { name, value: format.exact(value) });
        }
    }
}

function LeversTable({
    isLoading,
    rows,
    skeletonRows,
}: {
    readonly isLoading: boolean;
    readonly rows: readonly BankrollLeverRowSummary[];
    readonly skeletonRows?: number;
}) {
    const toolsText = useText('propTools');
    const text = useText('propToolPages.bankroll.levers');
    const { format, t } = text;
    const change = (kind: ChangeKind, value: null | number | undefined) =>
        value === null || value === undefined ? (
            <MissingValue reason={toolsText.t('missingReason.lossOutcome')} />
        ) : (
            changeText(format, kind, value)
        );
    const figureColumn = (
        id: LeverColumn,
        header: string,
        valueOf: (row: BankrollLeverRowSummary) => null | number | undefined,
        cell: (value: null | number | undefined) => ReactNode,
        cardPriority = DataTableCardPriority.Detail,
    ): DataTableColumn<BankrollLeverRowSummary> => ({
        accessorFn: (row) => valueOf(row) ?? undefined,
        cell: ({ row }) => cell(valueOf(row.original)),
        header,
        id,
        meta: { cardPriority, kind: DataTableColumnKind.Number },
    });
    return (
        <DataTable
            columns={[
                {
                    accessorFn: (row) => leverName(text, row),
                    cell: ({ row }) => leverName(text, row.original),
                    header: t('lever'),
                    id: LeverColumn.Lever,
                    meta: { isRowHeader: true },
                },
                figureColumn(
                    LeverColumn.DeltaMonthlyNet,
                    t('deltaMonthlyNet'),
                    (row) => row.deltaMonthlyNet,
                    (value) => change('currency', value),
                    DataTableCardPriority.Main,
                ),
                {
                    accessorFn: (row) => row.lossRisk ?? undefined,
                    cell: ({ row: { original: row } }) =>
                        row.lossRisk === null ? (
                            <MissingValue
                                reason={toolsText.t(
                                    'missingReason.lossOutcome',
                                )}
                            />
                        ) : (
                            <span className="flex flex-col">
                                <span>
                                    {format.simulatedShare(
                                        row.lossRisk,
                                        LOSS_RISK_DRAWS,
                                    )}
                                </span>
                                {row.deltaLossProbability === null ? null : (
                                    <span className="text-xs text-ink-muted">
                                        {changeText(
                                            format,
                                            'percent',
                                            row.lossRisk,
                                            row.lossRisk -
                                                row.deltaLossProbability,
                                        )}
                                    </span>
                                )}
                            </span>
                        ),
                    header: t('lossRisk'),
                    id: LeverColumn.LossRisk,
                    meta: {
                        cardPriority: DataTableCardPriority.Main,
                        kind: DataTableColumnKind.Number,
                    },
                },
                figureColumn(
                    LeverColumn.DeltaEvPerAttempt,
                    t('deltaEvPerAttempt'),
                    (row) => row.deltaEvPerAttempt,
                    (value) => change('currency', value),
                ),
                figureColumn(
                    LeverColumn.DeltaPassProbability,
                    t('deltaPass'),
                    (row) => row.deltaPassProbability,
                    (value) => change('percent', value),
                ),
                figureColumn(
                    LeverColumn.DeltaPaysProbability,
                    t('deltaPays'),
                    (row) => row.deltaAttemptPaysProbability,
                    (value) => change('percent', value),
                ),
            ]}
            data={[...rows]}
            isLoading={isLoading}
            kind={DataTableKind.Comparison}
            rowMessage={(row) =>
                isSameAsBase(row) ? (
                    <span className="text-ink-muted">{t('sameAsNow')}</span>
                ) : undefined
            }
            skeletonRows={skeletonRows}
        />
    );
}
