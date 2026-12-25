import {
    formatRiskDisplay,
    type RiskDisplayFormatted,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/riskDisplay';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import {
    ALL_FIRMS,
    ALL_INSTRUMENTS,
    CENT_ROUNDING_TOLERANCE_IN_CENTS,
    CENTS_PER_DOLLAR,
    type ContractCount,
    contractLimitAt,
    contractsAtStop,
    dollars,
    type Dollars,
    formatOneContractRisk,
    fundedStartContractLimit,
    INSTRUMENTS,
    type InstrumentSpec,
    type InstrumentSymbol,
    minStopPoints,
    MismatchSeverity,
    type Plan,
    points,
    type Points,
    type PositionSizingConfig,
    siblingInstrumentRisk,
    type SiblingInstrumentRiskResult,
    simInputsSizingIssue,
    TierBasis,
    type TierProfitContext,
    type TradingFirm,
    TradingPhase,
} from '~/lib/prop-calculator';
import { RiskDisplayUnit } from '~/lib/prop-calculator/advisor';
import { feeEquivalentTradeRisk } from '~/lib/prop-calculator/economics';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

export enum PositionSizeOutcome {
    BelowOneContractEval = 'below-one-contract-eval',
    BelowOneContractRefused = 'below-one-contract-refused',
    Capped = 'capped',
    NoRoomToday = 'no-room-today',
    Placed = 'placed',
}

export const POSITION_SIZE_INSTRUMENTS: readonly InstrumentSpec[] =
    ALL_INSTRUMENTS;

export interface ExactRiskStop {
    exactPoints: Points;
    isTickAligned: boolean;
    riskAtTickStop: Dollars;
    tickPoints: Points;
}

export interface PositionSizeInput {
    instrument: InstrumentSymbol;
    phase: TradingPhase;
    plan: Plan;
    retryFee: Dollars;
    risk: Dollars;
    roomDollars: Dollars | null;
    stopPoints: Points;
    tierProfit: Dollars | null;
    unit: RiskDisplayUnit;
}

export interface PositionSizeResult {
    atRiskIfBustedText: null | string;
    cap: ContractCount | null;
    contracts: ContractCount;
    exactRiskStop: ExactRiskStop | null;
    feeEquivalentRisk: Dollars | null;
    fittingContracts: ContractCount;
    leftover: Dollars | null;
    minStopAtCap: null | Points;
    notes: readonly string[];
    oneContractRiskText: string;
    outcome: PositionSizeOutcome;
    placedRisk: Dollars | null;
    positionSizing: PositionSizingConfig;
    refusal: null | string;
    riskDisplay: RiskDisplayFormatted;
    roomDollars: Dollars | null;
    roomWarning: null | string;
    siblingInstrument: SiblingInstrumentRiskResult;
}

const POINTS_DISPLAY_DECIMALS = 2;

export function formatPoints(format: LocaleFormat, value: number): string {
    return format.number(value, POINTS_DISPLAY_DECIMALS);
}

export function fundedTierOptions(
    plan: Plan,
    instrument: InstrumentSymbol,
): readonly Dollars[] {
    const { isMicro } = INSTRUMENTS[instrument];
    return Object.values(TierBasis).flatMap((basis) =>
        plan.fundedContractTierBreakpoints(basis, isMicro).map(dollars),
    );
}

export function normalizePositionSizeInput(
    input: PositionSizeInput,
): PositionSizeInput {
    const phases = positionSizePhases(input.plan);
    const phase = phases.includes(input.phase)
        ? input.phase
        : (phases[0] ?? TradingPhase.Funded);
    const tierProfit =
        phase === TradingPhase.Funded &&
        input.tierProfit !== null &&
        fundedTierOptions(input.plan, input.instrument).includes(
            input.tierProfit,
        )
            ? input.tierProfit
            : null;
    return phase === input.phase && tierProfit === input.tierProfit
        ? input
        : { ...input, phase, tierProfit };
}

export function positionSizeFirm(plan: Plan): TradingFirm | undefined {
    return ALL_FIRMS.find((firm) => firm.plans.includes(plan));
}

