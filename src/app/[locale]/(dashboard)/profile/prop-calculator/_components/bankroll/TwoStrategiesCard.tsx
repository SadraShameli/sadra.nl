'use client';

import { useCallback, useState } from 'react';

import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import { ToolsResponseKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { MissingValue } from '~/components/MissingValue';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatStrip } from '~/components/StatStrip';
import { Separator } from '~/components/ui/separator';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import {
    type Dollars,
    fraction,
    type Fraction0to1,
} from '~/lib/prop-calculator';
import {
    bankrollPolicyText,
    nothingBoughtText,
    type ProjectionAssumptions,
    projectionAssumptionsText,
} from '~/lib/prop-calculator/portfolioTimeline';
import { stableJson } from '~/lib/stableJson';

import { BankrollField, BankrollFieldKind } from './BankrollField';
import {
    bankrollCycleDescription,
    bankrollCycleFigures,
    bankrollCycleInput,
    type BankrollProjectionSummary,
    bankrollTwoStrategiesRequest,
    bankrollTwoStrategiesSummary,
    bankrollVariantWithRisk,
} from './bankrollModel';
import {
    BankrollRunStatus,
    isAwaitingRequestedResult,
} from './BankrollRunStatus';
import { BankrollSection } from './BankrollSection';
import { growthStatItems, readyValue } from './bankrollStatItems';
import {
    type BankrollViewState,
    parseBankrollDollarsField,
    parseBankrollMultipleField,
    parseBankrollPositiveIntField,
    parseBankrollReinvestFractionField,
} from './bankrollUrlState';
import { PurchaseOutlookNote } from './PurchaseOutlookNote';
import { StrategyBRiskField } from './StrategyBRiskField';
import { useBankrollVariant } from './useBankrollVariant';
import { useToolsRequest } from './useToolsRequest';

const RISK_B_CONFLICT_MESSAGE_ID = 'bankroll-two-strategies-risk-b-conflict';

interface TwoStrategiesCardProperties {
    onChange: (patch: Partial<BankrollViewState>) => void;
    state: BankrollViewState;
}

