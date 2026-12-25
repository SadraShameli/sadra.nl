'use client';

import { useCallback, useId, useMemo, useState } from 'react';

import { bankrollVariantWithFundedRisk } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/bankrollModel';
import { isAwaitingToolsResult } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/BankrollRunStatus';
import { parseBankrollDollarsField } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/bankrollUrlState';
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
import { LabelWithInfo } from '~/components/LabelWithInfo';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { TypedNumberInput } from '~/components/TypedNumberInput';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Badge } from '~/components/ui/badge';
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { Field, FieldError } from '~/components/ui/field';
import { WarningNote } from '~/components/WarningNote';
import { TypedNumberShape } from '~/lib/i18n/typedNumber';
import { useErrorText, useText } from '~/lib/i18n/useText';
import { CENTS_PER_DOLLAR } from '~/lib/prop-calculator';
import { type CopySplitFundedSizing } from '~/lib/prop-calculator/advisor/policy';
import { stableJson } from '~/lib/stableJson';

import {
    copySplitHeader,
    copySplitRequest,
    type CopySplitRowView,
    copySplitRowViews,
    defaultCopySplitInputs,
    parseCopySplitInputs,
} from './copySplitModel';
import { ValueOrMissing } from './ValueOrMissing';

enum CopySplitColumn {
    Contracts = 'contracts',
    CycleNet = 'cycle-net',
    DaysToPass = 'days-to-pass',
    EvalPass = 'eval-pass',
    MonthlyNet = 'monthly-net',
    NetPerFee = 'net-per-fee',
    Noise = 'noise',
    Split = 'split',
    TotalFees = 'total-fees',
}

