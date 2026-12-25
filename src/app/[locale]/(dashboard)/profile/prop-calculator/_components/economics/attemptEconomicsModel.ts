import { kpiDescription } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/kpiDescriptions';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { withMargin } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/withMargin';
import { simulatedShareError } from '~/lib/i18n/LocaleFormat';
import {
    attemptEconomicsOfRun,
    type EconomicsReason,
    economicsReasonText,
    filledEvFormulaText,
    paidFundedPayoutStatsOf,
    perDollarText,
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

export interface AttemptEconomicsDecompositionRow extends AttemptEconomicsLabel {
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

interface AttemptEconomicsLabel {
    id: AttemptEconomicsRowId;
    infoText?: string;
    label: string;
}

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
        count: format.count(fundedCount),
    });
    const allTrials = t('economics.trials', {
        count: format.count(trialCount),
    });
    const fundedValueStandardError =
        outputs.estimates.expectedPayoutPerFundedAccount.standardError === null
            ? null
            : outputs.estimates.expectedPayoutPerFundedAccount.standardError *
              economics.copyAccounts;
    const { breakevenPassRate, fundedValueToAttemptCost } = economics;
    const expectedNet = withStandardError(
        format.currency(economics.expectedNetPerAttempt.value),
        economics.expectedNetPerAttempt.standardError,
        format.currency,
    );
    const valueTexts: Readonly<Record<AttemptEconomicsRowId, null | string>> = {
        [AttemptEconomicsRowId.AttemptPrice]: withStandardError(
            format.currency(economics.attemptCost),
            economics.attemptCostStandardError,
            format.currency,
        ),
        [AttemptEconomicsRowId.AveragePayout]:
            averagePayout === null
                ? null
                : `${format.currency(averagePayout)} ${fundedTrials}`,
        [AttemptEconomicsRowId.BreakevenPassRate]:
            breakevenPassRate.value === null
                ? null
                : `${format.percent(breakevenPassRate.value)} ${allTrials}`,
        [AttemptEconomicsRowId.FundedValue]:
            fundedCount === 0
                ? null
                : withUncertainty(
                      format.currency(economics.fundedValue),
                      fundedValueStandardError,
                      format.currency,
                      fundedTrials,
                  ),
        [AttemptEconomicsRowId.FundedValueToCost]:
            fundedCount === 0 || fundedValueToAttemptCost.value === null
                ? null
                : `${perDollarText(engineText, fundedValueToAttemptCost.value.ratio)} ${allTrials}`,
        [AttemptEconomicsRowId.PayoutGivenFunded]:
            fundedCount === 0
                ? null
                : withUncertainty(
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
        [AttemptEconomicsRowId.PayoutsPerPaidFunded]:
            payoutsPerPaidFunded === null
                ? null
                : `${format.number(payoutsPerPaidFunded, 2)} ${fundedTrials}`,
        [AttemptEconomicsRowId.PerAttemptPass]: withStandardError(
            format.simulatedShare(economics.passProbability, trialCount),
            simulatedShareError(
                economics.passProbability,
                economics.passProbabilityStandardError,
            ),
            format.percent,
        ),
    };
    return {
        decomposition: attemptEconomicsLabels(toolText, {
            basis: economics.basis,
            fundedHorizonDays: economics.fundedHorizonDays,
            hasLiveTransfer: economics.liveTransferCashPerAttempt !== 0,
        }).map((row) => ({ ...row, valueText: valueTexts[row.id] })),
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

export function attemptEconomicsLabels(
    toolText: ToolPagesText,
    {
        basis,
        fundedHorizonDays,
        hasLiveTransfer,
    }: {
        basis: RunAttemptEconomics['basis'];
        fundedHorizonDays: number;
        hasLiveTransfer: boolean;
    },
): readonly AttemptEconomicsLabel[] {
    const { t } = toolText;
    const liveTransfer = hasLiveTransfer ? 'yes' : 'no';
    return [
        {
            id: AttemptEconomicsRowId.AttemptPrice,
            label: t('economics.attemptPrice'),
        },
        {
            id: AttemptEconomicsRowId.PerAttemptPass,
            label: t('economics.perAttemptPass'),
        },
        {
            id: AttemptEconomicsRowId.PayoutGivenFunded,
            label: t('economics.payoutGivenFunded'),
        },
        {
            id: AttemptEconomicsRowId.PayoutsPerPaidFunded,
            label: t('economics.payoutsPerPaidFunded'),
        },
        {
            id: AttemptEconomicsRowId.AveragePayout,
            label: t('economics.averagePayout'),
        },
        {
            id: AttemptEconomicsRowId.FundedValue,
            label: t(`economics.fundedValue.${basis}`, {
                days: String(fundedHorizonDays),
            }),
        },
        {
            id: AttemptEconomicsRowId.BreakevenPassRate,
            infoText: kpiDescription(toolText, 'breakevenPassRate'),
            label: t('economics.breakevenPassRate', {
                hasLiveTransfer: liveTransfer,
            }),
        },
        {
            id: AttemptEconomicsRowId.FundedValueToCost,
            label: t('economics.fundedValueToCost', {
                hasLiveTransfer: liveTransfer,
            }),
        },
    ];
}

function withStandardError(
    text: string,
    standardError: null | number,
    format: (value: number) => string,
): string {
    return standardError === null || format(standardError) === format(0)
        ? text
        : withMargin(text, format(standardError));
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
