import { describe, expect, it } from 'vitest';

import {
    FarmBatch,
    type FarmCellOutput,
    type WorkerMemory,
} from '~/cli/commands/prop/bankroll/farm/FarmBatch';
import { InstrumentSymbol } from '~/lib/prop-calculator';
import { type FarmCell, farmCellSchema } from '~/lib/prop-calculator/farm';
import { fixedWinRateTrades } from '~/lib/prop-calculator/replay';

const FIRST_DAY = 17_000;

const cells = [200, 300].flatMap((evalRisk) =>
    [100, 200].flatMap((fundedRisk) =>
        [undefined, 0].map((fundedKeepRoom): FarmCell =>
            farmCellSchema.parse({
                id: `${evalRisk}-${fundedRisk}-${fundedKeepRoom ?? 'plan'}`,
                monthlyBudget: 1000,
                plans: [
                    {
                        evalRisk: { dollars: evalRisk },
                        firm: 'lucid',
                        fundedKeepRoom,
                        fundedRisk: { dollars: fundedRisk },
                        variant: 'flex',
                    },
                ],
            }),
        ),
    ),
);

function newBatch(): FarmBatch {
    return new FarmBatch(
        [
            {
                alias: 'trades',
                path: 'made up',
                sha256: '',
                trades: fixedWinRateTrades({
                    days: 200,
                    firstDay: FIRST_DAY,
                    rrRatio: 2,
                    seed: 1,
                    stopPoints: 20,
                    tradesPerDay: 2,
                    winrate: 0.45,
                }),
            },
        ],
        {
            blockDays: 20,
            evalDays: 60,
            horizonDays: 84,
            instrument: InstrumentSymbol.MNQ,
            range: { firstDay: FIRST_DAY, lastDay: FIRST_DAY + 270 },
            seed: 3,
            startLagDays: 0,
            trials: 10,
        },
    );
}

function runWith(memory: Pick<WorkerMemory, 'free'>): {
    collected: number;
    outputs: readonly FarmCellOutput[];
} {
    let collected = 0;
    let used = 0;
    const outputs = newBatch()
        .runAll(cells, 4, {
            collect: () => {
                collected += 1;
            },
            free: memory.free,
            used: () => {
                used += 1;
                return used;
            },
        })
        .toArray();
    return { collected, outputs };
}

describe('what a worker keeps between farms', () => {
    const alone = cells.map((cell) => newBatch().run(cell));

    it('gives the results of farms run one by one when memory is free', () => {
        const { collected, outputs } = runWith({ free: () => Infinity });
        expect(outputs).toEqual(alone);
        expect(collected).toBe(0);
    });

    it('gives the same results when memory is short, and frees what it holds', () => {
        const { collected, outputs } = runWith({ free: () => 0 });
        expect(outputs).toEqual(alone);
        expect(collected).toBeGreaterThanOrEqual(cells.length - 1);
    });

    it('asks for room for one more farm of every worker, by the largest growth it saw', () => {
        expect(runWith({ free: () => 3 }).collected).toBeGreaterThan(0);
        expect(runWith({ free: () => 4 }).collected).toBe(0);
    });
});
