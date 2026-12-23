import { describe, expect, it } from 'vitest';

import {
    FirmId,
    fraction,
    FtmoVariant,
    type Plan,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    type FarmRisk,
    FarmRiskKind,
    FarmSegments,
    stageRiskTable,
} from '~/lib/prop-calculator/farm';
import { CFD_FIRMS } from '~/lib/prop-calculator/firms';
import { fixedWinRateTrades } from '~/lib/prop-calculator/replay';

import { moneyPlan, replayOf } from '../replay/replayFixtures';

const ROOM_STEP = 10;

const EVEN: FarmRisk = { dollars: 130, kind: FarmRiskKind.Even };
const ROOM: FarmRisk = { kind: FarmRiskKind.Room, share: fraction(0.3) };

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
    it.each([
        ['an even risk in the evaluation', TradingPhase.Eval, EVEN],
        ['a share of the room in the evaluation', TradingPhase.Eval, ROOM],
        ['an even risk when funded', TradingPhase.Funded, EVEN],
        ['a share of the room when funded', TradingPhase.Funded, ROOM],
    ])(
        'says what the simulated account risked at its room, for %s',
        (_, phase, risk) => {
            const plan = moneyPlan();
            const stage = { giveUpBelowRoom: 0, risk };
            const { steps } = stageRiskTable(plan, phase, stage, ROOM_STEP);
            const segments = new FarmSegments({
                horizonDays: 40,
                maxEvalDays: 40,
                seed: 2,
            });
            const replay = replayOf(
                fixedWinRateTrades({
                    days: 200,
                    firstDay: 17_000,
                    rrRatio: 2,
                    seed: 4,
                    stopPoints: 10,
                    tradesPerDay: 1,
                    winrate: 0.3,
                }),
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
                .filter(({ room }) => room >= ROOM_STEP && room < 1900);
            expect(signals.length).toBeGreaterThan(200);
            const slack =
                risk.kind === FarmRiskKind.Room
                    ? risk.share * ROOM_STEP
                    : ROOM_STEP;
            for (const signal of signals) {
                const step = steps.findLast(
                    ({ room }) => room <= signal.room + 1e-6,
                );
                expect(step?.risk).toBeLessThanOrEqual(signal.risk + 1e-6);
                expect(signal.risk - (step?.risk ?? 0)).toBeLessThanOrEqual(
                    slack + 1e-6,
                );
            }
        },
    );

    it('never risks more than the room and ends at the daily limit', () => {
        const { dailyLossLimit, drawdown, steps } = stageRiskTable(
            twoStep(),
            TradingPhase.Funded,
            {
                giveUpBelowRoom: 0,
                risk: { dollars: 500, kind: FarmRiskKind.Even },
            },
            100,
        );
        expect(dailyLossLimit).toBe(2500);
        expect(drawdown).toBe(5000);
        expect(steps.at(-1)).toEqual({ risk: 500, room: 2500 });
        expect(steps[0]).toEqual({ risk: 100, room: 100 });
        for (const { risk, room } of steps)
            expect(risk).toBeLessThanOrEqual(room);
    });
});
