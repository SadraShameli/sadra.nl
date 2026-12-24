import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { farmShards } from '~/cli/commands/prop/bankroll/farm/farmShards';
import { type FarmCell, farmCellSchema } from '~/lib/prop-calculator/farm';
import {
    fixedWinRateTrades,
    tradeFileText,
} from '~/lib/prop-calculator/replay';

const ID_LENGTH = 400;
const FINISHED_FARMS = 3000;

function cellInput(id: string, risk = 300, refusedShare = 0) {
    return {
        id,
        plans: [
            {
                evalRisk: { dollars: risk },
                firm: 'lucid',
                fundedRisk: { dollars: 300 },
                variant: 'flex',
            },
        ],
        refusedShare,
    };
}

function cellLines(ids: readonly string[]): string {
    return ids.map((id) => JSON.stringify(cellInput(id))).join('\n');
}

function cellOf(id: string, risk = 300, refusedShare = 0): FarmCell {
    return farmCellSchema.parse(cellInput(id, risk, refusedShare));
}

describe('farms over worker processes', () => {
    it('gives every farm to one worker and keeps farms with shared work together', () => {
        const cells = [100, 200, 300, 400].flatMap((risk) =>
            [0, 0.1, 0.25].map((refused) =>
                cellOf(`${risk}-${refused}`, risk, refused),
            ),
        );
        const shards = farmShards(cells, 4);
        expect(shards.map(({ length }) => length)).toEqual([3, 3, 3, 3]);
        for (const shard of shards) {
            const risks = shard.map(({ id }) => id.split('-', 1)[0]);
            expect(new Set(risks).size).toBe(1);
        }
    });

    it('splits one large group over the workers and starts no empty worker', () => {
        const cells = Array.from({ length: 10 }, (_, index) =>
            cellOf(String(index)),
        );
        expect(farmShards(cells, 4).map(({ length }) => length)).toEqual([
            3, 3, 3, 1,
        ]);
        expect(farmShards(cells.slice(0, 2), 4)).toHaveLength(2);
    });

    it('goes on after more finished farms than a command line can hold', () => {
        const folder = mkdtempSync(path.join(tmpdir(), 'prop-shards-'));
        const at = (name: string): string => path.join(folder, name);
        const run = () =>
            spawnSync(
                'bun',
                [
                    '--conditions',
                    'react-server',
                    path.resolve('src', 'cli', 'index.ts'),
                    'prop',
                    'bankroll',
                    'farm',
                    '--trades',
                    at('trades.csv'),
                    '--cells',
                    at('cells.jsonl'),
                    '--out',
                    at('out.jsonl'),
                    '--trades-from',
                    '2017-01-02',
                    '--trades-to',
                    '2017-06-30',
                    '--trials',
                    '2',
                ],
                { encoding: 'utf8' },
            );
        try {
            writeFileSync(
                at('trades.csv'),
                tradeFileText(
                    fixedWinRateTrades({
                        days: 100,
                        firstDay: 17_168,
                        rrRatio: 2,
                        seed: 1,
                        stopPoints: 20,
                        tradesPerDay: 1,
                        winrate: 0.45,
                    }),
                ),
            );
            writeFileSync(at('cells.jsonl'), cellLines(['first']));
            expect(run().stderr).toBe('');
            const finished = Array.from(
                { length: FINISHED_FARMS },
                (_, index) => String(index).padStart(ID_LENGTH, 'x'),
            );
            const [header = ''] = readFileSync(at('out.jsonl'), 'utf8').split(
                '\n',
                1,
            );
            writeFileSync(
                at('out.jsonl'),
                `${[header, ...finished.map((id) => JSON.stringify({ id }))].join('\n')}\n`,
            );
            writeFileSync(
                at('cells.jsonl'),
                cellLines([...finished, 'a', 'b']),
            );
            expect(run().status).toBe(0);
            const results = readFileSync(at('out.jsonl'), 'utf8')
                .trim()
                .split('\n')
                .slice(1 + FINISHED_FARMS)
                .map((line) => (JSON.parse(line) as { id: string }).id);
            expect(results.toSorted((a, b) => a.localeCompare(b))).toEqual([
                'a',
                'b',
            ]);
        } finally {
            rmSync(folder, { force: true, recursive: true });
        }
    }, 10_000);
});
