import { formatCurrency } from '~/lib/format';
import {
    placedFundedRisk as enginePlacedFundedRisk,
    type InstrumentSymbol,
    type PlacedFundedRisk,
    type Plan,
} from '~/lib/prop-calculator';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

export interface PlacedFundedRiskInputs {
    instrument: InstrumentSymbol | undefined;
    plan: Plan;
    riskPerTrade: number;
    stopPoints: number | undefined;
}

export function describePlacedFundedRisk(
    engineText: EngineText,
    { contracts, isCapped, positionSizing, risk }: PlacedFundedRisk,
): string {
    const capNote = isCapped
        ? `, capped at ${engineText.t('core.fundedStartTierContractLimit')}`
        : '';
    return `Funded risk placed in whole contracts: ${contracts} ${positionSizing.instrument.symbol} at a ${positionSizing.stopPoints} point stop, ${formatCurrency(risk)} per trade${capNote}.`;
}

export function placedFundedRisk({
    plan,
    ...inputs
}: PlacedFundedRiskInputs): null | PlacedFundedRisk {
    return enginePlacedFundedRisk(inputs, plan);
}
