import {
    type AccountState,
    resetForNewDay,
} from '~/lib/prop-calculator/core/AccountState';
import {
    type DayPolicy,
    PolicySizing,
    shouldStopDay,
} from '~/lib/prop-calculator/core/DayPolicy';
import { isAtOrBelowWithinCentTolerance } from '~/lib/prop-calculator/core/lib/units';
import { type Plan } from '~/lib/prop-calculator/core/Plan';
import {
    isBelowOneContract,
    oneContractRisk,
} from '~/lib/prop-calculator/core/PositionSizing';
import {
    applyClosedTrade,
    resolveRiskAt,
} from '~/lib/prop-calculator/core/TradeRiskResolution';
import { TradingPhase } from '~/lib/prop-calculator/core/TradingPhase';
import {
    type OpenPosition,
    type ReplayCursor,
    type SessionTrade,
    SignalOutcome,
} from '~/lib/prop-calculator/replay';

import { type DayRunResult, endDay } from './dayEnd';
import { type PhaseStats } from './PhaseStats';
import { type DayRunOptions } from './types';

enum DayState {
    Busted = 'busted',
    Closed = 'closed',
    Open = 'open',
}

class ReplayDay {
    private readonly dayPolicy: DayPolicy;

    private entriesToday = 0;

    private lossesToday = 0;

    private readonly phase: TradingPhase;

    private readonly plan: Plan;

    private readonly state: AccountState;

    private readonly stats: PhaseStats;

    private status = DayState.Open;

    constructor(
        private readonly options: DayRunOptions,
        private readonly cursor: ReplayCursor,
    ) {
        this.dayPolicy = options.dayPolicy;
        this.phase = options.phase;
        this.plan = options.plan;
        this.state = options.state;
        this.stats = options.stats;
    }

    private get openRisk(): number {
        return this.cursor.open.reduce(
            (total, position) => total + position.atRisk,
            0,
        );
    }

    private get openWorst(): number {
        return this.cursor.open.reduce(
            (total, position) => total + position.worstPnL,
            0,
        );
    }

    private checkOpenLoss(): void {
        if (this.cursor.open.length === 0) return;
        const { phase, plan, state } = this;
        const worst = this.openWorst;
        const atWorst = {
            ...state,
            balance: state.balance + worst,
            todayPnL: state.todayPnL + worst,
        };
        const limit = plan.resolvedDailyLossLimit(state, phase);
        const floorLoss = state.threshold - state.balance;
        const dailyLoss = limit === null ? -Infinity : -limit - state.todayPnL;
        const isLockedOut = plan.isDayLockedOut(atWorst, phase);
        if (isLockedOut && dailyLoss > floorLoss) {
            this.liquidate(dailyLoss);
            this.status = plan.isDailyLossLimitTerminating(phase)
                ? DayState.Busted
                : DayState.Closed;
            return;
        }
        if (!plan.drawdownFor(phase).isBreached(atWorst)) {
            return;
        }

        this.liquidate(floorLoss);
        this.status = DayState.Busted;
    }

    private enter(trade: SessionTrade): void {
        const { cursor, dayPolicy, options, phase, plan, state } = this;
        const index = this.entriesToday;
        if (index >= dayPolicy.ladder.length) {
            cursor.tally.count(trade.strategy, SignalOutcome.DayOver);
            return;
        }
        const { positionSizing } = trade;
        const fundedCycle =
            options.phase === TradingPhase.Funded
                ? options.fundedCycle
                : undefined;
        const openRisk = this.openRisk;
        const intendedRisk =
            dayPolicy.computeRisk?.(
                {
                    ...state,
                    balance: state.balance - openRisk,
                    todayPnL: state.todayPnL - openRisk,
                },
                index,
                fundedCycle,
            ) ??
            dayPolicy.ladder[index] ??
            0;
        const placeable = this.placeableRisk(trade, intendedRisk, openRisk);
        if (placeable === null) return;
        const { affordable, rewardRisk, risk } = resolveRiskAt({
            commission: 0,
            intendedRisk: placeable,
            openRisk,
            phase,
            plan,
            positionSizing,
            rungSizing: options.rungSizing,
            sizing: PolicySizing.WholeContracts,
            state,
        });
        if (!Number.isFinite(risk)) {
            throw new TypeError(
                `runReplayDay: computed a non-finite risk (${risk})`,
            );
        }
        if (risk <= 0) {
            cursor.tally.count(trade.strategy, SignalOutcome.NoRoom);
            return;
        }
        const askedRisk = Math.min(intendedRisk, affordable);
        const isRoundedUp =
            cursor.roundsUpToOneContract &&
            !isAtOrBelowWithinCentTolerance(rewardRisk, askedRisk);
        if (isRoundedUp) {
            cursor.tally.recordRoundedUp(trade.strategy, askedRisk, rewardRisk);
        } else {
            cursor.tally.count(trade.strategy, SignalOutcome.Placed);
        }
        const commission =
            positionSizing === null
                ? 0
                : cursor.commissionPerContract *
                  Math.round(rewardRisk / oneContractRisk(positionSizing));
        cursor.open.push({
            atRisk: rewardRisk * trade.stopLossR + commission,
            bestPnL: trade.bestOpenR * rewardRisk - commission,
            exitDay: cursor.day + trade.sessionsHeld,
            exitTime: trade.exitTime,
            pnl: trade.resultR * rewardRisk - commission,
            risk: rewardRisk,
            worstPnL: trade.worstOpenR * rewardRisk - commission,
        });
        this.entriesToday += 1;
        this.checkOpenLoss();
    }

