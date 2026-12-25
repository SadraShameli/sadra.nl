'use client';

import { memo, type ReactNode, useId, useState } from 'react';

import { hasFigure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import { TypedNumberInput } from '~/components/TypedNumberInput';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { ScaleAtMultipleKind } from '~/lib/prop-accounts/bankroll';
import { cn } from '~/lib/utilities';

import {
    type BankrollCardModel,
    BankrollLossRiskKind,
    enteredMonthlyBudgetCentsOf,
    scaleModelAtBudget,
} from './overviewModel';
import { InfoStack, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { SampleBadge } from './SampleBadge';

export const BankrollCard = memo(function BankrollCard({
    model,
}: {
    readonly model: BankrollCardModel;
}) {
    const { t } = useText('propOverview');
    return (
        <OverviewPanel
            info={bankrollInfoOf(model)}
            section={OverviewSectionId.Bankroll}
        >
            <StatStrip
                items={[
                    {
                        id: 'available',
                        label: t('bankroll.available'),
                        value: model.available,
                    },
                    {
                        id: 'deposits',
                        label: t('bankroll.injected'),
                        value: model.deposits,
                    },
                    {
                        id: 'reinvested-payouts',
                        label: t('bankroll.reinvested'),
                        value: model.reinvestedPayouts,
                    },
                    {
                        id: 'withdrawals',
                        label: t('bankroll.withdrawals'),
                        value: model.withdrawals,
                    },
                ]}
            />
            {model.grownFromText !== null && (
                <p className="text-sm">{model.grownFromText}</p>
            )}
            {hasFigure(model.moneyWeightedReturn) && (
                <p className="text-sm text-muted-foreground">
                    {t('bankroll.moneyWeightedReturn', {
                        value: model.moneyWeightedReturn,
                    })}
                </p>
            )}
            <LossRiskBlock lossRisk={model.lossRisk} />
            <ScaleAtMultipleLine
                initial={model.scale}
                inputs={model.scaleInputs}
            />
        </OverviewPanel>
    );
});

function bankrollInfoOf(model: BankrollCardModel): ReactNode {
    const { lossRisk } = model;
    const sampleNote =
        lossRisk.kind === BankrollLossRiskKind.Unavailable
            ? null
            : lossRisk.sampleNote;
    if (sampleNote === null && model.undatedPaidPayoutsCaveat === null) {
        return undefined;
    }
    return (
        <InfoStack>
            {sampleNote !== null && <p>{sampleNote}</p>}
            {model.undatedPaidPayoutsCaveat !== null && (
                <p>{model.undatedPaidPayoutsCaveat}</p>
            )}
        </InfoStack>
    );
}

function LossRiskBlock({
    lossRisk,
}: {
    readonly lossRisk: BankrollCardModel['lossRisk'];
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    if (lossRisk.kind === BankrollLossRiskKind.Unavailable) {
        return (
            <p className="text-sm text-muted-foreground">
                {isPending ? (
                    <SkeletonText className="w-80" />
                ) : (
                    lossRisk.reason
                )}
            </p>
        );
    }
    return (
        <div className="flex flex-col gap-2">
            <PanelSubheading>{t('bankroll.lossRisk.title')}</PanelSubheading>
            <StatStrip
                items={[
                    {
                        id: 'attempt-pays',
                        label: t('bankroll.lossRisk.attemptPays'),
                        value: lossRisk.attemptPays,
                    },
                    {
                        id: 'batch-loss',
                        label:
                            lossRisk.attemptsAtBankroll === null
                                ? t('bankroll.lossRisk.batchLoss')
                                : t('bankroll.lossRisk.batchLossAt', {
                                      attempts: lossRisk.attemptsAtBankroll,
                                  }),
                        value: lossRisk.batchLoss,
                    },
                    {
                        id: 'no-payout',
                        label: t('bankroll.lossRisk.noPayout'),
                        value: lossRisk.noPayout,
                    },
                    {
                        id: 'minimum-budget',
                        label: t('bankroll.lossRisk.minimumBudget'),
                        value: lossRisk.minimumBudget,
                    },
                ].filter((item) => hasFigure(item.value))}
            />
            {lossRisk.minimumBudgetNote !== null && (
                <p className="text-xs text-muted-foreground">
                    {lossRisk.minimumBudgetNote}
                </p>
            )}
        </div>
    );
}

function ScaleAtMultipleLine({
    initial,
    inputs,
}: {
    readonly initial: BankrollCardModel['scale'];
    readonly inputs: BankrollCardModel['scaleInputs'];
}) {
    const overviewText = useText('propOverview');
    const { format, t } = overviewText;
    const [text, setText] = useState('');
    const budgetErrorId = useId();
    const budgetCents = enteredMonthlyBudgetCentsOf(text);
    const isBudgetInvalid = text.trim() !== '' && budgetCents === null;
    const canEnterBudget = inputs.cohortMultiple?.value != null;
    const scale = canEnterBudget
        ? scaleModelAtBudget(overviewText, inputs, budgetCents)
        : initial;
    return (
        <div className="flex flex-col gap-2">
            {canEnterBudget && (
                <Field className="max-w-xs" data-invalid={isBudgetInvalid}>
                    <FieldLabel htmlFor="prop-overview-candidate-budget">
                        {t('bankroll.candidateBudget')}
                    </FieldLabel>
                    <TypedNumberInput
                        aria-describedby={
                            isBudgetInvalid ? budgetErrorId : undefined
                        }
                        aria-invalid={isBudgetInvalid || undefined}
                        aria-label={t('bankroll.candidateBudget')}
                        id="prop-overview-candidate-budget"
                        inputMode="decimal"
                        onChange={setText}
                        placeholder={t('bankroll.optional')}
                        value={text}
                    />
                    {isBudgetInvalid && (
                        <FieldError id={budgetErrorId}>
                            {t('bankroll.candidateBudgetInvalid', {
                                zero: format.currency(0),
                            })}
                        </FieldError>
                    )}
                </Field>
            )}
            <div className={cn(isBudgetInvalid && 'invisible')}>
                <ScaleLine scale={scale} />
            </div>
        </div>
    );
}

function ScaleLine({ scale }: { readonly scale: BankrollCardModel['scale'] }) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    if (scale.kind === ScaleAtMultipleKind.Unavailable) {
        return (
            <p className="text-sm text-muted-foreground">
                {isPending ? <SkeletonText className="w-72" /> : scale.reason}
            </p>
        );
    }
    return (
        <div className="flex flex-col gap-1">
            <p className="text-sm">
                {t.rich('bankroll.scale.line', {
                    budget: scale.budget,
                    label: scale.projectionLabel,
                    level: () => <SampleBadge level={scale.sampleLevel} />,
                    lower: scale.intervalLower,
                    multiple: scale.multiple,
                    n: String(scale.n),
                    projected: scale.projected,
                    range: scale.hasInterval ? 'shown' : 'hidden',
                    upper: scale.intervalUpper,
                })}
            </p>
            <p className="text-xs text-muted-foreground">
                {t('bankroll.scale.basisLine', { basis: scale.budgetLabel })}
            </p>
            {scale.cappedNote !== null && (
                <p className="text-xs text-muted-foreground">
                    {scale.cappedNote}
                </p>
            )}
        </div>
    );
}
