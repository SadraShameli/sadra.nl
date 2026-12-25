import { runCommand } from 'citty';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import simCommand from '~/cli/commands/prop/sim/command';
import makeCommand from '~/cli/commands/prop/trades/make';
import { ui } from '~/cli/ui';

import { restoreExitCode } from './exitCode';

const EOD_PLAN = ['--firm', 'lucid', '--variant', 'flex'];
const FIXED_PLAN = ['--firm', 'mffu', '--variant', 'signature-10k'];
const INTRADAY_PLAN = ['--firm', 'apex', '--variant', 'intraday'];
const INSTANT_PLAN = ['--firm', 'tradeify', '--variant', 'lightning'];

const shareSchema = z.strictObject({
    bound: z
        .strictObject({ share: z.number(), side: z.enum(['over', 'under']) })
        .nullable(),
    standardError: z.number().nullable(),
    value: z.number(),
});

const answerSchema = z.strictObject({
    daysToPass: z
        .strictObject({ p5: z.number(), p50: z.number(), p95: z.number() })
        .nullable(),
    lose: shareSchema,
    outOfDays: shareSchema,
    pass: shareSchema,
    plan: z.string(),
    seed: z.number(),
    signals: z.record(z.string(), z.number()).nullable(),
    start: z.strictObject({
        balance: z.number(),
        bestDayProfit: z.number().nullable(),
        daysLeft: z.number(),
        floor: z.number(),
        highestBalance: z.number().nullable(),
        isFloorLocked: z.boolean(),
        target: z.number(),
        tradingDays: z.number(),
    }),
    trials: z.number(),
});

function startFlags(
    balance: number,
    highest: number,
    days: number,
    bestDay: number,
): string[] {
    return [
        '--balance',
        String(balance),
        '--highest-balance',
        String(highest),
        '--trading-days',
        String(days),
        '--eval-best-day',
        String(bestDay),
    ];
}

