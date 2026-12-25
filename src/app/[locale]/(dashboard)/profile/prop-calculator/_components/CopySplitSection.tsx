'use client';

import { useCallback, useId, useMemo, useState } from 'react';

import { bankrollVariantWithFundedRisk } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/bankrollModel';
import { isAwaitingToolsResult } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/BankrollRunStatus';
import { copySplitFundedSourceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/rulebookSource';
import { RulebookSourceNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/RulebookSourceNotice';
import { useBankrollVariant } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollVariant';
import { useToolsRequest } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useToolsRequest';
import { useCalculatorInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import { SIM_DEBOUNCE_MS } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCalculator';
import { useDebouncedValue } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useDebouncedSimulation';
import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import { ToolsResponseKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { InfoNote } from '~/components/InfoNote';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Badge } from '~/components/ui/badge';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { FieldRow } from '~/components/ui/field';
import { WarningNote } from '~/components/WarningNote';
import { TypedNumberShape } from '~/lib/i18n/typedNumber';
import { useErrorText, useText } from '~/lib/i18n/useText';
import { CENTS_PER_DOLLAR } from '~/lib/prop-calculator';
import {
    type CopySplitFundedSizing,
    type CopySplitResult,
} from '~/lib/prop-calculator/advisor/policy';
import { stableJson } from '~/lib/stableJson';

import { CheckedField } from './CheckedField';
import {
    copySplitHeader,
    copySplitRequest,
    type CopySplitRowView,
    copySplitRowViews,
    defaultCopySplitInputs,
    parseCopySplitInputs,
} from './copySplitModel';
import { dollarsIn, type NumberRule } from './numberRule';
import { type ToolsText } from './ToolsText';
import { ValueOrMissing } from './ValueOrMissing';

const FUNDED_RISK_RULE: NumberRule = {
    max: Number.MAX_SAFE_INTEGER,
    min: 0.01,
};

enum CopySplitFigure {
    Cost = 'cost',
    CycleNet = 'cycle-net',
    DaysToPass = 'days-to-pass',
    EvalPass = 'eval-pass',
    MonthlyNet = 'monthly-net',
    NetPerFee = 'net-per-fee',
}

const MAIN_FIGURES: ReadonlySet<CopySplitFigure> = new Set([
    CopySplitFigure.Cost,
    CopySplitFigure.EvalPass,
    CopySplitFigure.MonthlyNet,
]);

export default function CopySplitSection() {
    const toolsText = useText('propTools');
    const { t } = toolsText;
    const writeError = useErrorText();
    const engineText = useText('propEngine');
    const { state: calculatorState } = useCalculatorInputs();
    const { rulebook, rulebookSource, variant } = useBankrollVariant();
    const totalRiskId = useId();
    const splitsId = useId();
    const fundedRiskId = useId();
    const [fundedRiskText, setFundedRiskText] = useState<null | string>(null);
    const fundedRiskShown =
        fundedRiskText ?? String(rulebook.funded.riskCents / CENTS_PER_DOLLAR);
    const fundedRisk = dollarsIn(fundedRiskShown, FUNDED_RISK_RULE);
    const fundedVariant = useMemo(
        () =>
            fundedRisk === null
                ? null
                : bankrollVariantWithFundedRisk(variant, fundedRisk),
        [fundedRisk, variant],
    );
    const [text, setText] = useState(() => {
        const defaults = defaultCopySplitInputs(
            variant.base.riskPerTrade,
            calculatorState.copyAccounts,
        );
        return {
            splits: defaults.splits.join(', '),
            totalRisk: String(defaults.totalRisk),
        };
    });
    const parsed = useMemo(() => parseCopySplitInputs(text), [text]);
    const totalRiskIssue = useMemo(
        () =>
            parseCopySplitInputs({ splits: '1', totalRisk: text.totalRisk })
                .issue,
        [text.totalRisk],
    );
    const splitsIssue = useMemo(
        () =>
            parseCopySplitInputs({ splits: text.splits, totalRisk: '1' }).issue,
        [text.splits],
    );
    const funded = useMemo<CopySplitFundedSizing>(
        () => ({
            parameters: rulebook.funded,
            source: copySplitFundedSourceOf(rulebookSource),
        }),
        [rulebook, rulebookSource],
    );
    const { objective } = calculatorState;

    const requestKey =
        fundedVariant === null || parsed.inputs === null
            ? null
            : stableJson({
                  funded,
                  inputs: parsed.inputs,
                  objective,
                  variant: fundedVariant,
              });
    const debouncedRequestKey = useDebouncedValue(requestKey, SIM_DEBOUNCE_MS);
    const buildRequest = useCallback(
        (runId: number) =>
            fundedVariant === null || parsed.inputs === null
                ? null
                : copySplitRequest(
                      fundedVariant,
                      parsed.inputs,
                      objective,
                      funded,
                      runId,
                  ),
        [funded, fundedVariant, objective, parsed.inputs],
    );
    const worker = useToolsRequest(debouncedRequestKey, buildRequest);

    const hasRequest = parsed.inputs !== null && fundedVariant !== null;
    const isComputing =
        hasRequest &&
        (isAwaitingToolsResult(worker.state) ||
            requestKey !== debouncedRequestKey);
    const result =
        hasRequest &&
        worker.state.phase === ToolsWorkerPhase.Succeeded &&
        worker.state.result.kind === ToolsResponseKind.CopySplit
            ? worker.state.result.result
            : null;
    const failureReason =
        worker.state.phase === ToolsWorkerPhase.Failed
            ? worker.state.reason
            : null;
    const shownResult = useLastResult(result);
    const header =
        shownResult === null
            ? null
            : copySplitHeader(toolsText, engineText, shownResult);
    const rows =
        shownResult === null ? [] : copySplitRowViews(toolsText, shownResult);
    const notes = [header?.noiseNote, header?.note].filter(
        (note) => typeof note === 'string',
    );
    const isOutdated =
        shownResult !== null && (!hasRequest || failureReason !== null);
    const hasEval = !calculatorState.plan.isInstantFunded;
    const columns = useMemo(
        () => copySplitColumns(toolsText, hasEval),
        [hasEval, toolsText],
    );

    return (
        <section aria-labelledby="copy-split-heading">
            <ToolPanel
                description={
                    isOutdated
                        ? t(
                              hasRequest
                                  ? 'copySplit.previous'
                                  : 'copySplit.unchanged',
                          )
                        : (header?.trialsText ?? (
                              <PendingSentence
                                  className="w-8"
                                  write={(trials) =>
                                      t('copySplit.trials', { trials })
                                  }
                              />
                          ))
                }
                info={
                    <>
                        <p>{t('copySplit.info')}</p>
                        {header === null ? null : (
                            <ul className="list-disc pl-4">
                                {header.basisLines.map((line) => (
                                    <li key={line}>{line}</li>
                                ))}
                            </ul>
                        )}
                    </>
                }
                isComputing={isComputing}
                title={t('copySplit.title')}
                titleId="copy-split-heading"
            >
                <RulebookSourceNotice source={rulebookSource} />
                <FieldRow columns={3}>
                    <CheckedField
                        error={totalRiskIssue}
                        id={totalRiskId}
                        info={t('copySplit.totalRiskInfo')}
                        label={t('copySplit.totalRisk')}
                        onTextChange={(totalRisk) =>
                            setText((current) => ({ ...current, totalRisk }))
                        }
                        text={text.totalRisk}
                    />
                    <CheckedField
                        error={splitsIssue}
                        id={splitsId}
                        info={t('copySplit.splitsInfo')}
                        label={t('copySplit.splits')}
                        onTextChange={(splits) =>
                            setText((current) => ({ ...current, splits }))
                        }
                        shape={TypedNumberShape.List}
                        text={text.splits}
                    />
                    <CheckedField
                        error={
                            fundedRisk === null
                                ? t('copySplit.fundedRiskInvalid')
                                : null
                        }
                        id={fundedRiskId}
                        info={t('copySplit.fundedRiskInfo')}
                        label={t('copySplit.fundedRisk')}
                        onTextChange={setFundedRiskText}
                        text={fundedRiskShown}
                    />
                </FieldRow>
                {failureReason !== null && hasRequest && (
                    <Alert variant="destructive">
                        <AlertDescription>{failureReason}</AlertDescription>
                    </Alert>
                )}
                {(rows.length > 0 || isComputing) && (
                    <DataTable
                        className={isOutdated ? 'opacity-50' : undefined}
                        columns={columns}
                        data={[...rows]}
                        isLoading={isComputing && rows.length === 0}
                        kind={DataTableKind.Sequence}
                        rowId={(row) => String(row.splitCount)}
                        rowMessage={(row) =>
                            row.isRefused ? (
                                <WarningNote>
                                    {row.refusal === null
                                        ? t('copySplit.refusedWithoutReason')
                                        : t('copySplit.refused', {
                                              reason: writeError(row.refusal),
                                          })}
                                </WarningNote>
                            ) : undefined
                        }
                        skeletonRows={parsed.inputs?.splits.length}
                    />
                )}
                {notes.length > 0 && <InfoNote>{notes.join(' ')}</InfoNote>}
            </ToolPanel>
        </section>
    );
}

function copySplitColumns(
    { t }: ToolsText,
    hasEval: boolean,
): DataTableColumn<CopySplitRowView>[] {
    const figure = (
        id: CopySplitFigure,
        header: string,
        valueOf: (row: CopySplitRowView) => null | string,
        reason = t('missingReason.copySplit'),
    ): DataTableColumn<CopySplitRowView> => ({
        cell: ({ row: { original: row } }) => (
            <ValueOrMissing reason={reason} value={valueOf(row)} />
        ),
        header,
        id,
        meta: {
            cardPriority: MAIN_FIGURES.has(id)
                ? DataTableCardPriority.Main
                : undefined,
            kind: DataTableColumnKind.Number,
        },
    });
    return [
        {
            cell: ({ row: { original: row } }) => (
                <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                    {row.label}
                    {row.isWithinNoise && (
                        <Badge>{t('copySplit.withinNoise')}</Badge>
                    )}
                    {row.contracts !== null && (
                        <span className="block w-full text-xs font-normal text-muted-foreground">
                            {row.contracts}
                        </span>
                    )}
                </span>
            ),
            header: t('copySplit.split'),
            id: 'split',
            meta: { isLongText: true, isRowHeader: true },
        },
        figure(
            CopySplitFigure.MonthlyNet,
            t('copySplit.monthlyNet'),
            (row) => row.monthlyNet,
        ),
        figure(
            CopySplitFigure.CycleNet,
            t('copySplit.cycleNet'),
            (row) => row.cycleNet,
        ),
        ...(hasEval
            ? [
                  figure(
                      CopySplitFigure.EvalPass,
                      t('column.evalPass'),
                      (row) => row.passRate,
                  ),
                  figure(
                      CopySplitFigure.DaysToPass,
                      t('column.days'),
                      (row) => row.daysToPass,
                      t('missingReason.copySplitDays'),
                  ),
              ]
            : []),
        figure(CopySplitFigure.Cost, t('column.cost'), (row) => row.totalFees),
        figure(
            CopySplitFigure.NetPerFee,
            t('copySplit.netPerFee'),
            (row) => row.netPerFeeDollar,
            t('missingReason.copySplitFee'),
        ),
    ];
}

function useLastResult(result: CopySplitResult | null): CopySplitResult | null {
    const [last, setLast] = useState(result);
    if (result !== null && result !== last) setLast(result);
    return result ?? last;
}
