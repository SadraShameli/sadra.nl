'use client';

import { useCallback } from 'react';

import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import { ToolsResponseKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatStrip } from '~/components/StatStrip';
import { FieldDescription, FieldRow } from '~/components/ui/field';
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';
import {
    bankrollPolicyText,
    nothingBoughtText,
    projectionAssumptionsText,
} from '~/lib/prop-calculator/portfolioTimeline';
import { stableJson } from '~/lib/stableJson';

import { BankrollField } from './BankrollField';
import { BankrollNumberId, SHARED_FIELDS } from './bankrollFields';
import {
    type BankrollCycleFigure,
    bankrollCycleFigures,
    bankrollCycleInput,
    bankrollProjectionFields,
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
import {
    finalBankrollItems,
    growthStatItems,
    ownGrowthItem,
} from './bankrollStatItems';
import { FoldedFields } from './FoldedFields';
import { PurchaseOutlookNote } from './PurchaseOutlookNote';
import { rulebookOwnerOf } from './rulebookSource';
import { type BankrollFields } from './useBankrollFields';
import { useBankrollVariant } from './useBankrollVariant';
import { useToolsRequest } from './useToolsRequest';

const CYCLE_FIELDS = [
    BankrollNumberId.CycleMultipleA,
    BankrollNumberId.CycleDaysA,
    BankrollNumberId.CycleMultipleB,
    BankrollNumberId.CycleDaysB,
] as const;

export function TwoStrategiesCard({
    fields,
}: {
    readonly fields: BankrollFields;
}) {
    const toolText = useText('propToolPages');
    const engineText = useText('propEngine');
    const { format, t } = useText('propToolPages.bankroll.twoStrategies');
    const { t: cycleText } = useText('propToolPages.bankroll.cycle');
    const { rulebookSource, variant: variantA } = useBankrollVariant();
    const { values } = fields;
    const {
        bankroll,
        cycleDaysA,
        cycleDaysB,
        cycleMultipleA,
        cycleMultipleB,
        horizonDays,
        riskB,
    } = values;

    const variantB =
        riskB === null ? null : bankrollVariantWithRisk(variantA, riskB);
    const policy = bankrollProjectionFields(fields);
    const canRun = variantB !== null && policy !== null;
    const requestKey = canRun
        ? stableJson({ policy, variantA, variantB })
        : null;

    const buildRequest = useCallback(
        (runId: number) => {
            const current = bankrollProjectionFields(fields);
            return current === null || values.riskB === null
                ? null
                : bankrollTwoStrategiesRequest(
                      [
                          variantA,
                          bankrollVariantWithRisk(variantA, values.riskB),
                      ],
                      current,
                      runId,
                  );
        },
        [fields, values, variantA],
    );
    const worker = useToolsRequest(requestKey, buildRequest);

    const results =
        worker.state.phase === ToolsWorkerPhase.Succeeded &&
        worker.state.result.kind === ToolsResponseKind.TwoStrategies
            ? worker.state.result.results
            : null;
    const summaries =
        results === null ? null : bankrollTwoStrategiesSummary(results);

    const cycleA = bankrollCycleInput(cycleMultipleA, cycleDaysA);
    const cycleB = bankrollCycleInput(cycleMultipleB, cycleDaysB);
    const figures =
        summaries === null ||
        cycleA === null ||
        cycleB === null ||
        bankroll === null ||
        horizonDays === null
            ? []
            : bankrollCycleFigures(bankroll, horizonDays, [cycleA, cycleB]);
    const buyingPolicy = results?.[0].buyingPolicy;

    return (
        <BankrollSection
            headingId="bankroll-two-strategies-heading"
            info={
                <>
                    <p>{t('info')}</p>
                    {results?.map((result, index) => (
                        <p key={index === 0 ? 'A' : 'B'}>
                            {toolText.t('bankroll.strategy.heading', {
                                label: index === 0 ? 'A' : 'B',
                            })}
                            {': '}
                            {projectionAssumptionsText(
                                engineText,
                                result.assumptions,
                            )}
                        </p>
                    ))}
                    {buyingPolicy !== undefined && (
                        <p>{bankrollPolicyText(engineText, buyingPolicy)}</p>
                    )}
                </>
            }
            isComputing={isAwaitingRequestedResult(canRun, worker.state)}
            title={t('title')}
        >
            <FieldRow columns={4}>
                <BankrollField fields={fields} id={BankrollNumberId.RiskB}>
                    <FieldDescription>
                        {t('riskA', {
                            risk: format.wholeOrCentsCurrency(
                                variantA.base.riskPerTrade,
                            ),
                        })}
                    </FieldDescription>
                </BankrollField>
            </FieldRow>
            {riskB === null ? null : (
                <WarningNote className="text-sm">
                    {variantA.evalDayPolicy === undefined
                        ? t('conflict', {
                              owner: rulebookOwnerOf(rulebookSource),
                          })
                        : toolText.t('bankroll.evalLadder')}
                </WarningNote>
            )}
            {summaries === null || buyingPolicy === undefined ? (
                <BankrollRunStatus
                    emptyText={t('empty')}
                    isRefused={fields.hasRefused([
                        ...SHARED_FIELDS,
                        BankrollNumberId.RiskB,
                    ])}
                    isRequested={canRun}
                    skeleton={
                        <>
                            <StrategySummary
                                label="A"
                                risk={variantA.base.riskPerTrade}
                                summary={null}
                            />
                            <StrategySummary
                                label="B"
                                risk={riskB ?? 0}
                                summary={null}
                            />
                        </>
                    }
                    state={worker.state}
                />
            ) : (
                <>
                    <PurchaseOutlookNote policy={buyingPolicy} />
                    {nothingBoughtText(engineText, buyingPolicy) === null ? (
                        <>
                            <StrategySummary
                                figure={figures[0]}
                                label="A"
                                risk={variantA.base.riskPerTrade}
                                summary={summaries[0]}
                            />
                            <StrategySummary
                                figure={figures[1]}
                                label="B"
                                risk={riskB ?? 0}
                                summary={summaries[1]}
                            />
                        </>
                    ) : null}
                </>
            )}
            <FoldedFields
                isInitiallyOpen={CYCLE_FIELDS.some(
                    (id) => fields.texts[id] !== '',
                )}
                label={cycleText('heading')}
            >
                <FieldRow columns={4} isPairedOnPhone>
                    {CYCLE_FIELDS.map((id) => (
                        <BankrollField
                            fields={fields}
                            id={id}
                            key={id}
                            place="compare"
                        />
                    ))}
                </FieldRow>
            </FoldedFields>
        </BankrollSection>
    );
}

function StrategySummary({
    figure,
    label,
    risk,
    summary,
}: {
    readonly figure?: BankrollCycleFigure;
    readonly label: string;
    readonly risk: number;
    readonly summary: BankrollProjectionSummary | null;
}) {
    const text = useText('propToolPages');
    const toolsText = useText('propTools');
    const { format, t } = text;
    return (
        <div className="flex flex-col gap-3">
            <PanelSubheading>
                {t('bankroll.strategy.headingWithRisk', {
                    label,
                    risk: format.wholeOrCentsCurrency(risk),
                })}
            </PanelSubheading>
            <StatStrip
                isLoading={summary === null}
                items={[
                    ...finalBankrollItems(text, summary),
                    ...growthStatItems(text, summary),
                    ...(figure === undefined
                        ? []
                        : [
                              ownGrowthItem(
                                  text,
                                  figure,
                                  toolsText.t('missingReason.lossOutcome'),
                              ),
                          ]),
                ]}
            />
        </div>
    );
}
