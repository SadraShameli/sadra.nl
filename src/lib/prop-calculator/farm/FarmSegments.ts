import { RungSizing } from '~/lib/prop-calculator/core/DayPolicy';
import { dollars, fraction } from '~/lib/prop-calculator/core/lib/units';
import { type Plan } from '~/lib/prop-calculator/core/Plan';
import { serializePlanId } from '~/lib/prop-calculator/core/PlanId';
import { TradingPhase } from '~/lib/prop-calculator/core/TradingPhase';
import {
    ReplayDiary,
    ReplayTally,
    SignalOutcome,
    type TradeReplay,
} from '~/lib/prop-calculator/replay';
import {
    FundedStage,
    LossStreak,
    newPhaseStats,
    type PayoutSink,
    runEvalAttempt,
    runFundedDays,
    TradeTotals,
} from '~/lib/prop-calculator/simulator';

import { farmDayPolicy, type FarmStage, farmStageKey } from './FarmPolicy';

export enum EvalEnd {
    GivenUp = 'given-up',
    Lost = 'lost',
    Open = 'open',
    Passed = 'passed',
}

export enum FundedEnd {
    Concluded = 'concluded',
    GivenUp = 'given-up',
    Lost = 'lost',
    Open = 'open',
}

export interface EvalSegment {
    readonly days: number;
    readonly end: EvalEnd;
    readonly signals: SignalCounts;
}

export interface FollowedAccount {
    readonly diary: ReplayDiary;
    readonly end: EvalEnd | FundedEnd;
}

export interface FundedPayout {
    readonly amount: number;
    readonly day: number;
}

export interface FundedSegment {
    readonly days: number;
    readonly end: FundedEnd;
    readonly payouts: readonly FundedPayout[];
    readonly signals: SignalCounts;
}

export interface SegmentRequest {
    readonly plan: Plan;
    readonly replay: TradeReplay;
    readonly replayKey: string;
    readonly stage: FarmStage;
    readonly startDay: number;
    readonly stream: number;
    readonly trial: number;
}

export interface SegmentRun {
    readonly horizonDays: number;
    readonly maxEvalDays: number;
    readonly seed: number;
}

export interface SegmentSource {
    readonly evaluation: FarmStage;
    readonly funded: FarmStage;
    readonly payoutKey: string;
    readonly plan: Plan;
    readonly replayKey: string;
}

export interface SignalCounts {
    readonly belowOneContract: number;
    readonly dayOver: number;
    readonly noRoom: number;
    readonly taken: number;
}

class SegmentCache<Segment> {
    private readonly groups = new Map<string, Map<number, Segment>>();

    get held(): readonly string[] {
        return this.groups.keys().toArray();
    }

    forget(groupKey: string): void {
        this.groups.delete(groupKey);
    }

    of(groupKey: string, itemKey: number, compute: () => Segment): Segment {
        let group = this.groups.get(groupKey);
        if (group === undefined) {
            group = new Map();
            this.groups.set(groupKey, group);
        }
        const known = group.get(itemKey);
        if (known !== undefined) return known;
        const segment = compute();
        group.set(itemKey, segment);
        return segment;
    }
}

const MAX_STREAMS = 64;

const REPLAY_RUN_OPTIONS = {
    commission: dollars(0),
    idleDayProbability: 0,
    intradayPathStepsPerR: undefined,
    positionSizing: null,
    rng: (): never => {
        throw new Error('A farm replays trades and draws no trade outcomes');
    },
    rrRatio: 1,
    rungSizing: RungSizing.CapToCushion,
    winrate: fraction(0),
} as const;

class PayoutDays implements PayoutSink {
    readonly payouts: FundedPayout[] = [];

    record(dayOffset: number, traderReceives: number): void {
        this.payouts.push({ amount: traderReceives, day: dayOffset });
    }
}

export class FarmSegments {
    static keysOf(source: SegmentSource): readonly string[] {
        const { evaluation, funded, payoutKey, plan, replayKey } = source;
        return [
            groupKeyOf({ plan, replayKey, stage: evaluation }),
            groupKeyOf({
                plan,
                replayKey: fundedReplayKey(replayKey, payoutKey),
                stage: funded,
            }),
        ];
    }

    private readonly evals = new SegmentCache<EvalSegment>();

    private readonly funded = new SegmentCache<FundedSegment>();

    constructor(private readonly run: SegmentRun) {}

    private itemKeyOf({ startDay, stream, trial }: SegmentRequest): number {
        return (
            (trial * (this.run.horizonDays + 1) + startDay) * MAX_STREAMS +
            stream
        );
    }

