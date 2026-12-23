import { runCommand } from 'citty';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import farmCommand from '~/cli/commands/prop/bankroll/farm/command';
import { ui } from '~/cli/ui';
import {
    fixedWinRateTrades,
    tradeFileText,
} from '~/lib/prop-calculator/replay';

import { restoreExitCode } from './exitCode';

const FIRST_DAY = 17_000;

function cell(overrides: Record<string, unknown> = {}): string {
    return JSON.stringify({
        id: 'a',
        monthlyBudget: 1500,
        plans: [
            {
                commission: 1.74,
                evalRisk: { dollars: 300 },
                firm: 'ftmo-futures',
                fundedRisk: { roomShare: 0.2 },
                variant: 'growth',
            },
        ],
        ...overrides,
    });
}

function dateOf(day: number): string {
    return new Date(day * 86_400_000).toISOString().slice(0, 10);
}

function firstPayoutDays(out: string): number[] {
    return readFileSync(out, 'utf8')
        .trim()
        .split('\n')
        .slice(1)
        .map(
            (line) =>
                (JSON.parse(line) as { result: { firstPayoutDayP50: number } })
                    .result.firstPayoutDayP50,
        );
}

describe('prop bankroll farm', () => {
    const { exitCode } = process;
    let folder = '';
    const lines: string[] = [];
    const failures: string[] = [];

    async function farm(cells: string, ...rest: string[]): Promise<void> {
        const cellsFile = path.join(folder, 'cells.jsonl');
        writeFileSync(cellsFile, cells);
        await runCommand(farmCommand, {
            rawArgs: [
                '--trades',
                `futures=${path.join(folder, 'trades.csv')}`,
                '--cells',
                cellsFile,
                '--trades-from',
                dateOf(FIRST_DAY),
                '--trades-to',
                dateOf(FIRST_DAY + 270),
                '--trials',
                '20',
                ...rest,
            ],
        });
    }

    beforeEach(() => {
        folder = mkdtempSync(path.join(tmpdir(), 'prop-farm-'));
        lines.length = 0;
        failures.length = 0;
        for (const method of ['heading', 'muted', 'note', 'success'] as const) {
            vi.spyOn(ui, method).mockImplementation((text: string) => {
                lines.push(text);
            });
        }
        vi.spyOn(ui, 'fail').mockImplementation((text: string) => {
            failures.push(text);
        });
        writeFileSync(
            path.join(folder, 'trades.csv'),
            tradeFileText(
                fixedWinRateTrades({
                    days: 200,
                    firstDay: FIRST_DAY,
                    rrRatio: 2,
                    seed: 1,
                    stopPoints: 20,
                    tradesPerDay: 2,
                    winrate: 0.45,
                }),
            ),
        );
    });

    afterEach(() => {
        vi.restoreAllMocks();
        rmSync(folder, { force: true, recursive: true });
        restoreExitCode(exitCode);
    });

    it('prints one farm with its net beside the share of signals taken', async () => {
        await farm(cell());
        expect(failures).toEqual([]);
        expect(
            lines.some((line) => /net a month, mean .*of signals/.test(line)),
        ).toBe(true);
        expect(lines.join('\n')).toContain('forbidden by the firms');
    });

    it('writes the run settings and each farm once, and goes on where it stopped', async () => {
        const out = path.join(folder, 'out.jsonl');
        await farm(cell(), '--out', out);
        await farm(`${cell()}\n${cell({ id: 'b' })}`, '--out', out);
        expect(failures).toEqual([]);
        const [header, ...results] = readFileSync(out, 'utf8')
            .trim()
            .split('\n');
        expect(JSON.parse(header ?? '')).toMatchObject({
            files: [{ alias: 'futures' }],
            settings: { seed: 42, trials: 20 },
        });
        const [first, second, ...rest] = results.map(
            (line) => JSON.parse(line) as { id: string; result: unknown },
        );
        expect(rest).toEqual([]);
        expect([first?.id, second?.id]).toEqual(['a', 'b']);
        expect(second?.result).toEqual(first?.result);
    });

    it('refuses to add to the results of other settings', async () => {
        const out = path.join(folder, 'out.jsonl');
        await farm(cell(), '--out', out);
        await farm(cell({ id: 'b' }), '--out', out, '--seed', '7');
        expect(failures.join('\n')).toContain('results of another run');
    });

    it.each([
        ['an unknown field', cell({ budget: 5 }), 'line 1'],
        ['a line that is not JSON', '{', 'not valid JSON'],
        ['an id twice', `${cell()}\n${cell()}`, 'the same id'],
        [
            'winning days dropped at a firm that states them',
            cell({
                plans: [
                    {
                        evalRisk: { dollars: 100 },
                        firm: 'lucid',
                        fundedRisk: { dollars: 100 },
                        variant: 'flex',
                        winningDays: 'drop',
                    },
                ],
            }),
            'states its winning days',
        ],
        [
            'an unknown trade file',
            cell({
                plans: [
                    {
                        evalRisk: { dollars: 100 },
                        firm: 'lucid',
                        fundedRisk: { dollars: 100 },
                        trades: 'cfd',
                        variant: 'flex',
                    },
                ],
            }),
            'names no file',
        ],
    ])('refuses %s', async (_, cells, message) => {
        await farm(cells);
        expect(failures.join('\n')).toContain(message);
    });

    it('asks for payouts earlier when less room has to stay in the account', async () => {
        const out = path.join(folder, 'out.jsonl');
        const plan = {
            evalRisk: { dollars: 300 },
            firm: 'lucid',
            fundedRisk: { dollars: 300 },
            variant: 'flex',
        };
        await farm(cell({ plans: [plan] }), '--out', out);
        await farm(
            cell({ id: 'b', plans: [{ ...plan, fundedKeepRoom: 0 }] }),
            '--out',
            out,
        );
        const [usual = 0, early = 0] = firstPayoutDays(out);
        expect(early).toBeLessThan(usual);
    });

    it('books a payout as many days later as the firm writes', async () => {
        const out = path.join(folder, 'out.jsonl');
        const plan = {
            evalRisk: { dollars: 300 },
            firm: 'lucid',
            fundedRisk: { dollars: 300 },
            variant: 'flex',
        };
        await farm(cell({ plans: [plan] }), '--out', out);
        await farm(
            cell({ id: 'b', plans: [{ ...plan, payoutLagDays: 0 }] }),
            '--out',
            out,
        );
        const [written = 0, atOnce = 0] = firstPayoutDays(out);
        expect(written).toBe(atOnce + 2);
    });

    it('takes the winning days off the FTMO Futures payout when asked', async () => {
        const out = path.join(folder, 'out.jsonl');
        const plan = {
            evalRisk: { dollars: 300 },
            firm: 'ftmo-futures',
            fundedRisk: { dollars: 300 },
            variant: 'growth',
        };
        await farm(cell({ plans: [plan] }), '--out', out);
        await farm(
            cell({ id: 'b', plans: [{ ...plan, winningDays: 'drop' }] }),
            '--out',
            out,
        );
        const [kept = 0, dropped = 0] = readFileSync(out, 'utf8')
            .trim()
            .split('\n')
            .slice(1)
            .map(
                (line) =>
                    (JSON.parse(line) as { result: { paidPerMonth: number } })
                        .result.paidPerMonth,
            );
        expect(dropped).toBeGreaterThan(kept);
    });
});
