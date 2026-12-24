import { kpiDescription } from '~/app/[locale]/(dashboard)/prop-calculator/_components/kpiDescriptions';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/prop-calculator/_components/ToolPagesText';
import { simulatedShareError } from '~/lib/i18n/LocaleFormat';
import {
    attemptEconomicsOfRun,
    type EconomicsReason,
    economicsReasonText,
    filledEvFormulaText,
    paidFundedPayoutStatsOf,
    ratioToOneText,
    type RunAttemptEconomics,
    type RunAttemptOutputs,
} from '~/lib/prop-calculator/economics';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { type UncertainValue } from '~/lib/prop-calculator/stats';

export enum AttemptEconomicsRowId {
    AttemptPrice = 'attempt-price',
    AveragePayout = 'average-payout',
    BreakevenPassRate = 'breakeven-pass-rate',
    FundedValue = 'funded-value',
    FundedValueToCost = 'funded-value-to-cost',
    PayoutGivenFunded = 'payout-given-funded',
    PayoutsPerPaidFunded = 'payouts-per-paid-funded',
    PerAttemptPass = 'per-attempt-pass',
}

export type AttemptEconomicsCardModel =
    | {
          readonly decomposition: null;
          readonly economics: null;
          readonly formula: null;
          readonly reason: string;
          readonly reasonCode: EconomicsReason;
      }
    | {
          readonly decomposition: readonly AttemptEconomicsDecompositionRow[];
          readonly economics: RunAttemptEconomics;
          readonly formula: string;
          readonly reason: null;
          readonly reasonCode: null;
      };

export interface AttemptEconomicsDecompositionRow {
    id: AttemptEconomicsRowId;
    infoText?: string;
    label: string;
    valueText: null | string;
}

export type AttemptEconomicsRunOutputs = RunAttemptOutputs & {
    anyPayoutGivenFundedProbability: number;
    estimates: RunAttemptOutputs['estimates'] & {
        anyPayoutGivenFundedProbability: UncertainValue;
        expectedPayoutPerFundedAccount: UncertainValue;
        payoutsPerFundedAccount: UncertainValue;
    };
    fundedPayoutValues: readonly number[];
    netValues: readonly number[];
    payoutsPerFundedAccount: number;
};

export function attemptEconomicsCardModel(
    toolText: ToolPagesText,
    engineText: EngineText,
    outputs: AttemptEconomicsRunOutputs,
    fundedHorizonDays: number,
): AttemptEconomicsCardModel {
    const { format, t } = toolText;
    const decomposition = attemptEconomicsOfRun(outputs, fundedHorizonDays);
    if (decomposition.value === null) {
        return {
            decomposition: null,
            economics: null,
            formula: null,
            reason: economicsReasonText(engineText, decomposition.reason),
            reasonCode: decomposition.reason,
        };
    }
    const economics = decomposition.value;
    const { averagePayout, payoutsPerPaidFunded } =
        paidFundedPayoutStatsOf(outputs);
    const trialCount = outputs.netValues.length;
    const fundedCount = outputs.fundedPayoutValues.length;
    const fundedTrials = t('economics.fundedTrials', {
        count: String(fundedCount),
    });
    const allTrials = t('economics.trials', { count: String(trialCount) });
    const fundedValueStandardError =
        outputs.estimates.expectedPayoutPerFundedAccount.standardError === null
            ? null
            : outputs.estimates.expectedPayoutPerFundedAccount.standardError *
              economics.copyAccounts;
    const { breakevenPassRate, fundedValueToAttemptCost } = economics;
    const liveTransfer =
        economics.liveTransferCashPerAttempt === 0 ? 'no' : 'yes';
    const expectedNet = withStandardError(
        format.currency(economics.expectedNetPerAttempt.value),
        economics.expectedNetPerAttempt.standardError,
        format.currency,
    );
    return {
        decomposition: [
            {
                id: AttemptEconomicsRowId.AttemptPrice,
                label: t('economics.attemptPrice'),
                valueText: withStandardError(
                    format.currency(economics.attemptCost),
                    economics.attemptCostStandardError,
                    format.currency,
                ),
            },
            {
                id: AttemptEconomicsRowId.PerAttemptPass,
                label: t('economics.perAttemptPass'),
                valueText: withStandardError(
                    format.simulatedShare(
                        economics.passProbability,
                        trialCount,
                    ),
                    simulatedShareError(
                        economics.passProbability,
                        economics.passProbabilityStandardError,
                    ),
                    format.percent,
                ),
            },
            {
                id: AttemptEconomicsRowId.PayoutGivenFunded,
                label: t('economics.payoutGivenFunded'),
                valueText: withUncertainty(
                    format.simulatedShare(
                        outputs.anyPayoutGivenFundedProbability,
                        fundedCount,
                    ),
                    simulatedShareError(
                        outputs.anyPayoutGivenFundedProbability,
                        outputs.estimates.anyPayoutGivenFundedProbability
                            .standardError,
                    ),
                    format.percent,
                    fundedTrials,
                ),
            },
            {
                id: AttemptEconomicsRowId.PayoutsPerPaidFunded,
                label: t('economics.payoutsPerPaidFunded'),
                valueText:
                    payoutsPerPaidFunded === null
                        ? null
                        : `${format.fixed(payoutsPerPaidFunded, 2)} ${fundedTrials}`,
            },
            {
                id: AttemptEconomicsRowId.AveragePayout,
                label: t('economics.averagePayout'),
                valueText:
                    averagePayout === null
                        ? null
                        : `${format.currency(averagePayout)} ${fundedTrials}`,
            },
            {
                id: AttemptEconomicsRowId.FundedValue,
                label: t(`economics.fundedValue.${economics.basis}`, {
                    days: String(economics.fundedHorizonDays),
                }),
                valueText: withUncertainty(
                    format.currency(economics.fundedValue),
                    fundedValueStandardError,
                    format.currency,
                    fundedTrials,
                ),
            },
            {
                id: AttemptEconomicsRowId.BreakevenPassRate,
                infoText: kpiDescription(toolText, 'breakevenPassRate'),
                label: t('economics.breakevenPassRate', {
                    hasLiveTransfer: liveTransfer,
                }),
                valueText:
                    breakevenPassRate.value === null
                        ? null
                        : `${format.percent(breakevenPassRate.value)} ${allTrials}`,
            },
            {
                id: AttemptEconomicsRowId.FundedValueToCost,
                label: t('economics.fundedValueToCost', {
                    hasLiveTransfer: liveTransfer,
                }),
                valueText:
                    fundedValueToAttemptCost.value === null
                        ? null
                        : `${t('economics.ratio', { net: ratioToOneText(engineText, fundedValueToAttemptCost.value.netToOne), ratio: ratioToOneText(engineText, fundedValueToAttemptCost.value.ratio) })} ${allTrials}`,
            },
        ],
        economics,
        formula: t('economics.evPerAttempt', {
            formula: filledEvFormulaText(
                engineText,
                economics,
                expectedNet,
                trialCount,
            ),
        }),
        reason: null,
        reasonCode: null,
    };
}

function standardErrorSuffix(
    standardError: null | number,
    format: (value: number) => string,
): string {
    return standardError === null ? '' : ` (± ${format(standardError)})`;
}

function withStandardError(
    text: string,
    standardError: null | number,
    format: (value: number) => string,
): string {
    return `${text}${standardErrorSuffix(standardError, format)}`;
}

function withUncertainty(
    text: string,
    standardError: null | number,
    format: (value: number) => string,
    nText: string,
): string {
    return standardError === null
        ? `${text} ${nText}`
        : withStandardError(text, standardError, format);
}