    private exit(position: OpenPosition): void {
        const { cursor, dayPolicy, phase, plan, state } = this;
        const othersBest = cursor.open.reduce(
            (total, other) =>
                other === position ? total : total + Math.max(0, other.bestPnL),
            0,
        );
        cursor.open = cursor.open.filter((other) => other !== position);
        plan.drawdownFor(phase).onTrade(
            state,
            0,
            Math.max(0, position.bestPnL) + othersBest,
        );
        applyClosedTrade(state, plan, phase, position.pnl);
        const isWon = position.pnl > 0;
        this.stats.recordTrade(
            isWon,
            position.pnl,
            state.balance,
            position.risk,
        );
        if (!isWon) this.lossesToday += 1;
        if (plan.isBust(state, phase)) {
            this.status = DayState.Busted;
            return;
        }
        this.checkOpenLoss();
        if (
            this.status === DayState.Open &&
            (plan.isDayLockedOut(state, phase) ||
                (dayPolicy.maxLossesPerDay !== null &&
                    this.lossesToday >= dayPolicy.maxLossesPerDay) ||
                shouldStopDay(
                    dayPolicy.stopRule,
                    isWon,
                    this.lossesToday,
                    state.todayPnL,
                ))
        ) {
            this.status = DayState.Closed;
        }
    }

    private liquidate(totalPnL: number): void {
        const { cursor, phase, plan, state } = this;
        const worst = this.openWorst;
        const positions = cursor.open;
        cursor.open = [];
        for (const position of positions) {
            const pnl =
                worst === 0 ? 0 : (totalPnL * position.worstPnL) / worst;
            applyClosedTrade(state, plan, phase, pnl);
            this.stats.recordTrade(false, pnl, state.balance, position.risk);
        }
    }

    private placeableRisk(
        trade: SessionTrade,
        intendedRisk: number,
        openRisk: number,
    ): null | number {
        const { cursor, phase, plan, state } = this;
        const { positionSizing, strategy } = trade;
        if (positionSizing === null || intendedRisk <= 0) return intendedRisk;
        if (cursor.roundsUpToOneContract) {
            return Math.max(intendedRisk, oneContractRisk(positionSizing));
        }
        if (isBelowOneContract(intendedRisk, positionSizing)) {
            cursor.tally.count(strategy, SignalOutcome.BelowOneContract);
            return null;
        }
        const { room } = plan.affordableRoom(state, phase, 0, openRisk);
        if (room <= 0 || isBelowOneContract(room, positionSizing)) {
            cursor.tally.count(strategy, SignalOutcome.NoRoom);
            return null;
        }
        return intendedRisk;
    }

    private settleDue(until: number): void {
        const { cursor } = this;
        const due = cursor.open
            .filter(
                (position) =>
                    position.exitDay < cursor.day ||
                    (position.exitDay === cursor.day &&
                        position.exitTime <= until),
            )
            .toSorted((a, b) => a.exitTime - b.exitTime);
        for (const position of due) {
            if (this.isBusted || !cursor.open.includes(position)) return;
            this.exit(position);
        }
    }

    get isBusted(): boolean {
        return this.status === DayState.Busted;
    }

    run(): boolean {
        const { cursor, state } = this;
        resetForNewDay(state);
        const entries = cursor.nextSession();
        this.checkOpenLoss();
        for (const trade of entries) {
            if (this.isBusted) break;
            this.settleDue(trade.entryTime);
            if (this.status === DayState.Open && cursor.takesEntries) {
                this.enter(trade);
            } else {
                cursor.tally.count(trade.strategy, SignalOutcome.DayOver);
            }
        }
        if (!this.isBusted) this.settleDue(Infinity);
        return this.entriesToday > 0;
    }
}

export function runReplayDay(
    options: DayRunOptions,
    cursor: ReplayCursor,
): DayRunResult {
    const day = new ReplayDay(options, cursor);
    const isTraded = day.run();
    if (day.isBusted) {
        cursor.loseAccount();
        return { busted: true, closedForInactivity: false, traded: isTraded };
    }
    const result = endDay(options.plan, options.phase, options.state, isTraded);
    const { balance, threshold } = options.state;
    const isGivenUp =
        !result.busted && balance - threshold < cursor.giveUpBelowRoom;
    if (isGivenUp) cursor.isGivenUp = true;
    if (isGivenUp || result.busted) cursor.loseAccount();
    return isGivenUp ? { ...result, busted: true } : result;
}
