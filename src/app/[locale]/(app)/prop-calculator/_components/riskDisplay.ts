import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { RiskDisplayUnit } from '~/lib/prop-calculator/advisor';
import { EconomicsDisclosure } from '~/lib/prop-calculator/economics';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { type ToolsText } from './ToolsText';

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
    { format, t }: ToolsText,
    engineText: EngineText,
    unit: RiskDisplayUnit,
    values: RiskDisplayValues,
): RiskDisplayFormatted {
    switch (unit) {
        case RiskDisplayUnit.AccountDollars: {
            return {
                disclosure: null,
                isFallback: false,
                label: t('riskDisplay.accountDollars'),
                text: format.currency(values.accountDollars),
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
                      label: t('riskDisplay.evUnavailable'),
                      text: amountText(format, values.feeEquivalent),
                  }
                : {
                      disclosure: null,
                      isFallback: false,
                      label: t('riskDisplay.evAtStake'),
                      text: format.currency(values.evAtStake),
                  };
        }
        case RiskDisplayUnit.FeeEquivalent: {
            return {
                disclosure: feeEquivalentDisclosureOf(
                    engineText,
                    values.feeEquivalent,
                ),
                isFallback: false,
                label: t('riskDisplay.feeEquivalent'),
                text: amountText(format, values.feeEquivalent),
            };
        }
    }
}

function amountText(format: LocaleFormat, amount: null | number): string {
    return amount === null ? format.notApplicable : format.currency(amount);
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