export function TwoStrategiesCard({
    onChange,
    state,
}: TwoStrategiesCardProperties) {
    const toolText = useText('propToolPages');
    const toolsText = useText('propTools');
    const engineText = useText('propEngine');
    const { format, t } = useText('propToolPages.bankroll.twoStrategies');
    const { t: cycleText } = useText('propToolPages.bankroll.cycle');
    const { variant: variantA } = useBankrollVariant();

    const [riskB, setRiskB] = useState<Dollars | null>(null);
    const [start, setStart] = useState<Dollars | null>(null);
    const [horizonDays, setHorizonDays] = useState<null | number>(null);
    const [reinvestFraction, setReinvestFraction] =
        useState<Fraction0to1 | null>(null);

    const variantB =
        riskB === null ? null : bankrollVariantWithRisk(variantA, riskB);

    const canRun = variantB !== null && start !== null && horizonDays !== null;
    const requestKey = canRun
        ? stableJson({
              capacity: state.capacity,
              horizonDays,
              monthlyBudget: state.monthlyBudget,
              payoutLagDays: state.payoutLagDays,
              reinvestFraction,
              roundBudget: state.roundBudget,
              start,
              variantA,
              variantB,
          })
        : null;

    const buildRequest = useCallback(
        (runId: number) =>
            variantB === null || start === null || horizonDays === null
                ? null
                : bankrollTwoStrategiesRequest(
                      [variantA, variantB],
                      {
                          capacity: state.capacity,
                          horizonDays,
                          monthlyBudget: state.monthlyBudget,
                          payoutLagDays: state.payoutLagDays ?? 0,
                          reinvestFraction: reinvestFraction ?? fraction(0),
                          roundBudget: state.roundBudget,
                          start,
                      },
                      runId,
                  ),
        [
            horizonDays,
            reinvestFraction,
            start,
            state.capacity,
            state.monthlyBudget,
            state.payoutLagDays,
            state.roundBudget,
            variantA,
            variantB,
        ],
    );
    const worker = useToolsRequest(requestKey, buildRequest);

    const results =
        worker.state.phase === ToolsWorkerPhase.Succeeded &&
        worker.state.result.kind === ToolsResponseKind.TwoStrategies
            ? worker.state.result.results
            : null;
    const summaries =
        results === null ? null : bankrollTwoStrategiesSummary(results);

    const cycleA = bankrollCycleInput(
        state.compareMultipleA,
        state.compareCycleDaysA,
    );
    const cycleB = bankrollCycleInput(
        state.compareMultipleB,
        state.compareCycleDaysB,
    );
    const figures =
        summaries === null ||
        cycleA === null ||
        cycleB === null ||
        start === null ||
        horizonDays === null
            ? null
            : bankrollCycleFigures(start, horizonDays, [cycleA, cycleB]);

    return (
        <BankrollSection
            headingId="bankroll-two-strategies-heading"
            info={t('info')}
            inputs={
                <>
                    <BankrollField
                        id="bankroll-two-strategies-start"
                        info={t('startInfo')}
                        label={t('start')}
                        onChange={(raw) =>
                            setStart(parseBankrollDollarsField(raw))
                        }
                    />
                    <BankrollField
                        id="bankroll-two-strategies-horizon"
                        info={t('horizonInfo')}
                        kind={BankrollFieldKind.Integer}
                        label={t('horizon')}
                        onChange={(raw) =>
                            setHorizonDays(parseBankrollPositiveIntField(raw))
                        }
                    />
                    <BankrollField
                        id="bankroll-two-strategies-reinvest"
                        info={t('reinvestInfo')}
                        label={t('reinvest')}
                        onChange={(raw) =>
                            setReinvestFraction(
                                parseBankrollReinvestFractionField(raw),
                            )
                        }
                    />
                    <StrategyBRiskField
                        conflictId={RISK_B_CONFLICT_MESSAGE_ID}
                        id="bankroll-two-strategies-risk-b"
                        onChange={setRiskB}
                        risk={riskB}
                    />
                    <Separator />
                    <PanelSubheading info={t('cycleInfo')}>
                        {cycleText('heading')}
                    </PanelSubheading>
                    <BankrollField
                        id="bankroll-two-strategies-cycle-multiple-a"
                        info={t('cycleMultipleInfo', { label: 'A' })}
                        initial={state.compareMultipleA}
                        label={t('cycleMultiple', { label: 'A' })}
                        onChange={(raw) =>
                            onChange({
                                compareMultipleA:
                                    parseBankrollMultipleField(raw),
                            })
                        }
                    />
                    <BankrollField
                        id="bankroll-two-strategies-cycle-days-a"
                        info={t('cycleDaysInfo', { label: 'A' })}
                        initial={state.compareCycleDaysA}
                        kind={BankrollFieldKind.Integer}
                        label={t('cycleDays', { label: 'A' })}
                        onChange={(raw) =>
                            onChange({
                                compareCycleDaysA:
                                    parseBankrollPositiveIntField(raw),
                            })
                        }
                    />
                    <BankrollField
                        id="bankroll-two-strategies-cycle-multiple-b"
                        info={t('cycleMultipleInfo', { label: 'B' })}
                        initial={state.compareMultipleB}
                        label={t('cycleMultiple', { label: 'B' })}
                        onChange={(raw) =>
                            onChange({
                                compareMultipleB:
                                    parseBankrollMultipleField(raw),
                            })
                        }
                    />
                    <BankrollField
                        id="bankroll-two-strategies-cycle-days-b"
                        info={t('cycleDaysInfo', { label: 'B' })}
                        initial={state.compareCycleDaysB}
                        kind={BankrollFieldKind.Integer}
                        label={t('cycleDays', { label: 'B' })}
                        onChange={(raw) =>
                            onChange({
                                compareCycleDaysB:
                                    parseBankrollPositiveIntField(raw),
                            })
                        }
                    />
                </>
            }
            isComputing={isAwaitingRequestedResult(canRun, worker.state)}
            results={
                <>
                    {summaries === null ? (
                        <BankrollRunStatus
                            emptyText={t('empty')}
                            isRequested={canRun}
                            skeleton={
                                <>
                                    <p className="text-xs">
                                        <SkeletonText className="w-full" />
                                    </p>
                                    <StrategySummary label="A" summary={null} />
                                    <StrategySummary label="B" summary={null} />
                                </>
                            }
                            state={worker.state}
                        />
                    ) : (
                        <>
                            {results === null ? null : (
                                <>
                                    <p className="text-xs text-muted-foreground">
                                        {bankrollPolicyText(
                                            engineText,
                                            results[0].buyingPolicy,
                                        )}
                                    </p>
                                    <PurchaseOutlookNote
                                        policy={results[0].buyingPolicy}
                                    />
                                </>
                            )}
                            {results !== null &&
                            nothingBoughtText(
                                engineText,
                                results[0].buyingPolicy,
                            ) !== null ? null : (
                                <>
                                    <StrategySummary
                                        assumptions={results?.[0].assumptions}
                                        label="A"
                                        summary={summaries[0]}
                                    />
                                    <StrategySummary
                                        assumptions={results?.[1].assumptions}
                                        label="B"
                                        summary={summaries[1]}
                                    />
                                </>
                            )}
                        </>
                    )}
                    {figures === null ? null : (
                        <ul
                            aria-label={t('illustrationLabel')}
                            className="flex flex-col gap-1 text-xs text-muted-foreground"
                        >
                            {figures.map((figure, index) => (
                                <li key={index === 0 ? 'A' : 'B'}>
                                    {t.rich('illustration', {
                                        cycle: bankrollCycleDescription(
                                            toolText,
                                            figure,
                                        ),
                                        figure: () =>
                                            figure.quantity.value === null ? (
                                                <MissingValue
                                                    key="figure"
                                                    reason={toolsText.t(
                                                        'missingReason.lossOutcome',
                                                    )}
                                                />
                                            ) : (
                                                format.wholeOrCentsCurrency(
                                                    figure.quantity.value,
                                                )
                                            ),
                                        label: index === 0 ? 'A' : 'B',
                                    })}
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            }
            title={t('title')}
        />
    );
}

function StrategySummary({
    assumptions,
    label,
    summary,
}: {
    readonly assumptions?: ProjectionAssumptions;
    readonly label: string;
    readonly summary: BankrollProjectionSummary | null;
}) {
    const text = useText('propToolPages');
    const engineText = useText('propEngine');
    const { format, t } = text;
    return (
        <div className="flex flex-col gap-3">
            <PanelSubheading>
                {t('bankroll.strategy.heading', { label })}
            </PanelSubheading>
            <StatStrip
                isLoading={summary === null}
                items={[
                    {
                        id: 'final-bankroll',
                        label: t('bankroll.twoStrategies.finalBankroll'),
                        value: readyValue(
                            summary,
                            (ready) =>
                                `${format.wholeOrCentsCurrency(ready.finalCashP10)} / ${format.wholeOrCentsCurrency(ready.finalCashP50)} / ${format.wholeOrCentsCurrency(ready.finalCashP90)}`,
                        ),
                    },
                    ...growthStatItems(text, summary),
                ]}
            />
            {summary === null ? (
                <p className="text-xs">
                    <SkeletonText className="w-full" />
                </p>
            ) : (
                assumptions !== undefined && (
                    <p className="text-xs text-muted-foreground">
                        {projectionAssumptionsText(engineText, assumptions)}
                    </p>
                )
            )}
        </div>
    );
}
