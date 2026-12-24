import { runCommand } from 'citty';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import followCommand from '~/cli/commands/prop/trades/follow';
import { ui } from '~/cli/ui';

import { restoreExitCode } from './exitCode';

const HEADER =
    'strategy,entry_time,exit_time,result_r,worst_open_r,best_open_r,stop_points,cost_r,instrument';

function dayOfTrades(date: string): string[] {
    return [
        `alpha,${date}T15:00:00Z,${date}T15:30:00Z,-1,-1,0,45,0,MNQ`,
        `beta,${date}T16:00:00Z,${date}T16:30:00Z,-1,-1,0,45,0,MNQ`,
    ];
}

describe('prop trades follow', () => {
    const { exitCode } = process;
    let folder = '';
    const lines: string[] = [];
    const failures: string[] = [];

    async function follow(...flags: string[]): Promise<void> {
        await runCommand(followCommand, {
            rawArgs: [
                '--firm',
                'ftmo-futures',
                '--variant',
                'growth',
                '--trades',
                path.join(folder, 'trades.csv'),
                '--days',
                '30',
                ...flags,
            ],
        });
    }

    async function followFlex(...flags: string[]): Promise<void> {
        await runCommand(followCommand, {
            rawArgs: [
                '--firm',
                'lucid',
                '--variant',
                'flex',
                '--phase',
                'funded',
                '--risk',
                '500',
                '--trades',
                path.join(folder, 'trades.csv'),
                '--days',
                '8',
                ...flags,
            ],
        });
    }

    beforeEach(() => {
        folder = mkdtempSync(path.join(tmpdir(), 'prop-follow-'));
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
            [
                HEADER,
                ...['2024-01-08', '2024-01-09', '2024-01-10'].flatMap((date) =>
                    dayOfTrades(date),
                ),
            ].join('\n'),
        );
    });

    afterEach(() => {
        vi.restoreAllMocks();
        rmSync(folder, { force: true, recursive: true });
        restoreExitCode(exitCode);
    });

    it('shows an account that is left with less room than one contract, and the months it pays', async () => {
        await follow('--risk', '450');
        expect(failures).toEqual([]);
        const days = lines.filter((line) => /^ *\d+ +2024-01-/.test(line));
        expect(days).toHaveLength(30);
        expect(days[0]).toContain('$119');
        expect(days[0]).toContain('$49,100');
        expect(days[0]).toContain(
            'alpha 15:00 placed (5 at 45 points, risk $450)',
        );
        expect(days[1]).toContain('$48,200');
        expect(days[2]).toMatch(
            /one contract risks \$90 at 45 points, room \$20/,
        );
        expect(days[21]).toContain('$119');
        expect(lines.at(-1)).toBe('open after 30 days, $238 paid');
    });

    it('ends the account at the close when it is given up', async () => {
        await follow('--risk', '450', '--give-up-below', '250');
        expect(lines.at(-1)).toBe('given-up after 2 days, $119 paid');
    });

    it('finds the first account that placed nothing in its last days', async () => {
        await follow('--risk', '450', '--stuck-days', '20');
        expect(failures).toEqual([]);
        expect(lines[0]).toContain('account 0');
    });

    it('shows a payout with the floor and balance it leaves', async () => {
        writeFileSync(
            path.join(folder, 'trades.csv'),
            [
                HEADER,
                ...['2024-01-08', '2024-01-09', '2024-01-10'].map(
                    (date) =>
                        `alpha,${date}T15:00:00Z,${date}T15:30:00Z,1,0,1,50,0,MNQ`,
                ),
            ].join('\n'),
        );
        await followFlex('--keep-room', '0');
        const payout = lines.findIndex((line) => line.includes('payout:'));
        expect(failures).toEqual([]);
        expect(lines[payout - 1]).toMatch(
            /^ *5 .*\$52,500 +\$50,100 +\$2,400 +5 /,
        );
        expect(lines[payout]?.trim()).toBe(
            'payout: $1,250 withdrawn, $1,125 received; balance $51,250, floor $50,100 from the next day',
        );
        lines.length = 0;
        await followFlex();
        const later = lines.findIndex((line) => line.includes('payout:'));
        expect(lines[later - 1]).toMatch(/^ *6 /);
        expect(lines[later]).toContain('$900 withdrawn');
    });

    it('wants one way of sizing', async () => {
        await follow('--risk', '450', '--room-share', '0.2');
        expect(failures.join('\n')).toContain('one of --risk and --room-share');
    });
});
