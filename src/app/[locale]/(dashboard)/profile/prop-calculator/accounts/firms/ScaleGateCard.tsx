'use client';

import { Circle, CircleCheck } from 'lucide-react';
import { type ReactNode } from 'react';

import { PendingBadge } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingBadge';
import {
    StatusBadge,
    StatusBadgeTone,
    StepList,
    StepRow,
} from '~/components/dashboard';
import { ToolPanel } from '~/components/ToolPanel';
import { SkeletonText } from '~/components/ui/skeleton';
import { Link } from '~/lib/i18n/navigation';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import {
    minRateSamples,
    SampleKind,
    usdCents,
    usdCentsToDollars,
} from '~/lib/prop-accounts';
import {
    noiseCentsOf,
    type ScaleGate,
    type ScaleGateInputs,
    ScaleGateStatus,
    ScaleGateUnmetCondition,
} from '~/lib/prop-accounts/bankroll';
import { routes } from '~/lib/site/routes';

type FirmsText = TextContext<'propAccountPages.firms'>;

const CONDITIONS = [
    ScaleGateUnmetCondition.EvalAttemptsBelowThreshold,
    ScaleGateUnmetCondition.FundedAccountsBelowThreshold,
    ScaleGateUnmetCondition.TradesBelowThreshold,
    ScaleGateUnmetCondition.CohortSampleBelowThreshold,
    ScaleGateUnmetCondition.PooledNetNotBeyondNoise,
    ScaleGateUnmetCondition.CohortMultipleNotAboveOne,
] as const;

export function ScaleGateCard({
    inputs,
    scaleGate,
}: {
    readonly inputs: null | ScaleGateInputs;
    readonly scaleGate: null | ScaleGate;
}) {
    const text = useText('propAccountPages.firms');
    const { t } = text;
    const areThresholdsMissing =
        scaleGate?.status === ScaleGateStatus.ThresholdsNotSet;
    const isMet = (condition: ScaleGateUnmetCondition) =>
        scaleGate !== null && !scaleGate.unmetConditions.includes(condition);
    return (
        <ToolPanel
            actions={
                scaleGate === null ? (
                    <PendingBadge className="w-16" />
                ) : areThresholdsMissing ? undefined : (
                    <ReadyBadge
                        isReady={scaleGate.status === ScaleGateStatus.Ready}
                    />
                )
            }
            description={t('scaleGate.description')}
            title={t('scaleGate.title')}
        >
            {areThresholdsMissing ? (
                <p className="m-0 text-sm">
                    {t.rich('scaleGate.thresholdsNotSet', {
                        link: (words: ReactNode) => (
                            <Link
                                className="underline underline-offset-4"
                                href={routes.propCalculator.accounts.rulebook}
                            >
                                {words}
                            </Link>
                        ),
                    })}
                </p>
            ) : (
                <StepList>
                    {CONDITIONS.map((condition) => (
                        <StepRow
                            detail={
                                inputs === null || scaleGate === null ? (
                                    <SkeletonText className="w-32" />
                                ) : (
                                    progressText(text, condition, inputs)
                                )
                            }
                            icon={
                                isMet(condition) ? (
                                    <CircleCheck
                                        aria-label={t('scaleGate.met')}
                                        role="img"
                                    />
                                ) : (
                                    <Circle
                                        aria-label={t('scaleGate.notMet')}
                                        className="text-ink-muted"
                                        role="img"
                                    />
                                )
                            }
                            key={condition}
                            title={t(`scaleGate.condition.${condition}`)}
                        />
                    ))}
                </StepList>
            )}
        </ToolPanel>
    );
}

function profitText(
    { format, t }: FirmsText,
    { pooledNetPerSlot }: ScaleGateInputs,
): string {
    if (pooledNetPerSlot === null) return t('scaleGate.noProfitYet');
    const profit = format.currency(usdCentsToDollars(pooledNetPerSlot.value));
    const noise = noiseCentsOf(pooledNetPerSlot);
    if (noise === null) return t('scaleGate.profitWithoutMargin', { profit });
    const needed = usdCents(Math.ceil(noise));
    return t('scaleGate.profit', {
        needed: format.currency(usdCentsToDollars(needed)),
        profit,
    });
}

function progressText(
    text: FirmsText,
    condition: ScaleGateUnmetCondition,
    inputs: ScaleGateInputs,
): string {
    const { format, t } = text;
    const countText = (count: number, kind: SampleKind) =>
        t('scaleGate.progress', {
            count: format.number(count),
            needed: format.number(minRateSamples(kind, inputs.thresholds)),
        });
    switch (condition) {
        case ScaleGateUnmetCondition.CohortMultipleNotAboveOne: {
            const multiple = inputs.cohortMultiple?.value ?? null;
            return multiple === null
                ? t('scaleGate.noReturnYet')
                : t('scaleGate.return', {
                      multiple: format.multiple(multiple),
                      needed: format.multiple(1),
                  });
        }
        case ScaleGateUnmetCondition.CohortSampleBelowThreshold: {
            return countText(
                inputs.cohortMultiple?.n ?? 0,
                SampleKind.EndedAccounts,
            );
        }
        case ScaleGateUnmetCondition.EvalAttemptsBelowThreshold: {
            return countText(inputs.evalAttempts, SampleKind.EvalAttempts);
        }
        case ScaleGateUnmetCondition.FundedAccountsBelowThreshold: {
            return countText(inputs.fundedAccounts, SampleKind.FundedAccounts);
        }
        case ScaleGateUnmetCondition.PooledNetNotBeyondNoise: {
            return profitText(text, inputs);
        }
        case ScaleGateUnmetCondition.TradesBelowThreshold: {
            return countText(inputs.trades, SampleKind.Trades);
        }
    }
}

function ReadyBadge({ isReady }: { readonly isReady: boolean }) {
    const { t } = useText('propAccountPages.firms');
    return (
        <StatusBadge
            tone={isReady ? StatusBadgeTone.Attention : StatusBadgeTone.Neutral}
        >
            {t(isReady ? 'scaleGate.ready' : 'scaleGate.notReady')}
        </StatusBadge>
    );
}
