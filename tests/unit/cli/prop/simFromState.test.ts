import { runCommand } from 'citty';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import simCommand from '~/cli/commands/prop/sim/command';
import makeCommand from '~/cli/commands/prop/trades/make';
import { ui } from '~/cli/ui';
import { DrawdownKind } from '~/lib/prop-calculator';

import { restoreExitCode } from './exitCode';

const CAPPED_PLAN = ['--firm', 'apex', '--variant', 'eod'];
const DOUBLE_TARGET_PLAN = ['--firm', 'tpt'];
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
    rules: z.strictObject({
        drawdown: z.enum(DrawdownKind),
        hasConsistencyRule: z.boolean(),
        maxConsecutiveIdleDays: z.number().nullable(),
        maxEvalTradingDays: z.number().nullable(),
        minTradingDays: z.number(),
    }),
    seed: z.number(),
    signals: z.record(z.string(), z.number()).nullable(),
    start: z.strictObject({
        balance: z.number(),
        balanceToPass: z.number(),
        bestDayProfit: z.number().nullable(),
        daysLeft: z.number(),
        elapsedDays: z.number(),
        floor: z.number(),
        highestBalance: z.number().nullable(),
        idleDays: z.number().nullable(),
        isFloorLocked: z.boolean(),
        target: z.number(),
        tradingDays: z.number(),
    }),
    trials: z.number(),
});

function clockFlags(days: number, elapsed: number, idle: number): string[] {
    return [
        '--trading-days',
        String(days),
        '--elapsed-days',
        String(elapsed),
        '--idle-days',
        String(idle),
    ];
}

