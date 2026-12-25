'use client';

import { memo, type ReactNode, useId, useState } from 'react';

import { hasFigure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import { TypedNumberInput } from '~/components/TypedNumberInput';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '~/components/ui/field';
import { SkeletonText } from '~/components/ui/skeleton';
import { TypedNumberUnit } from '~/lib/i18n/typedNumber';
import { useText } from '~/lib/i18n/useText';
import { ScaleAtMultipleKind } from '~/lib/prop-accounts/bankroll';
import { SampleLevel } from '~/lib/prop-accounts/core';

import {
    type BankrollCardModel,
    BankrollLossRiskKind,
    enteredMonthlyBudgetCentsOf,
    scaleModelAtBudget,
} from './overviewModel';
import { InfoStack, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';

const BUDGET_FIELD_ID = 'prop-overview-candidate-budget';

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
            <div className="flex flex-col gap-1">
                <PanelSubheading>
                    {t('bankroll.lossRisk.title')}
                </PanelSubheading>
                <p className="text-sm text-muted-foreground">
                    {isPending ? (
                        <SkeletonText className="w-80" />
                    ) : (
                        lossRisk.reason
                    )}
                </p>
            </div>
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
    const budgetNoteId = useId();
    const budgetCents = enteredMonthlyBudgetCentsOf(text);
    const isBudgetInvalid = text.trim() !== '' && budgetCents === null;
    const canEnterBudget = inputs.cohortMultiple?.value != null;
    const scale = canEnterBudget
        ? scaleModelAtBudget(overviewText, inputs, budgetCents)
        : initial;
    return (
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
            {canEnterBudget && (
                <Field data-invalid={isBudgetInvalid}>
                    <FieldLabel htmlFor={BUDGET_FIELD_ID}>
                        {t('bankroll.candidateBudget')}
                    </FieldLabel>
                    <TypedNumberInput
                        aria-describedby={budgetNoteId}
                        aria-invalid={isBudgetInvalid || undefined}
                        aria-label={t('bankroll.candidateBudget')}
                        id={BUDGET_FIELD_ID}
                        inputMode="decimal"
                        onChange={setText}
                        placeholder="500"
                        unit={TypedNumberUnit.Dollar}
                        value={text}
                    />
                    {isBudgetInvalid ? (
                        <FieldError id={budgetNoteId}>
                            {t('bankroll.candidateBudgetInvalid', {
                                zero: format.currency(0),
                            })}
                        </FieldError>
                    ) : (
                        <FieldDescription id={budgetNoteId}>
                            {t('bankroll.candidateBudgetHint')}
                        </FieldDescription>
                    )}
                </Field>
            )}
            <div className={isBudgetInvalid ? 'invisible' : undefined}>
                <ScaleResult scale={scale} />
            </div>
        </div>
    );
}

function ScaleResult({
    scale,
}: {
    readonly scale: BankrollCardModel['scale'];
}) {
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
            <p className="text-sm font-medium">{scale.projectionLabel}</p>
            <p className="type-display-item tabular-nums">{scale.projected}</p>
            <p className="text-xs text-muted-foreground">
                {t('bankroll.scale.basisLine', {
                    basis: scale.budgetLabel,
                    budget: scale.budget,
                    lower: scale.intervalLower,
                    multiple: scale.multiple,
                    n: String(scale.n),
                    range: scale.hasInterval ? 'shown' : 'hidden',
                    upper: scale.intervalUpper,
                })}{' '}
                {scale.sampleLevel !== SampleLevel.Adequate &&
                    t('bankroll.scale.tooFew')}
            </p>
            {scale.cappedNote !== null && (
                <p className="text-xs text-muted-foreground">
                    {scale.cappedNote}
                </p>
            )}
        </div>
    );
}