export function positionSizeFor(
    text: ToolPagesText,
    toolsText: ToolsText,
    engineText: EngineText,
    input: PositionSizeInput,
): PositionSizeResult {
    const { phase, roomDollars } = input;
    const isLimitedByRoom = roomDollars !== null && roomDollars < input.risk;
    const risk = isLimitedByRoom
        ? dollars(Math.max(0, roomDollars))
        : input.risk;
    const instrument = INSTRUMENTS[input.instrument];
    const positionSizing: PositionSizingConfig = {
        instrument,
        stopPoints: input.stopPoints,
    };
    const cap = contractCap(input, positionSizing);
    const sized = contractsAtStop(risk, positionSizing, cap);
    const isRoomTooSmall =
        isLimitedByRoom &&
        sized.fittingContracts === 0 &&
        contractsAtStop(input.risk, positionSizing, cap).fittingContracts > 0;
    const { contracts: placedContracts, fittingContracts, isCapped } = sized;
    const minStopAtCap = pointsOrNull(
        cap === null ? null : minStopPoints(risk, cap, instrument.pointValue),
    );
    const exactRiskStop = exactRiskStopFor(risk, placedContracts, instrument);
    const outcome = isRoomTooSmall
        ? PositionSizeOutcome.NoRoomToday
        : outcomeOf(fittingContracts, isCapped, phase);
    const feeEquivalentRisk = feeEquivalentRiskFor({ ...input, risk });
    const siblingInstrument = siblingInstrumentRisk({
        contracts: placedContracts,
        instrument,
        room: input.roomDollars ?? input.plan.drawdownFor(phase).amount,
        stopPoints: input.stopPoints,
    });
    return {
        atRiskIfBustedText: atRiskIfBustedTextFor(text, input),
        cap,
        contracts: placedContracts,
        exactRiskStop,
        feeEquivalentRisk,
        fittingContracts,
        leftover: isCapped ? null : dollars(sized.leftover),
        minStopAtCap,
        notes: [
            ...belowOneContractNotes(
                text,
                engineText,
                outcome,
                input.risk,
                positionSizing,
            ),
            ...(isCapped
                ? cappedNotes(
                      text,
                      { ...input, risk },
                      fittingContracts,
                      cap,
                      exactRiskStop,
                  )
                : exactStopNotes(
                      text,
                      risk,
                      placedContracts,
                      instrument,
                      exactRiskStop,
                  )),
        ],
        oneContractRiskText: formatOneContractRisk(engineText, positionSizing),
        outcome,
        placedRisk: isCapped ? null : dollars(sized.placedRisk),
        positionSizing,
        refusal:
            outcome === PositionSizeOutcome.BelowOneContractRefused
                ? simInputsSizingIssue({
                      instrument: input.instrument,
                      riskPerTrade: input.risk,
                      stopPoints: input.stopPoints,
                  })
                : null,
        riskDisplay: formatRiskDisplay(toolsText, engineText, input.unit, {
            accountDollars: risk,
            evAtStake: null,
            feeEquivalent: feeEquivalentRisk,
        }),
        roomDollars,
        roomWarning:
            isLimitedByRoom && fittingContracts > 0
                ? text.t('positionSize.note.limitedByRoom', {
                      risk: text.format.wholeOrCentsCurrency(input.risk),
                      room: text.format.wholeOrCentsCurrency(roomDollars),
                  })
                : isRoomTooSmall
                  ? text.t('positionSize.status.noRoomToday', {
                        contractRisk: formatOneContractRisk(
                            engineText,
                            positionSizing,
                        ),
                        room: text.format.wholeOrCentsCurrency(roomDollars),
                        symbol: instrument.symbol,
                    })
                  : null,
        siblingInstrument,
    };
}

export function positionSizePhases(plan: Plan): readonly TradingPhase[] {
    return plan.isInstantFunded
        ? [TradingPhase.Funded]
        : [TradingPhase.Eval, TradingPhase.Funded];
}