function startFlags(
    balance: number,
    highest: number,
    days: number,
    bestDay: number,
    elapsed: number = days,
    idle = 0,
): string[] {
    return [
        ...clockFlags(days, elapsed, idle),
        '--balance',
        String(balance),
        '--highest-balance',
        String(highest),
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

    it('says null for a figure that was not given, never a guess', async () => {
        const noConsistency = await answer(
            ...INTRADAY_PLAN,
            '--balance',
            '51000',
            '--highest-balance',
            '51800',
            ...clockFlags(4, 4, 0),
        );
        expect(noConsistency.start.bestDayProfit).toBeNull();
        const fixedFloor = await answer(
            ...FIXED_PLAN,
            '--balance',
            '10200',
            ...clockFlags(4, 4, 0),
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
            ...clockFlags(4, 4, 0),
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
            'starts from balance $51,000, highest $51,500, floor $49,500 (still trailing), 4 days traded',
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
            'the balance has reached the profit target, so the eval is already passed',
        ],
        [
            'a peak below the balance',
            startFlags(51_000, 50_500, 4, 700),
            '--highest-balance $50,500 is below --balance $51,000',
        ],
        [
            'a best day too small for the profit',
            startFlags(51_000, 51_000, 4, 100),
            '--eval-best-day $100 cannot be',
        ],
        [
            'a result without a traded day',
            startFlags(51_000, 51_000, 0, 0, 0),
            '--trading-days 0 is an account that did not trade',
        ],
        [
            'no day left',
            startFlags(51_000, 51_000, 150, 700),
            'after 150 days no trading day is left, because the simulation looks 150 days ahead',
        ],
        [
            'no peak on a trailing plan',
            ['--balance', '51000', ...clockFlags(4, 4, 0)],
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
            'no elapsed sessions',
            [
                '--balance',
                '51000',
                '--highest-balance',
                '51000',
                '--trading-days',
                '4',
            ],
            '--balance needs --elapsed-days',
        ],
        [
            'no idle days where the plan closes for inactivity',
            startFlags(51_000, 51_000, 4, 700).filter(
                (_, index, flags) =>
                    index !== flags.indexOf('--idle-days') &&
                    index !== flags.indexOf('--idle-days') + 1,
            ),
            '--balance needs --idle-days',
        ],
        [
            'fewer elapsed sessions than traded days',
            startFlags(51_000, 51_000, 4, 700, 3),
            '--elapsed-days 3 is below --trading-days 4',
        ],
        [
            'more idle days in a row than sessions without a trade',
            startFlags(51_000, 51_000, 4, 700, 6, 3),
            '--idle-days 3 cannot be',
        ],
        [
            'an account that never traded and has fewer idle days than sessions',
            startFlags(50_000, 50_000, 0, 0, 5, 3),
            '--idle-days 3 cannot be',
        ],
        [
            'an account closed for inactivity',
            startFlags(51_000, 51_000, 4, 700, 60, 40),
            'the account is already closed: 40 days without a trade, and $50K · LucidFlex allows 30',
        ],
        [
            'a best day too small for the highest close, which a losing day followed',
            startFlags(51_000, 53_900, 3, 1949),
            '--eval-best-day $1,949 cannot be',
        ],
        [
            'a best day that is not the only day traded',
            startFlags(51_000, 51_000, 1, 2500),
            '--eval-best-day $2,500 cannot be',
        ],
        [
            'a best day no balance above the floor leads to',
            startFlags(51_000, 51_000, 5, 3100),
            '--eval-best-day $3,100 cannot be',
        ],
        [
            'a highest close that fell without a second day',
            startFlags(50_100, 50_500, 1, 100),
            '--highest-balance $50,500 cannot be',
        ],
        [
            'a highest close that had passed',
            startFlags(52_000, 53_500, 6, 1100),
            'had already passed',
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

    it('says what an account needs whose best day is too large a share', async () => {
        const open = startFlags(53_100, 53_100, 5, 2500);
        const { start } = await answer(...EOD_PLAN, ...open);
        expect(start).toMatchObject({
            balance: 53_100,
            balanceToPass: 56_250,
            target: 53_000,
        });
        await run(...EOD_PLAN, ...open);
        expect(lines.join('\n')).toContain(
            'target $53,000, $56,250 needed with this best day',
        );
        const doubled = await answer(
            ...DOUBLE_TARGET_PLAN,
            ...startFlags(53_100, 53_100, 5, 2000),
        );
        expect(doubled.start.balanceToPass).toBe(54_000.01);
        const plain = await answer(
            ...EOD_PLAN,
            ...startFlags(51_000, 51_000, 5, 700),
        );
        expect(plain.start.balanceToPass).toBe(53_000);
    });

    it('takes the sessions gone by off the limit of the plan', async () => {
        const early = await answer(
            ...CAPPED_PLAN,
            ...startFlags(50_500, 50_500, 4, 400, 4),
        );
        const late = await answer(
            ...CAPPED_PLAN,
            ...startFlags(50_500, 50_500, 4, 400, 12, 2),
        );
        expect(early.start.daysLeft).toBe(17);
        expect(late.start).toMatchObject({
            daysLeft: 9,
            elapsedDays: 12,
            idleDays: 2,
            tradingDays: 4,
        });
        expect(late.pass.value).toBeLessThan(early.pass.value);
        expect(late.outOfDays.value).toBeGreaterThan(early.outOfDays.value);
        await run(...CAPPED_PLAN, ...startFlags(50_500, 50_500, 4, 400, 21, 2));
        expect(failures.join('\n')).toContain(
            'after 21 days no trading day is left, because this eval may take 21 days',
        );
    });

    it('goes on counting the idle days the account already has', async () => {
        const rare = path.join(folder, 'rare.csv');
        const [header = '', ...rows] = readFileSync(file, 'utf8').split('\n');
        writeFileSync(
            rare,
            [header, ...rows.filter((_, index) => index % 24 === 0)].join('\n'),
        );
        const flags = ['--trades', rare, '--firm', 'tradeify', '--variant'];
        const closing = await answer(
            ...flags,
            'growth',
            ...startFlags(50_000, 50_000, 4, 0, 10, 6),
        );
        const active = await answer(
            ...flags,
            'growth',
            ...startFlags(50_000, 50_000, 4, 0, 10, 0),
        );
        expect(closing.lose.value).toBeGreaterThan(active.lose.value);
    });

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

    it.each([
        ['a best day that just carries the highest close', 53_900, 3, 1950],
        ['a target met before the minimum of days', 53_500, 3, 1750],
        ['a target met with too large a best day', 53_500, 6, 1500],
    ])('takes %s', async (_, highest, days, bestDay) => {
        const { start } = await answer(
            ...EOD_PLAN,
            ...startFlags(52_000, highest, days, bestDay),
        );
        expect(start.highestBalance).toBe(highest);
    });

    it('takes a target met on a day that may have come before the minimum of days', async () => {
        const flags = ['--firm', 'lucid', '--variant', 'maxx'];
        const { start } = await answer(
            ...flags,
            ...startFlags(52_000, 53_500, 6, 1200),
        );
        expect(start.highestBalance).toBe(53_500);
        await run(...flags, ...startFlags(52_000, 53_500, 7, 800));
        expect(failures.join('\n')).toContain('had already passed');
    });

    it.each([
        [
            FIXED_PLAN,
            {
                drawdown: DrawdownKind.Static,
                hasConsistencyRule: false,
                maxConsecutiveIdleDays: 7,
                maxEvalTradingDays: null,
                minTradingDays: 0,
            },
        ],
        [
            EOD_PLAN,
            {
                drawdown: DrawdownKind.EodTrailing,
                hasConsistencyRule: true,
                maxConsecutiveIdleDays: 30,
                maxEvalTradingDays: null,
                minTradingDays: 3,
            },
        ],
        [
            INTRADAY_PLAN,
            {
                drawdown: DrawdownKind.IntradayTrailing,
                hasConsistencyRule: false,
                maxConsecutiveIdleDays: 30,
                maxEvalTradingDays: 21,
                minTradingDays: 0,
            },
        ],
        [
            DOUBLE_TARGET_PLAN,
            {
                drawdown: DrawdownKind.EodTrailing,
                hasConsistencyRule: true,
                maxConsecutiveIdleDays: null,
                maxEvalTradingDays: null,
                minTradingDays: 3,
            },
        ],
    ])('says what the evaluation of %j reads', async (plan, rules) => {
        const fresh = await answer(...plan);
        expect(fresh.rules).toEqual(rules);
    });

    it('does not speak of a funded phase it does not play', async () => {
        const start = startFlags(51_000, 51_500, 4, 700);
        await run(...EOD_PLAN, ...start);
        await runCommand(simCommand, {
            rawArgs: [...EOD_PLAN, ...start, '--trials', '50'],
        });
        expect(failures).toEqual([]);
        const text = lines.join('\n');
        expect(text.match(/eval risk flat/g)).toHaveLength(2);
        expect(text).not.toMatch(/funded/i);
    });

    it('takes a high during a session above the target, which passes nothing', async () => {
        const { start } = await answer(
            ...INTRADAY_PLAN,
            ...startFlags(52_000, 53_500, 6, 600),
        );
        expect(start.highestBalance).toBe(53_500);
    });

    it('refuses a highest close that had passed on a plan without other rules', async () => {
        await run(...CAPPED_PLAN, ...startFlags(52_000, 53_500, 6, 1500));
        expect(failures.join('\n')).toContain('had already passed');
    });
});
