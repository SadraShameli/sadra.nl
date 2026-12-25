import {
    fundedTierOptions,
    normalizePositionSizeInput,
    positionSizeFor,
    type PositionSizeInput,
    positionSizeStatusText,
    siblingInstrumentSeverityText,
    siblingInstrumentText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/positionSize/positionSizeModel';
import {
    defaultPositionSize,
    encodePositionSize,
    PositionSizeUrlParameter,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/positionSize/positionSizeUrlState';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import {
    contractLimitAt,
    type Dollars,
    dollars,
    floorToWholeCents,
    INSTRUMENTS,
    type InstrumentSymbol,
    type Plan,
    points,
    siblingInstrumentOf,
    type TierProfitContext,
    TradingPhase,
} from '~/lib/prop-calculator';
import { type RiskDisplayUnit } from '~/lib/prop-calculator/advisor';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { routes } from '~/lib/site/routes';

export interface ContractsSizingInput {
    readonly cushionLeft: null | number;
    readonly dailyLossRoom: null | number;
    readonly instrument: InstrumentSymbol;
    readonly phase: TradingPhase;
    readonly plan: Plan;
    readonly risk: number;
    readonly stopPoints: null | number;
    readonly tierContext: null | TierProfitContext;
    readonly unit: RiskDisplayUnit;
}

export interface ContractsSizingView {
    readonly href: AppRoute;
    readonly inline: null | {
        readonly contracts: number;
        readonly fittingSibling: FittingSibling | null;
        readonly roomWarning: null | string;
        readonly siblingSeverityText: null | string;
        readonly siblingText: null | string;
        readonly statusText: string;
    };
}

interface FittingSibling {
    readonly contracts: number;
    readonly risk: number;
    readonly symbol: InstrumentSymbol;
}

export function contractsSizingOf(
    toolText: ToolPagesText,
    toolsText: ToolsText,
    engineText: EngineText,
    input: ContractsSizingInput,
): ContractsSizingView {
    const stopPoints =
        input.stopPoints !== null && input.stopPoints > 0
            ? points(input.stopPoints)
            : null;
    const state: PositionSizeInput = normalizePositionSizeInput({
        instrument: input.instrument,
        phase: input.phase,
        plan: input.plan,
        retryFee: dollars(input.plan.retryFee()),
        risk: dollars(input.risk),
        roomDollars: roomLeftOf(input),
        stopPoints: stopPoints ?? defaultPositionSize().stopPoints,
        tierProfit: tierProfitOf(input),
        unit: input.unit,
    });
    const query = encodePositionSize(
        state,
        stopPoints === null ? [PositionSizeUrlParameter.Stop] : [],
    );
    const href = `${routes.propCalculator.positionSize}?${query}` as const;
    if (stopPoints === null) return { href, inline: null };
    const result = positionSizeFor(toolText, toolsText, engineText, state);
    return {
        href,
        inline: {
            contracts: result.contracts,
            fittingSibling:
                result.contracts === 0
                    ? fittingSiblingOf(toolText, toolsText, engineText, state)
                    : null,
            roomWarning: result.contracts > 0 ? result.roomWarning : null,
            siblingSeverityText: siblingInstrumentSeverityText(
                toolText,
                result,
            ),
            siblingText: siblingInstrumentText(toolText, result),
            statusText: positionSizeStatusText(toolText, state, result),
        },
    };
}

function fittingSiblingOf(
    toolText: ToolPagesText,
    toolsText: ToolsText,
    engineText: EngineText,
    state: PositionSizeInput,
): FittingSibling | null {
    const sibling = siblingInstrumentOf(state.instrument);
    if (sibling === null) return null;
    const { contracts } = positionSizeFor(
        toolText,
        toolsText,
        engineText,
        normalizePositionSizeInput({ ...state, instrument: sibling.symbol }),
    );
    return contracts === 0
        ? null
        : {
              contracts,
              risk: contracts * sibling.pointValue * state.stopPoints,
              symbol: sibling.symbol,
          };
}

function roomLeftOf(input: ContractsSizingInput): Dollars | null {
    const known = [input.cushionLeft, input.dailyLossRoom].filter(
        (room) => room !== null,
    );
    if (known.length === 0) return null;
    const room = Math.max(0, Math.min(...known));
    return dollars(floorToWholeCents(room));
}

function tierProfitOf(input: ContractsSizingInput): Dollars | null {
    const { instrument, phase, plan, tierContext } = input;
    if (tierContext === null || phase !== TradingPhase.Funded) return null;
    const { isMicro } = INSTRUMENTS[instrument];
    const capAt = (context: TierProfitContext) =>
        contractLimitAt(plan.contractLimits, phase, isMicro, context);
    const actualCap = capAt(tierContext);
    if (actualCap === capAt(plan.tierProfitContext(plan.initialState()))) {
        return null;
    }
    const matching = fundedTierOptions(plan, instrument).filter(
        (option) => capAt(uniformTierContext(option)) === actualCap,
    );
    return matching.length === 0 ? null : dollars(Math.min(...matching));
}

function uniformTierContext(profit: number): TierProfitContext {
    return {
        peakDayCloseProfit: profit,
        peakIntradayProfit: profit,
        profit,
        sessionOpenProfit: profit,
    };
}