export function positionSizeStatusText(
    { format, t }: ToolPagesText,
    input: PositionSizeInput,
    result: PositionSizeResult,
): string {
    const { symbol } = result.positionSizing.instrument;
    const contractRisk = result.oneContractRiskText;
    const stop = result.exactRiskStop;
    const placement = {
        contracts: String(result.contracts),
        hasStop: stop === null ? 'no' : 'yes',
        stop: stop === null ? '' : formatPoints(format, stop.tickPoints),
        stopRisk:
            stop === null
                ? ''
                : format.wholeOrCentsCurrency(stop.riskAtTickStop),
        symbol,
    } as const;
    switch (result.outcome) {
        case PositionSizeOutcome.BelowOneContractEval: {
            return t('positionSize.status.belowOneContractEval', {
                contractRisk,
                symbol,
            });
        }
        case PositionSizeOutcome.BelowOneContractRefused: {
            return t('positionSize.status.belowOneContractRefused', {
                contractRisk,
                symbol,
            });
        }
        case PositionSizeOutcome.Capped: {
            return t('positionSize.status.capped', {
                ...placement,
                phase: input.phase,
            });
        }
        case PositionSizeOutcome.NoRoomToday: {
            return t('positionSize.status.noRoomToday', {
                contractRisk,
                room: format.wholeOrCentsCurrency(
                    result.roomDollars ?? dollars(0),
                ),
                symbol,
            });
        }
        case PositionSizeOutcome.Placed: {
            return t('positionSize.status.placed', {
                ...placement,
                hasLeftover: result.leftover === null ? 'no' : 'yes',
                leftover:
                    result.leftover === null
                        ? ''
                        : format.wholeOrCentsCurrency(result.leftover),
            });
        }
    }
}

export function positionSizeUnits(
    phase: TradingPhase,
): readonly RiskDisplayUnit[] {
    return phase === TradingPhase.Eval
        ? [RiskDisplayUnit.AccountDollars, RiskDisplayUnit.FeeEquivalent]
        : [RiskDisplayUnit.AccountDollars];
}

export function siblingInstrumentSeverityText(
    { t }: ToolPagesText,
    result: PositionSizeResult,
): null | string {
    switch (result.siblingInstrument.severity) {
        case MismatchSeverity.ExceedsPlannedRisk: {
            return t('positionSize.sibling.exceedsPlannedRisk');
        }
        case MismatchSeverity.ExceedsRoom: {
            return t(
                result.roomDollars === null
                    ? 'positionSize.sibling.exceedsBudget'
                    : 'positionSize.sibling.exceedsRoom',
            );
        }
        case MismatchSeverity.None: {
            return null;
        }
    }
}

export function siblingInstrumentText(
    { format, t }: ToolPagesText,
    result: PositionSizeResult,
): null | string {
    const { sibling, siblingRisk } = result.siblingInstrument;
    return sibling === null || siblingRisk === null || result.contracts === 0
        ? null
        : t('positionSize.sibling.risk', {
              contracts: String(result.contracts),
              risk: format.wholeOrCentsCurrency(dollars(siblingRisk)),
              symbol: sibling.symbol,
          });
}

function atRiskIfBustedTextFor(
    { format, t }: ToolPagesText,
    input: PositionSizeInput,
): null | string {
    return input.phase === TradingPhase.Eval
        ? t('positionSize.note.atRiskIfBusted', {
              fee: format.wholeOrCentsCurrency(input.retryFee),
          })
        : null;
}

function belowOneContractNotes(
    { format, t }: ToolPagesText,
    engineText: EngineText,
    outcome: PositionSizeOutcome,
    risk: Dollars,
    positionSizing: PositionSizingConfig,
): string[] {
    if (outcome !== PositionSizeOutcome.BelowOneContractEval) return [];
    return [
        t('positionSize.note.belowOneContract', {
            contractRisk: formatOneContractRisk(engineText, positionSizing),
            risk: format.wholeOrCentsCurrency(risk),
            stop: format.exact(positionSizing.stopPoints),
            symbol: positionSizing.instrument.symbol,
        }),
    ];
}