    private runEvaluation(
        request: SegmentRequest,
        diary?: ReplayDiary,
    ): EvalSegment {
        const { plan, replay, stage, startDay } = request;
        const { horizonDays, maxEvalDays } = this.run;
        const tally = new ReplayTally();
        const cursor = replay.cursor({
            ...request,
            ...(diary !== undefined && { diary }),
            giveUpBelowRoom: stage.giveUpBelowRoom,
            seed: this.run.seed,
            tally,
        });
        const daysLeft = horizonDays - startDay;
        const attempt = runEvalAttempt({
            ...REPLAY_RUN_OPTIONS,
            dayPolicy: farmDayPolicy(
                plan,
                TradingPhase.Eval,
                stage.risk,
                replay.mostEntriesInOneDay(plan),
            ),
            maxEvalDays: Math.min(maxEvalDays, daysLeft),
            plan,
            replay: cursor,
            shouldCaptureEquity: false,
            totals: new TradeTotals(),
        });
        const signals = signalCountsOf(tally);
        const { days } = attempt;
        switch (attempt.outcome) {
            case 'busted': {
                const end = cursor.isGivenUp ? EvalEnd.GivenUp : EvalEnd.Lost;
                return { days, end, signals };
            }
            case 'passed': {
                return { days, end: EvalEnd.Passed, signals };
            }
            case 'timed-out': {
                const end = days < daysLeft ? EvalEnd.GivenUp : EvalEnd.Open;
                return { days, end, signals };
            }
        }
    }

    private runFundedLife(
        request: SegmentRequest,
        diary?: ReplayDiary,
    ): FundedSegment {
        const { plan, replay, stage, startDay } = request;
        const tally = new ReplayTally();
        const cursor = replay.cursor({
            ...request,
            ...(diary !== undefined && { diary }),
            giveUpBelowRoom: stage.giveUpBelowRoom,
            seed: this.run.seed,
            tally,
        });
        const state = plan.initialState();
        plan.beginFundedPhase(state);
        const totals = new TradeTotals();
        const sink = new PayoutDays();
        const daysLeft = this.run.horizonDays - startDay;
        const life = runFundedDays({
            ...REPLAY_RUN_OPTIONS,
            dayOffsetBase: 0,
            dayPolicy: farmDayPolicy(
                plan,
                TradingPhase.Funded,
                stage.risk,
                replay.mostEntriesInOneDay(plan),
            ),
            discounts: undefined,
            equityCurve: null,
            maxDays: daysLeft,
            minRetainedCushion: plan.resolveRetainedCushion(undefined),
            payoutRequestSize: undefined,
            plan,
            replay: cursor,
            sink,
            state,
            stats: newPhaseStats(state.balance, totals, new LossStreak(totals)),
        });
        return {
            days: life.daysElapsed,
            end: fundedEndOf(life.stage, cursor.isGivenUp),
            payouts: sink.payouts,
            signals: signalCountsOf(tally),
        };
    }

    get held(): readonly string[] {
        return [...new Set([...this.evals.held, ...this.funded.held])];
    }

    forget(groupKeys: Iterable<string>): void {
        for (const key of groupKeys) {
            this.evals.forget(key);
            this.funded.forget(key);
        }
    }

    evaluation(request: SegmentRequest): EvalSegment {
        return this.evals.of(groupKeyOf(request), this.itemKeyOf(request), () =>
            this.runEvaluation(request),
        );
    }

    follow(phase: TradingPhase, request: SegmentRequest): FollowedAccount {
        const diary = new ReplayDiary();
        const { end } =
            phase === TradingPhase.Funded
                ? this.runFundedLife(request, diary)
                : this.runEvaluation(request, diary);
        return { diary, end };
    }

    fundedLife(request: SegmentRequest): FundedSegment {
        return this.funded.of(
            groupKeyOf(request),
            this.itemKeyOf(request),
            () => this.runFundedLife(request),
        );
    }
}

export function fundedReplayKey(replayKey: string, payoutKey: string): string {
    return `${replayKey}|${payoutKey}`;
}

function fundedEndOf(stage: FundedStage, isGivenUp: boolean): FundedEnd {
    switch (stage) {
        case FundedStage.Busted: {
            return isGivenUp ? FundedEnd.GivenUp : FundedEnd.Lost;
        }
        case FundedStage.Concluded:
        case FundedStage.TransferredLive: {
            return FundedEnd.Concluded;
        }
        case FundedStage.HorizonReached: {
            return FundedEnd.Open;
        }
    }
}

function groupKeyOf({
    plan,
    replayKey,
    stage,
}: Pick<SegmentRequest, 'plan' | 'replayKey' | 'stage'>): string {
    return [serializePlanId(plan.id), replayKey, farmStageKey(stage)].join('|');
}

function signalCountsOf(tally: ReplayTally): SignalCounts {
    return {
        belowOneContract: tally.countOf(SignalOutcome.BelowOneContract),
        dayOver: tally.countOf(SignalOutcome.DayOver),
        noRoom: tally.countOf(SignalOutcome.NoRoom),
        taken:
            tally.countOf(SignalOutcome.Placed) +
            tally.countOf(SignalOutcome.RoundedUp),
    };
}
