import { formatCurrency, NOT_APPLICABLE } from '~/lib/format';
import { RiskDisplayUnit } from '~/lib/prop-calculator/advisor';
import { EconomicsDisclosure } from '~/lib/prop-calculator/economics';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

export interface RiskDisplayFormatted {
    disclosure: null | string;
    isFallback: boolean;
    label: string;
    text: string;
}

export interface RiskDisplayValues {
    accountDollars: number;
    evAtStake: null | number;
    feeEquivalent: null | number;
}

export function formatRiskDisplay(
    engineText: EngineText,
    unit: RiskDisplayUnit,
    values: RiskDisplayValues,
): RiskDisplayFormatted {
    switch (unit) {
        case RiskDisplayUnit.AccountDollars: {
            return {
                disclosure: null,
                isFallback: false,
                label: 'Account dollars',
                text: formatCurrency(values.accountDollars),
            };
        }
        case RiskDisplayUnit.EvAtStake: {
            return values.evAtStake === null
                ? {
                      disclosure: feeEquivalentDisclosureOf(
                          engineText,
                          values.feeEquivalent,
                      ),
                      isFallback: true,
                      label: 'Fee equivalent (EV at stake unavailable)',
                      text: amountText(values.feeEquivalent),
                  }
                : {
                      disclosure: null,
                      isFallback: false,
                      label: 'EV at stake',
                      text: formatCurrency(values.evAtStake),
                  };
        }
        case RiskDisplayUnit.FeeEquivalent: {
            return {
                disclosure: feeEquivalentDisclosureOf(
                    engineText,
                    values.feeEquivalent,
                ),
                isFallback: false,
                label: 'Fee equivalent',
                text: amountText(values.feeEquivalent),
            };
        }
    }
}

function amountText(amount: null | number): string {
    return amount === null ? NOT_APPLICABLE : formatCurrency(amount);
}

function feeEquivalentDisclosureOf(
    engineText: EngineText,
    amount: null | number,
): null | string {
    return amount === null
        ? null
        : engineText.t(
              `economics.disclosure.${EconomicsDisclosure.NearFreshEvalApproximation}`,
          );
}
