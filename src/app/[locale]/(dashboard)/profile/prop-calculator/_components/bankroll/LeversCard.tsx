'use client';

import { useCallback, useMemo, useState } from 'react';

import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import { ValueOrMissing } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ValueOrMissing';
import {
    type BankrollLeverRowSummary,
    ToolsResponseKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { MissingValue } from '~/components/MissingValue';
import { Badge } from '~/components/ui/badge';
import { DataTable, DataTableKind } from '~/components/ui/data-table';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type MessageKey } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { type Dollars } from '~/lib/prop-calculator';
import {
    BankrollLeverKind,
    BankrollLeverLabel,
    LOSS_RISK_DRAWS,
} from '~/lib/prop-calculator/economics';
import { stableJson } from '~/lib/stableJson';

import { BankrollField, BankrollFieldKind } from './BankrollField';
import {
    type BankrollLeverCandidates,
    bankrollLeversRequest,
    BankrollListIssue,
    bankrollListIssue,
    parseBankrollCountList,
    parseBankrollDollarCandidateList,
} from './bankrollModel';
import {
    BankrollRunStatus,
    isAwaitingRequestedResult,
} from './BankrollRunStatus';
import { BankrollSection } from './BankrollSection';
import { parseBankrollDollarsField } from './bankrollUrlState';
import { useBankrollVariant } from './useBankrollVariant';
import { useToolsRequest } from './useToolsRequest';

enum LeverColumn {
    DeltaEvPerAttempt = 'delta-ev-per-attempt',
    DeltaLossRisk = 'delta-loss-risk',
    DeltaMonthlyNet = 'delta-monthly-net',
    DeltaPassProbability = 'delta-pass-probability',
    DeltaPaysProbability = 'delta-pays-probability',
    Lever = 'lever',
    LossRisk = 'loss-risk',
    Note = 'note',
    Value = 'value',
}

const LEVER_LABEL_KEYS: Readonly<
    Record<BankrollLeverLabel, MessageKey<'propToolPages.bankroll.levers'>>
> = {
    [BankrollLeverLabel.ConflictsWithHardRule3]:
        'label.conflictsWithEvalSizing',
    [BankrollLeverLabel.RequestUnchanged]: 'label.requestUnchanged',
};

export function LeversCard() {
    const { t } = useText('propToolPages.bankroll.levers');
    const { variant } = useBankrollVariant();

    const [bankroll, setBankroll] = useState<Dollars | null>(null);
    const [risksText, setRisksText] = useState('');
    const [tradesPerDayText, setTradesPerDayText] = useState('');
    const [requestSizesText, setRequestSizesText] = useState('');

    const candidates: BankrollLeverCandidates = useMemo(
        () => ({
            requestSizes: parseBankrollDollarCandidateList(requestSizesText),
            risks: parseBankrollDollarCandidateList(risksText),
            tradesPerDay: parseBankrollCountList(tradesPerDayText),
        }),
        [requestSizesText, risksText, tradesPerDayText],
    );
    const hasCandidates =
        candidates.risks !== null ||
        candidates.tradesPerDay !== null ||
        candidates.requestSizes !== null;

    const canRun = bankroll !== null && hasCandidates;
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

    return (
        <BankrollSection
            headingId="bankroll-levers-heading"
            info={t('info')}
            inputs={
                <>
                    <BankrollField
                        id="bankroll-levers-bankroll"
                        info={t('bankrollInfo')}
                        label={t('bankroll')}
                        onChange={(raw) =>
                            setBankroll(parseBankrollDollarsField(raw))
                        }
                        placeholder={t('bankrollPlaceholder')}
                    />
                    <BankrollField
                        id="bankroll-levers-risks"
                        info={t('risksInfo')}
                        kind={BankrollFieldKind.List}
                        label={t('risks')}
                        listIssue={bankrollListIssue(
                            risksText,
                            candidates.risks,
                        )}
                        onChange={setRisksText}
                        placeholder={t('risksPlaceholder')}
                    />
                    <BankrollField
                        id="bankroll-levers-trades-per-day"
                        info={t('tradesPerDayInfo')}
                        kind={BankrollFieldKind.List}
                        label={t('tradesPerDay')}
                        listIssue={bankrollListIssue(
                            tradesPerDayText,
                            candidates.tradesPerDay,
                            BankrollListIssue.WholeNumbers,
                        )}
                        onChange={setTradesPerDayText}
                        placeholder={t('tradesPerDayPlaceholder')}
                    />
                    <BankrollField
                        id="bankroll-levers-request-sizes"
                        info={t('requestSizesInfo')}
                        kind={BankrollFieldKind.List}
                        label={t('requestSizes')}
                        listIssue={bankrollListIssue(
                            requestSizesText,
                            candidates.requestSizes,
                        )}
                        onChange={setRequestSizesText}
                        placeholder={t('requestSizesPlaceholder')}
                    />
                </>
            }
            isComputing={isAwaitingRequestedResult(canRun, worker.state)}
            results={
                rows === null ? (
                    <BankrollRunStatus
                        emptyText={t('empty')}
                        isRequested={canRun}
                        skeleton={
                            <LeversTable
                                isLoading
                                rows={[]}
                                skeletonRows={
                                    1 +
                                    (candidates.risks?.length ?? 0) +
                                    (candidates.tradesPerDay?.length ?? 0) +
                                    (candidates.requestSizes?.length ?? 0)
                                }
                            />
                        }
                        state={worker.state}
                    />
                ) : (
                    <LeversTable isLoading={false} rows={rows} />
                )
            }
            title={t('title')}
        />
    );
}

