import { runCommand } from 'citty';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import bankrollCompareCommand from '~/cli/commands/prop/bankroll/compare';
import projectCommand from '~/cli/commands/prop/bankroll/project';
import compareCommand from '~/cli/commands/prop/compare/command';
import optimizeFundedCommand from '~/cli/commands/prop/optimize/funded/command';
import simCommand from '~/cli/commands/prop/sim/command';
import checkCommand from '~/cli/commands/prop/trades/check';
import makeCommand from '~/cli/commands/prop/trades/make';
import { ui } from '~/cli/ui';

import { restoreExitCode } from './exitCode';

const PLAN_FLAGS = ['--firm', 'ftmo-futures', '--variant', 'growth'];

async function runSim(...flags: string[]): Promise<void> {
    await runCommand(simCommand, {
        rawArgs: [...PLAN_FLAGS, '--trials', '40', ...flags],
    });
}

describe('trade replay flags', () => {
    const { exitCode } = process;
    let folder = '';
    let file = '';
    const lines: string[] = [];
    const failures: string[] = [];

    beforeEach(async () => {
        folder = mkdtempSync(path.join(tmpdir(), 'prop-replay-'));
        file = path.join(folder, 'trades.csv');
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
        await runCommand(makeCommand, {
            rawArgs: ['--out', file, '--days', '300', '--stop-points', '10'],
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
        rmSync(folder, { recursive: true });
        restoreExitCode(exitCode);
    });

    it('replays a file, names what it replays and leaves the win-rate rows out', async () => {
        await runSim('--trades', file);
        expect(failures).toEqual([]);
        const text = lines.join('\n');
        expect(text).toContain('replay of 1200 trades by 1 strategy');
        expect(text).toContain('40% winners');
        expect(text).toMatch(/monthly net +.*on \d+% of signals/);
        expect(text).not.toContain('% WR');
        expect(text).not.toContain('random-walk');
    });

    it('prices a fixed risk and a share of the room side by side and says what the firm allows', async () => {
        await runSim('--trades', file, '--room-share', '0.2');
        expect(failures).toEqual([]);
        const rows = lines.filter((line) =>
            /^\$50K · Growth +(fixed|room) /.test(line),
        );
        expect(rows).toHaveLength(2);
        expect(rows[0]).toMatch(/fixed +allowed .*\d% ± .*of signals$/);
        expect(rows[1]).toMatch(/room +forbidden .*\d% ± .*of signals$/);
        const [passFixed, passRoom] = rows.map(
            (row) => /(\d+(?:\.\d)?)% ± /.exec(row)?.[1],
        );
        expect(passRoom).not.toBe(passFixed);
        lines.length = 0;
        await runCommand(compareCommand, {
            rawArgs: [
                '--firm',
                'lucid',
                '--trades',
                file,
                '--trials',
                '20',
                '--room-share',
                '0.2',
                '--funded-room-share',
                '0.1',
            ],
        });
        expect(failures).toEqual([]);
        expect(lines.join('\n')).toContain('10% when funded');
        expect(
            lines.filter((line) => / room +unclear /.test(line)).length,
        ).toBeGreaterThan(1);
    });

    it('repeats a typed share of the room as it was typed', async () => {
        await runSim(
            '--trades',
            file,
            '--room-share',
            '0.125',
            '--funded-room-share',
            '0.335',
        );
        expect(failures).toEqual([]);
        expect(lines.join('\n')).toContain(
            'risks 12.5% of the room left in the evaluation and 33.5% when funded',
        );
    });

    it('refuses a share of the room without a trade file', async () => {
        await runSim('--room-share', '0.2');
        expect(failures.join('\n')).toContain('--room-share needs --trades');
    });

    it('refuses a CFD firm, whose evaluation of two phases only the farm knows', async () => {
        await runCommand(simCommand, {
            rawArgs: [
                '--firm',
                'ftmo',
                '--variant',
                '2-step',
                '--trades',
                file,
            ],
        });
        expect(failures.join('\n')).toContain(
            'only prop bankroll farm and prop trades follow can run',
        );
    });

    it('prints what accounts on the same dates lose together', async () => {
        await runSim('--trades', file, '--accounts', '3');
        expect(failures).toEqual([]);
        expect(lines).toContain('3 accounts on the same dates');
        expect(lines.join('\n')).toContain('P(all accounts lost on one day)');
    });

    it('plays the file in compare, optimize funded and both bankroll timelines', async () => {
        const shared = [...PLAN_FLAGS, '--trades', file];
        await runCommand(compareCommand, {
            rawArgs: [...shared, '--trials', '20'],
        });
        await runCommand(optimizeFundedCommand, {
            rawArgs: [...shared, '--trials', '20', '--flat', '200,400'],
        });
        await runCommand(projectCommand, {
            rawArgs: [...shared, '--trials', '5', '--horizon-days', '60'],
        });
        await runCommand(bankrollCompareCommand, {
            rawArgs: [...shared, '--horizon-days', '20'],
        });
        expect(failures).toEqual([]);
        const replays = lines.filter((line) =>
            line.includes('replay of 1200 trades'),
        );
        expect(replays).toHaveLength(4);
        expect(lines.join('\n')).toContain('signals taken');
    });

    it.each(['--winrate', '--rr', '--stop-points', '--bankroll'])(
        'refuses %s beside a trade file',
        async (flag) => {
            await runSim('--trades', file, flag, '1');
            expect(failures.join(' ')).toContain(
                `${flag} cannot be combined with --trades`,
            );
        },
    );

    it('refuses a replay flag without a trade file', async () => {
        await runSim('--edge-share', '0.5');
        expect(failures).toContain('--edge-share needs --trades');
    });

    it('describes a file per strategy', async () => {
        writeFileSync(
            file,
            [
                'strategy,entry_time,exit_time,result_r,worst_open_r,best_open_r,stop_points,cost_r',
                'orb,2024-01-08T14:35:00Z,2024-01-08T15:00:00Z,2,-0.3,2,20,0.05',
                'gap,2024-01-09T14:35:00Z,2024-01-09T15:00:00Z,-1.1,-1.1,0,30,0.1',
            ].join('\n'),
        );
        await runCommand(checkCommand, { rawArgs: ['--trades', file] });
        expect(failures).toEqual([]);
        expect(
            lines.some((line) =>
                /^orb +1 +100% +2\.00 +0\.00 +2\.000/.test(line),
            ),
        ).toBe(true);
        expect(
            lines.some((line) =>
                /^gap +1 +0% +0\.00 +-1\.10 +-1\.100/.test(line),
            ),
        ).toBe(true);
    });
});
