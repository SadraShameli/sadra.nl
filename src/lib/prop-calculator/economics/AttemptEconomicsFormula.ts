import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { type RunAttemptEconomics } from './AttemptEconomics';

interface PaidFundedPayoutInputs {
    readonly anyPayoutGivenFundedProbability: number;
    readonly expectedPayoutPerFundedAccount: number;
    readonly payoutsPerFundedAccount: number;
}

interface PaidFundedPayoutStats {
    readonly averagePayout: null | number;
    readonly payoutsPerPaidFunded: null | number;
}

export function filledEvFormulaText(
    { format, t }: EngineText,
    economics: Pick<
        RunAttemptEconomics,
        | 'attemptCost'
        | 'fundedValue'
        | 'liveTransferCashPerAttempt'
        | 'passProbability'
    >,
    resultText: string,
    trials: null | number,
): string {
    const figures = {
        attemptCost: format.currency(economics.attemptCost),
        fundedValue: format.currency(economics.fundedValue),
        pass: format.simulatedShare(economics.passProbability, trials),
        result: resultText,
    };
    return economics.liveTransferCashPerAttempt === 0
        ? t('economics.attemptEv.formula', figures)
        : t('economics.attemptEv.formulaWithLiveTransfer', {
              ...figures,
              liveTransferCash: format.currency(
                  economics.liveTransferCashPerAttempt,
              ),
          });
}

export function paidFundedPayoutStatsOf(
    outputs: PaidFundedPayoutInputs,
): PaidFundedPayoutStats {
    return {
        averagePayout: ratioOf(
            outputs.expectedPayoutPerFundedAccount,
            outputs.payoutsPerFundedAccount,
        ),
        payoutsPerPaidFunded: ratioOf(
            outputs.payoutsPerFundedAccount,
            outputs.anyPayoutGivenFundedProbability,
        ),
    };
}

function ratioOf(numerator: number, denominator: number): null | number {
    return denominator > 0 ? numerator / denominator : null;
}
