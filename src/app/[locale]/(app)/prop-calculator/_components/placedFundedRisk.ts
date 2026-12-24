import {
    placedFundedRisk as enginePlacedFundedRisk,
    type InstrumentSymbol,
    type PlacedFundedRisk,
    type Plan,
} from '~/lib/prop-calculator';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { type ToolsText } from './ToolsText';

export interface PlacedFundedRiskInputs {
    instrument: InstrumentSymbol | undefined;
    plan: Plan;
    riskPerTrade: number;
    stopPoints: number | undefined;
}

export function describePlacedFundedRisk(
    { format, t }: ToolsText,
    engineText: EngineText,
    { contracts, isCapped, positionSizing, risk }: PlacedFundedRisk,
): string {
    const placed = {
        contracts: String(contracts),
        risk: format.currency(risk),
        stop: format.exact(positionSizing.stopPoints),
        symbol: positionSizing.instrument.symbol,
    };
    return isCapped
        ? t('placedFundedRisk.capped', {
              ...placed,
              limit: engineText.t('core.fundedStartTierContractLimit'),
          })
        : t('placedFundedRisk.placed', placed);
}

export function placedFundedRisk({
    plan,
    ...inputs
}: PlacedFundedRiskInputs): null | PlacedFundedRisk {
    return enginePlacedFundedRisk(inputs, plan);
}
