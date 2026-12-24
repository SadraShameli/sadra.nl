import { describe, expect, it } from 'vitest';

import {
    DailyLossLimitKind,
    FirmId,
    fraction,
    FtmoFuturesVariant,
    FtmoVariant,
    InstrumentSymbol,
    type Plan,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    type FarmRisk,
    FarmRiskKind,
    FarmSegments,
    riskAtRoom,
    stageRiskTable,
} from '~/lib/prop-calculator/farm';
import { ALL_FIRMS, CFD_FIRMS } from '~/lib/prop-calculator/firms';
import {
    fixedWinRateTrades,
    SignalOutcome,
} from '~/lib/prop-calculator/replay';

import { moneyPlan, replayOf } from '../replay/replayFixtures';

const ROOM_STEP = 10;

const EVEN: FarmRisk = { dollars: 130, kind: FarmRiskKind.Even };
const ROOM: FarmRisk = { kind: FarmRiskKind.Room, share: fraction(0.3) };

function growth(): Plan {
    const plan = ALL_FIRMS.find(
        ({ id }) => id === FirmId.FtmoFutures,
    )?.findPlan({
        accountSize: 50_000,
        firm: FirmId.FtmoFutures,
        variant: FtmoFuturesVariant.Growth,
    });
    if (plan === undefined) throw new Error('no Growth');
    return plan;
}

function twoStep(): Plan {
    const plan = CFD_FIRMS.find(({ id }) => id === FirmId.Ftmo)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.Ftmo,
        variant: FtmoVariant.TwoStep,
    });
    if (plan === undefined) throw new Error('no 2-Step');
    return plan;
}

describe('the risk table of a policy', () => {
    const contractPlan = growth();

    it.each([
        [
            'an even risk in the evaluation',
            moneyPlan(),
            TradingPhase.Eval,
            EVEN,
        ],
        [
            'a share of the room in the evaluation',
            moneyPlan(),
            TradingPhase.Eval,
            ROOM,
        ],
        ['an even risk when funded', moneyPlan(), TradingPhase.Funded, EVEN],
        [
            'a share of the room when funded',
            moneyPlan(),
            TradingPhase.Funded,
            ROOM,
        ],
        [
            'an even risk in contracts under a daily limit',
            contractPlan,
            TradingPhase.Funded,
            EVEN,
        ],
        [
            'a share of the room in contracts under a daily limit',
            contractPlan,
            TradingPhase.Funded,
            ROOM,
        ],
    ])(
        'says what the simulated account risked at its room, for %s',
        (_, plan, phase, risk) => {
            const stage = { giveUpBelowRoom: 0, risk };
            const table = stageRiskTable(plan, phase, stage, ROOM_STEP);
            const segments = new FarmSegments({
                horizonDays: 60,
                maxEvalDays: 60,
                seed: 2,
            });
            const replay = replayOf(
                fixedWinRateTrades({
                    days: 200,
                    firstDay: 17_000,
                    rrRatio: 4,
                    seed: 4,
                    stopPoints: 40,
                    tradesPerDay: 3,
                    winrate: 0.4,
                }),
                { fallbackInstrument: InstrumentSymbol.MNQ },
            );
            const signals = Array.from({ length: 30 }, (__, trial) =>
                segments
                    .follow(phase, {
                        plan,
                        replay,
                        replayKey: 'one',
                        stage,
                        startDay: 0,
                        stream: 0,
                        trial,
                    })
                    .diary.days.flatMap((day) => day.signals),
            )
                .flat()
                .filter(
                    ({ outcome, room }) =>
                        outcome === SignalOutcome.Placed && room >= ROOM_STEP,
                );
            const mostRoom = Math.max(...signals.map(({ room }) => room));
            expect(signals.length).toBeGreaterThan(200);
            expect(mostRoom).toBeGreaterThan(
                table.dailyLossLimit.kind === DailyLossLimitKind.Flat
                    ? table.dailyLossLimit.amount
                    : (table.steps.at(-1)?.room ?? Infinity),
            );
            const step =
                risk.kind === FarmRiskKind.Room
                    ? risk.share * ROOM_STEP
                    : ROOM_STEP;
            for (const { oneContractRisk, risk: taken, room } of signals) {
                const asked = riskAtRoom(table, room);
                const placed =
                    oneContractRisk === null
                        ? asked
                        : Math.floor(asked / oneContractRisk + 1e-9) *
                          oneContractRisk;
                const slack =
                    oneContractRisk === null
                        ? step
                        : Math.max(step, oneContractRisk);
                expect(placed).toBeLessThanOrEqual(taken + 1e-6);
                expect(taken - placed).toBeLessThanOrEqual(slack + 1e-6);
            }
        },
    );

    it('covers twice the drawdown and never risks more than the room, whatever the daily limit', () => {
        const table = stageRiskTable(
            twoStep(),
            TradingPhase.Funded,
            {
                giveUpBelowRoom: 0,
                risk: { dollars: 500, kind: FarmRiskKind.Even },
            },
            100,
        );
        expect(table.dailyLossLimit).toMatchObject({ amount: 2500 });
        expect(table.steps.at(-1)).toEqual({ risk: 500, room: 10_000 });
        for (const { risk, room } of table.steps)
            expect(risk).toBe(Math.min(500, room));
        expect(riskAtRoom(table, 99)).toBe(0);
        expect(riskAtRoom(table, 250)).toBe(200);
        expect(riskAtRoom(table, 12_000)).toBe(500);
    });
});