function cappedNotes(
    { format, t }: ToolPagesText,
    input: PositionSizeInput,
    fittingContracts: ContractCount,
    cap: ContractCount | null,
    exactRiskStop: ExactRiskStop | null,
): string[] {
    if (cap === null || exactRiskStop === null) return [];
    const { symbol, tickSize } = INSTRUMENTS[input.instrument];
    const values = {
        cap: String(cap),
        fitting: String(fittingContracts),
        phase: input.phase,
        stop: format.exact(input.stopPoints),
        symbol,
        tickRisk: format.wholeOrCentsCurrency(exactRiskStop.riskAtTickStop),
        tickStop: formatPoints(format, exactRiskStop.tickPoints),
    };
    return [
        exactRiskStop.isTickAligned
            ? t('positionSize.note.cappedOnTick', values)
            : t('positionSize.note.cappedOffTick', {
                  ...values,
                  exactStop: formatPoints(format, exactRiskStop.exactPoints),
                  risk: format.wholeOrCentsCurrency(input.risk),
                  tick: formatPoints(format, tickSize),
              }),
    ];
}

function contractCap(
    input: PositionSizeInput,
    positionSizing: PositionSizingConfig,
): ContractCount | null {
    const { phase, plan, tierProfit } = input;
    if (tierProfit === null && phase === TradingPhase.Funded) {
        return fundedStartContractLimit(plan, positionSizing);
    }
    return contractLimitAt(
        plan.contractLimits,
        phase,
        positionSizing.instrument.isMicro,
        tierProfit === null
            ? plan.tierProfitContext(plan.initialState())
            : tierContext(tierProfit),
    );
}

function exactRiskStopFor(
    risk: Dollars,
    placedContracts: ContractCount,
    instrument: InstrumentSpec,
): ExactRiskStop | null {
    const exactPoints = pointsOrNull(
        minStopPoints(risk, placedContracts, instrument.pointValue),
    );
    if (exactPoints === null) return null;
    const riskCents = wholeCents(risk);
    const tickCents = Math.round(
        instrument.pointValue * instrument.tickSize * CENTS_PER_DOLLAR,
    );
    const ticks = Math.floor(riskCents / (placedContracts * tickCents));
    const riskAtTickCents = ticks * placedContracts * tickCents;
    return {
        exactPoints,
        isTickAligned: riskAtTickCents === riskCents,
        riskAtTickStop: dollars(riskAtTickCents / CENTS_PER_DOLLAR),
        tickPoints: points(ticks * instrument.tickSize),
    };
}

function exactStopNotes(
    { format, t }: ToolPagesText,
    risk: Dollars,
    placedContracts: ContractCount,
    instrument: InstrumentSpec,
    exactRiskStop: ExactRiskStop | null,
): string[] {
    if (exactRiskStop === null || exactRiskStop.isTickAligned) return [];
    return [
        t('positionSize.note.exactStop', {
            contracts: String(placedContracts),
            exactStop: formatPoints(format, exactRiskStop.exactPoints),
            risk: format.wholeOrCentsCurrency(risk),
            symbol: instrument.symbol,
            tick: formatPoints(format, instrument.tickSize),
            tickRisk: format.wholeOrCentsCurrency(exactRiskStop.riskAtTickStop),
            tickStop: formatPoints(format, exactRiskStop.tickPoints),
        }),
    ];
}

function feeEquivalentRiskFor(input: PositionSizeInput): Dollars | null {
    if (input.phase !== TradingPhase.Eval) return null;
    return feeEquivalentTradeRisk({
        evalDrawdown: input.plan.drawdown.amount,
        retryFee: input.retryFee,
        risk: input.risk,
    }).value;
}

function outcomeOf(
    fittingContracts: ContractCount,
    isCapped: boolean,
    phase: TradingPhase,
): PositionSizeOutcome {
    if (isCapped) return PositionSizeOutcome.Capped;
    if (fittingContracts > 0) return PositionSizeOutcome.Placed;
    switch (phase) {
        case TradingPhase.Eval: {
            return PositionSizeOutcome.BelowOneContractEval;
        }
        case TradingPhase.Funded: {
            return PositionSizeOutcome.BelowOneContractRefused;
        }
    }
}

function pointsOrNull(value: null | number): null | Points {
    return value === null ? null : points(value);
}

function tierContext(profit: Dollars): TierProfitContext {
    return {
        peakDayCloseProfit: profit,
        peakIntradayProfit: profit,
        profit,
        sessionOpenProfit: profit,
    };
}

function wholeCents(amount: number): number {
    return Math.floor(
        amount * CENTS_PER_DOLLAR + CENT_ROUNDING_TOLERANCE_IN_CENTS,
    );
}
