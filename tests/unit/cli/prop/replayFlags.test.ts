import { runCommand } from 'citty';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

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
        expect(text).toContain('40.0% winners');
        expect(text).toContain('signals taken 100.0%');
        expect(text).not.toContain('% WR');
        expect(text).not.toContain('random-walk');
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
            lines.some((line) => /^orb +1 +100\.0% +2\.000/.test(line)),
        ).toBe(true);
        expect(lines.some((line) => /^gap +1 +0\.0% +-1\.100/.test(line))).toBe(
            true,
        );
    });
});