describe('prop sim from the state of an account', () => {
    const { exitCode } = process;
    let folder = '';
    let file = '';
    const lines: string[] = [];
    const failures: string[] = [];
    const written: string[] = [];

    beforeEach(async () => {
        folder = mkdtempSync(path.join(tmpdir(), 'prop-from-state-'));
        file = path.join(folder, 'trades.csv');
        lines.length = 0;
        failures.length = 0;
        written.length = 0;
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
        vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
            written.push(String(chunk));
            return true;
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
        rmSync(folder, { recursive: true });
        restoreExitCode(exitCode);
    });

    async function run(...flags: string[]): Promise<void> {
        written.length = 0;
        await runCommand(simCommand, {
            rawArgs: ['--trades', file, '--trials', '200', ...flags],
        });
    }

    async function answer(
        ...flags: string[]
    ): Promise<z.infer<typeof answerSchema>> {
        await run('--json', ...flags);
        expect(failures).toEqual([]);
        return answerSchema.parse(JSON.parse(written.join('')));
    }

    it('answers for a fresh state exactly as for a fresh account', async () => {
        const fresh = await answer(...EOD_PLAN, '--edge-share', '0.5');
        const state = await answer(
            ...EOD_PLAN,
            '--edge-share',
            '0.5',
            ...startFlags(50_000, 50_000, 0, 0),
        );
        expect(fresh.pass.value).toBeGreaterThan(0);
        expect(fresh.pass.value).toBeLessThan(1);
        expect(state).toEqual(fresh);
        expect(
            fresh.pass.value + fresh.lose.value + fresh.outOfDays.value,
        ).toBeCloseTo(1, 12);
    });

    it('lets the edge and the state move the chance', async () => {
        const start = startFlags(50_500, 50_500, 3, 400);
        const whole = await answer(...EOD_PLAN, ...start);
        const none = await answer(...EOD_PLAN, ...start, '--edge-share', '0');
        const nearFloor = await answer(
            ...EOD_PLAN,
            ...startFlags(48_300, 50_000, 3, 0),
        );
        expect(none.pass.value).toBeLessThan(whole.pass.value);
        expect(nearFloor.pass.value).toBeLessThan(whole.pass.value);
    });

    it('takes the floor from the drawdown of the plan', async () => {
        const trailing = await answer(
            ...EOD_PLAN,
            ...startFlags(51_000, 51_500, 4, 700),
        );
        expect(trailing.start).toMatchObject({
            daysLeft: 146,
            floor: 49_500,
            highestBalance: 51_500,
            isFloorLocked: false,
        });
        const intraday = await answer(
            ...INTRADAY_PLAN,
            ...startFlags(51_000, 51_800, 4, 700),
        );
        expect(intraday.start.floor).toBe(49_800);
        const locked = await answer(
            '--firm',
            'tpt',
            ...startFlags(50_400, 52_500, 4, 900),
        );
        expect(locked.start).toMatchObject({
            floor: 50_000,
            isFloorLocked: true,
        });
    });

    it('names no peak and no best day where no rule of the plan reads them', async () => {
        const noConsistency = await answer(
            ...INTRADAY_PLAN,
            '--balance',
            '51000',
            '--highest-balance',
            '51800',
            '--trading-days',
            '4',
        );
        expect(noConsistency.start.bestDayProfit).toBeNull();
        const fixedFloor = await answer(
            ...FIXED_PLAN,
            '--balance',
            '10200',
            '--trading-days',
            '4',
            '--eval-best-day',
            '150',
        );
        expect(fixedFloor.start.highestBalance).toBeNull();
        await run(
            ...INTRADAY_PLAN,
            '--balance',
            '51000',
            '--highest-balance',
            '51800',
            '--trading-days',
            '4',
        );
        expect(lines.join('\n')).not.toContain('best day');
    });

    it('prints each end once and the state it started from', async () => {
        await run(...EOD_PLAN, ...startFlags(51_000, 51_500, 4, 700));
        expect(failures).toEqual([]);
        const labels = [
            'eval pass',
            'bust in eval',
            'timeout',
            'days to pass (p50)',
        ];
        for (const label of labels) {
            expect(
                lines.filter((line) => line.startsWith(`${label} `)),
            ).toHaveLength(1);
        }
        const text = lines.join('\n');
        expect(text).toContain(
            'starts from balance $51,000.00, highest $51,500.00, floor $49,500.00 (still trailing), 4 days traded',
        );
        expect(text).not.toContain('monthly net');
    });

    it.each([
        [
            'a balance on the floor',
            startFlags(49_500, 51_500, 4, 900),
            'the account is already lost',
        ],
        [
            'a balance above the target',
            startFlags(53_500, 53_500, 9, 700),
            'the evaluation is already passed',
        ],
        [
            'a peak below the balance',
            startFlags(51_000, 50_500, 4, 700),
            '--highest-balance $50,500.00 is below --balance $51,000.00',
        ],
        [
            'a best day too small for the profit',
            startFlags(51_000, 51_000, 4, 100),
            '--eval-best-day $100.00 cannot be',
        ],
        [
            'a result without a traded day',
            startFlags(51_000, 51_000, 0, 0),
            '--trading-days 0 is an account that did not trade',
        ],
        [
            'no day left',
            startFlags(51_000, 51_000, 150, 700),
            '--trading-days 150 leaves no day of the 150',
        ],
        [
            'no peak on a trailing plan',
            ['--balance', '51000', '--trading-days', '4'],
            '--balance needs --highest-balance',
        ],
        [
            'no best day beside a consistency rule',
            startFlags(51_000, 51_000, 4, 700).slice(0, -2),
            '--balance needs --eval-best-day',
        ],
        [
            'no traded days',
            ['--balance', '51000'],
            '--balance needs --trading-days',
        ],
        [
            'a state without a balance',
            ['--trading-days', '4'],
            '--trading-days needs --balance',
        ],
        [
            'more than one attempt beside a state',
            [...startFlags(51_000, 51_500, 4, 700), '--max-attempts', '2'],
            '--max-attempts above 1 cannot be combined with --balance',
        ],
        [
            'more than one attempt beside JSON',
            ['--json', '--max-attempts=2'],
            '--max-attempts above 1 cannot be combined with --json',
        ],
        [
            'more than one stream',
            ['--json', '--streams', '2', '--spread', 'turns'],
            '--streams above 1 cannot be combined with --json',
        ],
        [
            'several accounts beside a state',
            [...startFlags(51_000, 51_500, 4, 700), '--accounts', '2'],
            '--accounts cannot be combined with --balance',
        ],
        [
            'a share of the room beside JSON',
            ['--json', '--room-share', '0.2'],
            '--room-share cannot be combined with --json',
        ],
    ])('refuses %s', async (_, flags, message) => {
        await run(...EOD_PLAN, ...flags);
        expect(failures.join('\n')).toContain(message);
        expect(written).toEqual([]);
        expect(process.exitCode).toBe(1);
    });

    it.each([['--json'], ['--balance', '51000']])(
        'refuses %s on a plan without an evaluation',
        async (...flags) => {
            await run(...INSTANT_PLAN, ...flags);
            expect(failures.join('\n')).toContain('it is funded at once');
        },
    );

    it('counts only the signals of the evaluation', async () => {
        const flags = [
            ...EOD_PLAN,
            ...startFlags(51_000, 51_500, 4, 700),
            '--funded-risk',
        ];
        const small = await answer(...flags, '10');
        expect(await answer(...flags, '900')).toEqual(small);
        expect(small.signals?.taken).toBeGreaterThan(0.5);
    });

    it('gives the same bound as the text where no trial or every trial ended so', async () => {
        const start = startFlags(48_100, 50_000, 3, 0);
        const lost = await answer(
            ...EOD_PLAN,
            ...start,
            '--edge-share',
            '0',
            '--eval-days',
            '4',
        );
        expect(lost.pass).toEqual({
            bound: { share: 0.015, side: 'under' },
            standardError: null,
            value: 0,
        });
        expect(lost.daysToPass).toBeNull();
        const mixed = await answer(...EOD_PLAN);
        const { bound, standardError, value } = mixed.pass;
        expect(bound).toBeNull();
        expect(standardError).toBeCloseTo(
            Math.sqrt((value * (1 - value)) / 200),
            12,
        );
        const { daysToPass } = mixed;
        if (daysToPass === null) throw new Error('no trial passed');
        expect(daysToPass.p5).toBeLessThan(daysToPass.p50);
        expect(daysToPass.p50).toBeLessThan(daysToPass.p95);
        expect(mixed.start.target).toBe(53_000);
    });

    it('stays open above the target while the best day is too large a share', async () => {
        const { start } = await answer(
            ...EOD_PLAN,
            ...startFlags(53_100, 53_100, 5, 2500),
        );
        expect(start.balance).toBe(53_100);
    });
});