function formatLeverValue(
    format: LocaleFormat,
    kind: BankrollLeverKind,
    value: null | number,
): null | string {
    if (value === null) return null;
    switch (kind) {
        case BankrollLeverKind.Base: {
            return format.exact(value);
        }
        case BankrollLeverKind.RequestSize: {
            return format.wholeOrCentsCurrency(value);
        }
        case BankrollLeverKind.Risk: {
            return format.wholeOrCentsCurrency(value);
        }
        case BankrollLeverKind.TradesPerDay: {
            return format.exact(value);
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
    const { format, t } = useText('propToolPages.bankroll.levers');
    return (
        <DataTable
            columns={[
                {
                    accessorFn: (row) => t(`kind.${row.kind}`),
                    cell: ({ row: { original: row } }) => t(`kind.${row.kind}`),
                    header: t('lever'),
                    id: LeverColumn.Lever,
                    meta: { isRowHeader: true },
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="tabular-nums">
                            <ValueOrMissing
                                reason={toolsText.t('missingReason.leverValue')}
                                value={formatLeverValue(
                                    format,
                                    row.kind,
                                    row.value,
                                )}
                            />
                        </span>
                    ),
                    header: t('value'),
                    id: LeverColumn.Value,
                },
                {
                    accessorFn: (row) => row.deltaEvPerAttempt,
                    cell: ({ row: { original: row } }) => (
                        <span className="tabular-nums">
                            {format.signedCurrency(row.deltaEvPerAttempt)}
                        </span>
                    ),
                    header: t('deltaEvPerAttempt'),
                    id: LeverColumn.DeltaEvPerAttempt,
                },
                {
                    accessorFn: (row) => row.deltaMonthlyNet,
                    cell: ({ row: { original: row } }) => (
                        <span className="tabular-nums">
                            {format.signedCurrency(row.deltaMonthlyNet)}
                        </span>
                    ),
                    header: t('deltaMonthlyNet'),
                    id: LeverColumn.DeltaMonthlyNet,
                },
                {
                    accessorFn: (row) => row.deltaPassProbability,
                    cell: ({ row: { original: row } }) => (
                        <span className="tabular-nums">
                            {
                                format.delta(
                                    row.deltaPassProbability,
                                    0,
                                    'percent',
                                ).text
                            }
                        </span>
                    ),
                    header: t('deltaPass'),
                    id: LeverColumn.DeltaPassProbability,
                },
                {
                    accessorFn: (row) => row.deltaAttemptPaysProbability,
                    cell: ({ row: { original: row } }) => (
                        <span className="tabular-nums">
                            {row.deltaAttemptPaysProbability === undefined ? (
                                <MissingValue
                                    reason={toolsText.t(
                                        'missingReason.lossOutcome',
                                    )}
                                />
                            ) : (
                                format.delta(
                                    row.deltaAttemptPaysProbability,
                                    0,
                                    'percent',
                                ).text
                            )}
                        </span>
                    ),
                    header: t('deltaPays'),
                    id: LeverColumn.DeltaPaysProbability,
                },
                {
                    accessorFn: (row) => row.lossRisk ?? undefined,
                    cell: ({ row: { original: row } }) => (
                        <span className="tabular-nums">
                            {row.lossRisk === null ? (
                                <MissingValue
                                    reason={toolsText.t(
                                        'missingReason.lossOutcome',
                                    )}
                                />
                            ) : (
                                format.simulatedShare(
                                    row.lossRisk,
                                    LOSS_RISK_DRAWS,
                                )
                            )}
                        </span>
                    ),
                    header: t('lossRisk'),
                    id: LeverColumn.LossRisk,
                },
                {
                    accessorFn: (row) => row.deltaLossProbability ?? undefined,
                    cell: ({ row: { original: row } }) => (
                        <span className="tabular-nums">
                            {row.deltaLossProbability === null ? (
                                <MissingValue
                                    reason={toolsText.t(
                                        'missingReason.lossOutcome',
                                    )}
                                />
                            ) : (
                                format.delta(
                                    row.deltaLossProbability,
                                    0,
                                    'percent',
                                ).text
                            )}
                        </span>
                    ),
                    header: t('deltaLossRisk'),
                    id: LeverColumn.DeltaLossRisk,
                },
                {
                    accessorFn: (row) =>
                        row.label === null
                            ? undefined
                            : t(LEVER_LABEL_KEYS[row.label]),
                    cell: ({ row: { original: row } }) =>
                        row.label === null ? null : (
                            <Badge>{t(LEVER_LABEL_KEYS[row.label])}</Badge>
                        ),
                    header: t('note'),
                    id: LeverColumn.Note,
                },
            ]}
            data={[...rows]}
            isLoading={isLoading}
            kind={DataTableKind.Comparison}
            skeletonRows={skeletonRows}
        />
    );
}