interface FieldAccessibilityProps {
    'aria-describedby'?: string;
    'aria-invalid'?: true;
}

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
    const totalRiskIssueId = useId();
    const splitsIssueId = useId();
    const fundedRiskIssueId = useId();
    const [fundedRiskText, setFundedRiskText] = useState<null | string>(null);
    const fundedRiskShown =
        fundedRiskText ?? String(rulebook.funded.riskCents / CENTS_PER_DOLLAR);
    const fundedRisk = parseBankrollDollarsField(fundedRiskShown);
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
    const header =
        result === null ? null : copySplitHeader(toolsText, engineText, result);
    const rows = result === null ? [] : copySplitRowViews(toolsText, result);
    const noiseNote = header?.noiseNote ?? null;
    const hasContracts = rows.some((row) => row.contracts !== null);
    const hasNoise = rows.some((row) => row.isWithinNoise);
    const fallbackNote = header?.note ?? null;

    return (
        <section aria-labelledby="copy-split-heading">
            <ToolPanel
                description={
                    header?.trialsText ??
                    (isComputing ? (
                        <PendingSentence
                            className="w-8"
                            write={(trials) =>
                                t('copySplit.trials', { trials })
                            }
                        />
                    ) : undefined)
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
                        {noiseNote === null ? null : <p>{noiseNote}</p>}
                    </>
                }
                isComputing={isComputing}
                title={
                    header?.title ??
                    (isComputing
                        ? t('copySplit.titleObjective', {
                              objective: engineText.t(
                                  `advisor.objective.label.${objective}`,
                              ),
                          })
                        : t('copySplit.title'))
                }
                titleId="copy-split-heading"
            >
                <RulebookSourceNotice source={rulebookSource} />
                <div className="grid gap-4 md:grid-cols-3">
                    <Field data-invalid={totalRiskIssue !== null}>
                        <LabelWithInfo
                            htmlFor={totalRiskId}
                            info={t('copySplit.totalRiskInfo')}
                            label={t('copySplit.totalRisk')}
                        />
                        <TypedNumberInput
                            {...invalidFieldProps(
                                totalRiskIssue !== null,
                                totalRiskIssueId,
                            )}
                            id={totalRiskId}
                            inputMode="decimal"
                            onChange={(totalRisk) =>
                                setText((current) => ({
                                    ...current,
                                    totalRisk,
                                }))
                            }
                            value={text.totalRisk}
                        />
                        {totalRiskIssue !== null && (
                            <FieldError id={totalRiskIssueId}>
                                {writeError(totalRiskIssue)}
                            </FieldError>
                        )}
                    </Field>
                    <Field data-invalid={splitsIssue !== null}>
                        <LabelWithInfo
                            htmlFor={splitsId}
                            info={t('copySplit.splitsInfo')}
                            label={t('copySplit.splits')}
                        />
                        <TypedNumberInput
                            {...invalidFieldProps(
                                splitsIssue !== null,
                                splitsIssueId,
                            )}
                            id={splitsId}
                            onChange={(splits) =>
                                setText((current) => ({ ...current, splits }))
                            }
                            shape={TypedNumberShape.List}
                            value={text.splits}
                        />
                        {splitsIssue !== null && (
                            <FieldError id={splitsIssueId}>
                                {writeError(splitsIssue)}
                            </FieldError>
                        )}
                    </Field>
                    <Field data-invalid={fundedRisk === null}>
                        <LabelWithInfo
                            htmlFor={fundedRiskId}
                            info={t('copySplit.fundedRiskInfo')}
                            label={t('copySplit.fundedRisk')}
                        />
                        <TypedNumberInput
                            {...invalidFieldProps(
                                fundedRisk === null,
                                fundedRiskIssueId,
                            )}
                            id={fundedRiskId}
                            inputMode="decimal"
                            onChange={setFundedRiskText}
                            value={fundedRiskShown}
                        />
                        {fundedRisk === null && (
                            <FieldError id={fundedRiskIssueId}>
                                {t('copySplit.fundedRiskInvalid')}
                            </FieldError>
                        )}
                    </Field>
                </div>
                {failureReason !== null && hasRequest && (
                    <Alert variant="destructive">
                        <AlertDescription>{failureReason}</AlertDescription>
                    </Alert>
                )}
                {(rows.length > 0 || isComputing) && (
                    <DataTable
                        columns={[
                            {
                                cell: ({ row: { original: row } }) => (
                                    <span className="tabular-nums">
                                        {row.label}
                                    </span>
                                ),
                                header: t('copySplit.split'),
                                id: CopySplitColumn.Split,
                                meta: { isRowHeader: true },
                            },
                            {
                                cell: ({ row: { original: row } }) => (
                                    <span className="tabular-nums">
                                        <ValueOrMissing
                                            reason={t(
                                                'missingReason.copySplit',
                                            )}
                                            value={row.passRate}
                                        />
                                    </span>
                                ),
                                header: t('column.evalPass'),
                                id: CopySplitColumn.EvalPass,
                            },
                            {
                                cell: ({ row: { original: row } }) => (
                                    <span className="tabular-nums">
                                        <ValueOrMissing
                                            reason={t(
                                                'missingReason.copySplitDays',
                                            )}
                                            value={row.daysToPass}
                                        />
                                    </span>
                                ),
                                header: t('copySplit.daysToPass'),
                                id: CopySplitColumn.DaysToPass,
                            },
                            {
                                cell: ({ row: { original: row } }) => (
                                    <span className="tabular-nums">
                                        <ValueOrMissing
                                            reason={t(
                                                'missingReason.copySplit',
                                            )}
                                            value={row.totalFees}
                                        />
                                    </span>
                                ),
                                header: t('copySplit.totalFees'),
                                id: CopySplitColumn.TotalFees,
                            },
                            {
                                cell: ({ row: { original: row } }) => (
                                    <span className="tabular-nums">
                                        <ValueOrMissing
                                            reason={t(
                                                'missingReason.copySplit',
                                            )}
                                            value={row.monthlyNet}
                                        />
                                    </span>
                                ),
                                header: t('copySplit.monthlyNet'),
                                id: CopySplitColumn.MonthlyNet,
                            },
                            {
                                cell: ({ row: { original: row } }) => (
                                    <span className="tabular-nums">
                                        <ValueOrMissing
                                            reason={t(
                                                'missingReason.copySplit',
                                            )}
                                            value={row.cycleNet}
                                        />
                                    </span>
                                ),
                                header: t('copySplit.cycleNet'),
                                id: CopySplitColumn.CycleNet,
                            },
                            {
                                cell: ({ row: { original: row } }) => (
                                    <span className="tabular-nums">
                                        <ValueOrMissing
                                            reason={t(
                                                'missingReason.copySplitFee',
                                            )}
                                            value={row.netPerFeeDollar}
                                        />
                                    </span>
                                ),
                                header: t('copySplit.netPerFee'),
                                id: CopySplitColumn.NetPerFee,
                            },
                            ...(hasContracts
                                ? [
                                      {
                                          cell: ({
                                              row: { original: row },
                                          }) => (
                                              <span className="text-muted-foreground">
                                                  <ValueOrMissing
                                                      reason={t(
                                                          'missingReason.copySplit',
                                                      )}
                                                      value={row.contracts}
                                                  />
                                              </span>
                                          ),
                                          header: t('copySplit.contracts'),
                                          id: CopySplitColumn.Contracts,
                                      } satisfies DataTableColumn<CopySplitRowView>,
                                  ]
                                : []),
                            ...(hasNoise
                                ? [
                                      {
                                          cell: ({ row: { original: row } }) =>
                                              row.isWithinNoise ? (
                                                  <Badge>
                                                      {t(
                                                          'copySplit.withinNoise',
                                                      )}
                                                  </Badge>
                                              ) : null,
                                          header: t('copySplit.noise'),
                                          id: CopySplitColumn.Noise,
                                      } satisfies DataTableColumn<CopySplitRowView>,
                                  ]
                                : []),
                        ]}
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
                {fallbackNote === null ? null : (
                    <StatusRow title={fallbackNote} tone={StatusTone.Warn} />
                )}
            </ToolPanel>
        </section>
    );
}

function invalidFieldProps(
    isInvalid: boolean,
    issueId: string,
): FieldAccessibilityProps {
    return isInvalid
        ? { 'aria-describedby': issueId, 'aria-invalid': true }
        : {};
}
