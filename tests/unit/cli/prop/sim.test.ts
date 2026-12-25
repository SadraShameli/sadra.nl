import { parseArgs } from 'citty';
import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';

import { liveArguments } from '~/cli/commands/prop/live/command';
import optimizeFunded from '~/cli/commands/prop/optimize/funded/command';
import {
    replayAccountsArgument,
    replayArguments,
    replayStreamArguments,
} from '~/cli/commands/prop/replayFlags';
import {
    bankrollArguments,
    type BankrollInputs,
    compoundStartArgument,
    edgePlausibilityNote,
    liveTransferHazardArgument,
    pathGranularityComparisonArgument,
    planArguments,
    planResolver,
    tradingArguments,
    TradingInputs,
} from '~/cli/commands/prop/shared';
import simCommand, {
    GRANULARITY_TABLE_COLUMNS,
    granularityComparison,
    granularityTableRow,
    simArguments,
    simBankrollRows,
    simEconomicsRows,
    simHeaderLines,
    simSpinnerLabel,
    simSummaryRows,
} from '~/cli/commands/prop/sim/command';
import { evalStartArguments } from '~/cli/commands/prop/sim/evalStart';
import { jsonArgument } from '~/cli/commands/prop/sim/evaluationRun';
import { roomShareArguments } from '~/cli/commands/prop/sizingPolicies';
import {
    formatCurrency,
    formatFiniteCurrency,
    formatPercent,
} from '~/lib/format';
import {
    ALL_FIRMS,
    ApexVariant,
    buildApexLivePlan,
    CumulativeAmountTrigger,
    DailyLossLimitBreachEffect,
    dollars,
    FirmId,
    fraction,
    InstrumentSymbol,
    LifetimeCapScope,
    oneContractRisk,
    placedFundedRisk,
    placeWholeContractTrade,
    type Plan,
    PolicySizing,
    PolicySourceKind,
    PolicyVerification,
    type PositionSizingConfig,
    resolveAffordableRoomWithin,
    resolveDailyLossRoom,
    resolvePositionSizing,
    RoiBasis,
    RungSizing,
    type SimOutputs,
    simulate,
    type SizedTrade,
} from '~/lib/prop-calculator';
import {
    attemptEconomicsOfRun,
    batchLossClosedForm,
    empiricalPayingStatsOf,
    LossSampleUnit,
    minimumAttemptsForLossTarget,
} from '~/lib/prop-calculator/economics';
import { findFirm } from '~/lib/prop-calculator/firms';
import { runLiveDay } from '~/lib/prop-calculator/simulator';

import {
    mffProLifetimeCapFixture,
    WINNING_TRADER,
} from '../../lib/prop-calculator/fixtures/mffProLifetimeCapFixture';
import { restoreExitCode } from './exitCode';
import { acceptedFlags, flagsNamedButNotAccepted } from './helpFlags';

function apexEodPlan(): Plan {
    const plan = findFirm(FirmId.Apex)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.Apex,
        variant: ApexVariant.Eod,
    });
    if (!plan) throw new Error('Apex EOD 50K plan not found');
    return plan;
}

const BASE: SimOutputs = simulate({
    fundedHorizonDays: 20,
    maxEvalDays: 30,
    plan: apexEodPlan(),
    riskPerTrade: 250,
    rrRatio: 2,
    seed: 1,
    tradesPerDay: 4,
    trials: 20,
    winrate: 0.5,
});

function fixture(overrides: Partial<SimOutputs>): SimOutputs {
    return { ...BASE, ...overrides };
}

function parseSimInputs(argv: string[]): TradingInputs {
    return TradingInputs.parse(
        parseArgs<typeof simArguments>(argv, simArguments),
    );
}

function riskLineFor(argv: string[]): string {
    return simHeaderLines(parseSimInputs(argv), apexEodPlan())[0];
}

function rowValue(out: SimOutputs, label: string): string | undefined {
    return simSummaryRows(out).find(([rowLabel]) => rowLabel === label)?.[1];
}

describe('sim summary rows (D2)', () => {
    const out = fixture({
        evalPassProbability: 0.8,
        fundedSurvivalProbability: 0.1,
    });
    const rows = simSummaryRows(out);

    it("leads with 'eval pass' then 'funded survive'", () => {
        expect(rows[0]).toStrictEqual(['eval pass', formatPercent(0.8)]);
        expect(rows[1]).toStrictEqual(['funded survive', formatPercent(0.1)]);
    });

    it("never prints the ambiguous 'pass rate' label", () => {
        expect(rows.map(([label]) => label)).not.toContain('pass rate');
    });
});

describe("sim's 'gross payout' row never prints above the pooled per-user cap on 3 copied MFF Pro accounts (F-110, PT-12m)", () => {
    const { cap: CAP, plan: mffPro } = mffProLifetimeCapFixture();

    it('prints a gross payout at or below $100,000 for a winning trader on 3 copies', () => {
        const out = simulate({ ...WINNING_TRADER, plan: mffPro });
        expect(out.expectedGrossPayout).toBeLessThanOrEqual(CAP);
        expect(rowValue(out, 'gross payout')).toBe(
            formatCurrency(out.expectedGrossPayout),
        );
        expect(rowValue(out, 'gross payout')).not.toBe(formatCurrency(CAP + 1));
    });

    it('leaves a per-account-scope plan unaffected, so this row is not silently capped for every plan', () => {
        const perAccountPlan = mffPro.withOverrides({
            lifetimeDollarCapScope: LifetimeCapScope.PerAccount,
        });
        const out = simulate({ ...WINNING_TRADER, plan: perAccountPlan });
        expect(out.expectedGrossPayout).toBeGreaterThan(CAP);
        expect(rowValue(out, 'gross payout')).toBe(
            formatCurrency(out.expectedGrossPayout),
        );
    });
});

describe('sim ROI row (R1-29)', () => {
    it("prints 'n/a' when the ROI has no ratio", () => {
        const out = fixture({
            roiOnCost: { basis: RoiBasis.TotalOnCost, value: null },
        });
        expect(rowValue(out, 'ROI on cost')).toBe('n/a');
    });

    it('prints a present ROI as a percent', () => {
        const out = fixture({
            roiOnCost: { basis: RoiBasis.TotalOnCost, value: 0.5 },
        });
        expect(rowValue(out, 'ROI on cost')).toBe('50%');
    });
});

describe('sim cost / drawdown $ row (R1-24)', () => {
    it('prints the ratio as currency with 4 decimals', () => {
        expect(
            rowValue(
                fixture({ costPerDrawdownDollar: 0.0123 }),
                'cost / drawdown $',
            ),
        ).toBe('$0.0123');
    });

    it("prints an unreachable funded account as 'n/a', not 'Infinity' or '$∞'", () => {
        expect(
            rowValue(
                fixture({ costPerDrawdownDollar: Infinity }),
                'cost / drawdown $',
            ),
        ).toBe('n/a');
    });

    it('formats both cost ratios with the shared finite-currency helper', () => {
        for (const cost of [Infinity, NaN, 0, 0.0123, 1234]) {
            const out = fixture({
                costPerDrawdownDollar: cost,
                costPerFundedAccount: cost,
            });
            expect(rowValue(out, 'cost / drawdown $')).toBe(
                formatFiniteCurrency(cost, 4),
            );
            expect(rowValue(out, 'cost / funded acct')).toBe(
                formatFiniteCurrency(cost),
            );
        }
    });
});

describe('sim days to pass rows', () => {
    it("prints 'n/a' for both percentiles when no eval passed, not 0.0", () => {
        const out = fixture({
            daysToPassP50: 0,
            daysToPassP95: 0,
            daysToPassValues: [],
            evalPassProbability: 0,
        });
        expect(rowValue(out, 'days to pass (p50)')).toBe('n/a');
        expect(rowValue(out, 'days to pass (p95)')).toBe('n/a');
    });

    it('prints the percentiles with one decimal when an eval passed', () => {
        const out = fixture({
            daysToPassP50: 7,
            daysToPassP95: 12.25,
            evalPassProbability: 0.4,
        });
        expect(rowValue(out, 'days to pass (p50)')).toBe('7.0');
        expect(rowValue(out, 'days to pass (p95)')).toBe('12.3');
    });
});

describe('sim header (R1-23 and D2)', () => {
    it('always returns a risk line and a run line', () => {
        expectTypeOf(simHeaderLines).returns.toEqualTypeOf<
            readonly [risk: string, run: string]
        >();
    });

    it('prints the stop rule and attempts for a flat-risk run', () => {
        const inputs = parseSimInputs([
            '--stop',
            'after-target:500',
            '--max-attempts',
            '3',
        ]);
        const [riskLine, runLine] = simHeaderLines(inputs, apexEodPlan());
        expect(riskLine).toContain('stop after-target:$500');
        expect(runLine).toContain('max attempts 3');
    });

    it('prints the canonical stop rule for a ladder run', () => {
        const inputs = parseSimInputs([
            '--ladder',
            '400,600',
            '--stop',
            'after-k-losses:2',
        ]);
        const [riskLine] = simHeaderLines(inputs, apexEodPlan());
        expect(riskLine).toContain('ladder [400, 600]');
        expect(riskLine).toContain('stop after-k-losses:2');
    });
});

describe('sim header places funded risk through the engine placedFundedRisk (WP39d)', () => {
    it('shows a funded risk simulate refuses as 0 contracts placed, never one contract rounded up', () => {
        expect(
            riskLineFor([
                '--risk',
                '150',
                '--instrument',
                'NQ',
                '--stop-points',
                '10',
            ]),
        ).toContain('funded flat $150 (placed $0: 0 NQ at 10 pt)');
    });

    it('shows the same contracts and risk the engine helper places', () => {
        const argv = [
            '--risk',
            '450',
            '--instrument',
            'NQ',
            '--stop-points',
            '10',
        ];
        const placed = placedFundedRisk(parseSimInputs(argv), apexEodPlan());
        expect(placed).toMatchObject({ contracts: 2, risk: 400 });
        expect(riskLineFor(argv)).toContain(
            'funded flat $450 (placed $400: 2 NQ at 10 pt)',
        );
    });

    it('places $55 as one ES contract at a 1.1 point stop, printed in whole cents', () => {
        expect(
            riskLineFor([
                '--risk',
                '55',
                '--instrument',
                'ES',
                '--stop-points',
                '1.1',
            ]),
        ).toContain('funded flat $55 (placed $55: 1 ES at 1.1 pt)');
    });
});

describe('sim --ladder builds a contract-capped eval policy (T33, U18)', () => {
    it('states ContractCapped on the eval ladder policy it builds', () => {
        const policy = parseSimInputs(['--ladder', '400,600']).toDayPolicy();
        expect(policy?.sizing).toBe(PolicySizing.ContractCapped);
    });
});

describe('sim --stop-points help (T33, WP40)', () => {
    const help = simArguments['stop-points'].description;

    it('names funded flat risk, funded ladder rungs and funded or live percent of cushion as placed in whole contracts, with eval risk only capped (WP40, WP43d, WP43f)', () => {
        expect(help).toContain(
            'eval risk is capped at the eval contract limit, and funded flat risk, funded ladder rungs and funded or live percent of cushion are placed in whole contracts, at most the contract limit.',
        );
        expect(help).not.toContain(
            'funded and live risk (flat risk, ladder rungs and percent of cushion)',
        );
        expect(help).toContain(
            'a funded flat risk or ladder rung below one contract is refused',
        );
    });

    it('says only funded flat risk and funded ladder rungs are rounded down, so eval rungs read as contract-capped (WP43e)', () => {
        expect(help).toContain(
            'Funded flat risk and funded ladder rungs are rounded down, and a funded flat risk or ladder rung below one contract is refused; percent risk takes at least one contract.',
        );
        expect(help).not.toContain(
            'Flat risk and ladder rungs are rounded down',
        );
    });

    it('says percent risk takes at least one contract and drops the old whole-contract-row wording (WP39e, WP43b)', () => {
        expect(help).toContain('percent risk takes at least one contract.');
        expect(help).not.toContain('on any whole-contract row');
    });

    it('states the room rule in its general form: skip below one contract when a lockout daily loss limit is tighter, one busting contract otherwise unless skipping unaffordable funded trades, which live trading never does, no trade without room (N-74, T33, WP43c, WP43d, WP43g)', () => {
        expect(help).toContain(
            'least one contract. When the room left for a whole-contract trade is below one contract, the trade is skipped and the day ends if a daily loss limit that only locks the day is the tighter limit (its room is below the drawdown cushion); otherwise one contract is still taken and its loss, capped at the room, busts the account, unless unaffordable funded trades are set to be skipped (a live trade always takes the one contract). When no room is left at all, no trade is placed and the day ends.',
        );
        expect(help).not.toContain(
            'is not placed, and the day ends, when a lockout daily loss limit leaves less room than one contract.',
        );
    });

    it('prop live has no way to skip an unaffordable trade, so the skip exception names funded trades only (WP43g)', () => {
        expect(Object.keys(liveArguments)).not.toContain('unaffordable');
        expect(Object.keys(liveArguments)).toContain('stop-points');
    });

    it('the live simulator caps to the cushion rather than skipping, so a live trade with room below one contract still takes the contract and busts, as the help says (WP43h)', () => {
        const plan = buildApexLivePlan();
        const state = plan.initialState();
        state.balance = state.threshold + 5;
        const positionSizing = resolvePositionSizing(InstrumentSymbol.NQ, 10);
        if (positionSizing === null) throw new Error('NQ sizing missing');
        expect(oneContractRisk(positionSizing)).toBeGreaterThan(5);
        const day = runLiveDay({
            commission: dollars(0),
            plan,
            positionSizing,
            rng: () => 0.999,
            rrRatio: 2,
            state,
            tradesPerDay: 1,
            winrate: fraction(0),
        });
        expect(day.traded).toBe(true);
        expect(day.busted).toBe(true);
    });

    it('names no flag prop sim lacks (WP43d)', async () => {
        expect(await flagsNamedButNotAccepted(simCommand)).toStrictEqual([]);
    });

    it('names no flag optimize funded lacks (WP43d)', async () => {
        expect(await flagsNamedButNotAccepted(optimizeFunded)).toStrictEqual(
            [],
        );
    });

    it('is the same help text on prop sim and optimize funded, so the room sentence has to hold for both (WP43b)', async () => {
        const resolvable = optimizeFunded.args;
        if (!resolvable) throw new Error('optimize funded command has no args');
        const resolved = await (typeof resolvable === 'function'
            ? resolvable()
            : resolvable);
        expect(resolved['stop-points']).toStrictEqual(
            simArguments['stop-points'],
        );
    });
});

describe('sim --unaffordable help (N-74, WP43d)', () => {
    it('says what each RungSizing value does, including the skip that ends the day', () => {
        const help = simArguments.unaffordable.description;
        expect(help).toContain(
            `${RungSizing.CapToCushion} cuts it to the room (a whole-contract trade keeps the whole contracts that fit; --stop-points says when one contract is still taken if none fits)`,
        );
        expect(help).toContain(
            `${RungSizing.SkipIfUnaffordable} skips the trade and ends the day, so a whole-contract trade whose one contract does not fit the room is skipped too`,
        );
    });

    it('names each value through the RungSizing enum, so a renamed value cannot drift out of the help (WP43c)', async () => {
        const renamedCap = 'renamedCapValue';
        const renamedSkip = 'renamedSkipValue';
        vi.resetModules();
        vi.doMock('~/lib/prop-calculator', async (importOriginal) => ({
            ...(await importOriginal<object>()),
            RungSizing: {
                CapToCushion: renamedCap,
                SkipIfUnaffordable: renamedSkip,
            },
        }));
        try {
            const shared = await import('~/cli/commands/prop/shared');
            const help = shared.tradingArguments.unaffordable.description;
            expect(help).toContain(`${renamedCap} cuts it to the room`);
            expect(help).toContain(
                `${renamedSkip} skips the trade and ends the day`,
            );
            expect(help).not.toContain(RungSizing.CapToCushion);
            expect(help).not.toContain(RungSizing.SkipIfUnaffordable);
        } finally {
            vi.doUnmock('~/lib/prop-calculator');
            vi.resetModules();
        }
    });
});

function nqTwentyPointSizing(): PositionSizingConfig {
    const sizing = resolvePositionSizing(InstrumentSymbol.NQ, 20);
    if (sizing === null) throw new Error('NQ sizing missing');
    return sizing;
}

describe('the --stop-points room sentence matches the engine (N-74, T33, WP43c)', () => {
    const positionSizing = nqTwentyPointSizing();
    const oneContract = oneContractRisk(positionSizing);
    const halfContract = oneContract / 2;

    function tradeAt(
        cushion: number,
        dailyLossLimit: null | number,
        breach: DailyLossLimitBreachEffect,
        rungSizing: RungSizing,
    ): SizedTrade {
        const { kind, room } = resolveAffordableRoomWithin(
            cushion,
            resolveDailyLossRoom(dailyLossLimit, 0, 0),
            breach,
        );
        return placeWholeContractTrade({
            intendedRisk: 3 * oneContract,
            maxContracts: null,
            positionSizing,
            room,
            roomKind: kind,
            rungSizing,
        });
    }

    it('places nothing when a lockout daily loss room below one contract is tighter than the drawdown cushion', () => {
        expect(
            tradeAt(
                5 * oneContract,
                halfContract,
                DailyLossLimitBreachEffect.Lockout,
                RungSizing.CapToCushion,
            ),
        ).toEqual({ rewardRisk: 0, risk: 0 });
    });

    it('places nothing when the drawdown cushion is a cent above a lockout daily loss room below one contract', () => {
        expect(
            tradeAt(
                halfContract + 0.01,
                halfContract,
                DailyLossLimitBreachEffect.Lockout,
                RungSizing.CapToCushion,
            ),
        ).toEqual({ rewardRisk: 0, risk: 0 });
    });

    it.each([
        [
            'a drawdown cushion below the lockout room',
            halfContract,
            5 * oneContract,
            DailyLossLimitBreachEffect.Lockout,
        ],
        [
            'a drawdown cushion equal to the lockout room',
            halfContract,
            halfContract,
            DailyLossLimitBreachEffect.Lockout,
        ],
        [
            'a drawdown cushion above the lockout room only by float rounding',
            halfContract + 1e-9,
            halfContract,
            DailyLossLimitBreachEffect.Lockout,
        ],
        [
            'no daily loss limit',
            halfContract,
            null,
            DailyLossLimitBreachEffect.Lockout,
        ],
        [
            'a tighter terminating daily loss room',
            5 * oneContract,
            halfContract,
            DailyLossLimitBreachEffect.Terminate,
        ],
    ])(
        'takes one contract with its loss capped at the room under %s',
        (_label, cushion, dailyLossLimit, breach) => {
            expect(
                tradeAt(
                    cushion,
                    dailyLossLimit,
                    breach,
                    RungSizing.CapToCushion,
                ),
            ).toEqual({ rewardRisk: oneContract, risk: halfContract });
        },
    );

    it('skips the one contract under --unaffordable skipIfUnaffordable', () => {
        expect(
            tradeAt(
                halfContract,
                5 * oneContract,
                DailyLossLimitBreachEffect.Lockout,
                RungSizing.SkipIfUnaffordable,
            ),
        ).toEqual({ rewardRisk: 0, risk: 0 });
    });

    it.each([
        DailyLossLimitBreachEffect.Lockout,
        DailyLossLimitBreachEffect.Terminate,
    ])(
        'places no trade when the %s daily loss limit has no room left at all',
        (breach) => {
            expect(
                tradeAt(5 * oneContract, 0, breach, RungSizing.CapToCushion),
            ).toEqual({ rewardRisk: 0, risk: 0 });
        },
    );
});

describe('sim granularity comparison (TG-7, R1-26)', () => {
    const tptPlan = planResolver.resolveOne({ firm: FirmId.Tpt });
    const RUN_ARGS = [
        '--trials',
        '60',
        '--eval-days',
        '30',
        '--funded-days',
        '20',
        '--seed',
        '7',
    ];

    function comparisonFor(granularity: string) {
        const inputs = parseSimInputs([
            '--path-granularity',
            granularity,
            ...RUN_ARGS,
        ]);
        const primary = simulate(inputs.toSimInputs(tptPlan));
        return {
            inputs,
            primary,
            rows: granularityComparison(inputs, tptPlan, primary),
        };
    }

    it('labels each row with the granularity it simulated', () => {
        const { inputs, primary, rows } = comparisonFor('2,10');
        expect(rows.map((row) => row.stepsPerR)).toStrictEqual([2, 10]);
        expect(inputs.toSimInputs(tptPlan).intradayPathStepsPerR).toBe(2);
        expect(rows[0]?.out).toBe(primary);
        expect(rows[1]?.out).toStrictEqual(
            simulate({
                ...inputs.toSimInputs(tptPlan),
                intradayPathStepsPerR: 10,
            }),
        );
        expect([
            rows[0]?.out.fundedBustProbability,
            rows[0]?.out.expectedMonthlyNet,
        ]).not.toStrictEqual([
            rows[1]?.out.fundedBustProbability,
            rows[1]?.out.expectedMonthlyNet,
        ]);
    });

    it('keeps label and value aligned when the list is reversed', () => {
        const { inputs, primary, rows } = comparisonFor('10,2');
        expect(rows.map((row) => row.stepsPerR)).toStrictEqual([10, 2]);
        expect(rows[0]?.out).toBe(primary);
        expect(rows[1]?.out).toStrictEqual(
            simulate({
                ...inputs.toSimInputs(tptPlan),
                intradayPathStepsPerR: 2,
            }),
        );
    });

    it('returns no rows for a single granularity or none', () => {
        const single = parseSimInputs(['--path-granularity', '4', ...RUN_ARGS]);
        const none = parseSimInputs(RUN_ARGS);
        expect(granularityComparison(single, tptPlan, BASE)).toStrictEqual([]);
        expect(granularityComparison(none, tptPlan, BASE)).toStrictEqual([]);
    });

    it('shows eval pass, funded survive, eval bust, funded bust and monthly net', () => {
        expect(
            GRANULARITY_TABLE_COLUMNS.map((column) => column.label),
        ).toStrictEqual([
            'steps/R',
            'eval pass',
            'funded survive',
            'bust in eval',
            'bust when funded',
            'monthly net',
        ]);
    });

    it('formats each cell from the matching SimOutputs field', () => {
        const out = fixture({
            bustProbability: 0.3,
            evalPassProbability: 0.2,
            expectedMonthlyNet: 1234,
            fundedBustProbability: 0.4,
            fundedSurvivalProbability: 0.05,
        });
        expect(granularityTableRow({ out, stepsPerR: 25 })).toStrictEqual([
            '25',
            formatPercent(0.2),
            formatPercent(0.05),
            formatPercent(0.3),
            formatPercent(0.4),
            formatCurrency(1234),
        ]);
    });
});

describe('sim --path-granularity help (R1-26)', () => {
    const description = simArguments['path-granularity'].description;

    it('promises the side-by-side comparison only sim renders', () => {
        expect(description).toMatch(/side-by-side comparison/);
        expect(description).toMatch(/eval/);
        expect(description).toMatch(/funded/);
        expect(description).not.toContain('\u{2014}');
    });

    it('keeps every other trading flag of the shared set', () => {
        expect(new Set(Object.keys(simArguments))).toStrictEqual(
            new Set(
                Object.keys({
                    ...planArguments,
                    ...tradingArguments,
                    ...pathGranularityComparisonArgument,
                    ...bankrollArguments,
                    ...compoundStartArgument,
                    ...liveTransferHazardArgument,
                    ...replayAccountsArgument,
                    ...roomShareArguments,
                    ...replayArguments,
                    ...replayStreamArguments,
                    ...evalStartArguments,
                    ...jsonArgument,
                }),
            ),
        );
    });

    it('still parses a comma list into every granularity', () => {
        expect(
            parseSimInputs(['--path-granularity', '4,10,25'])
                .intradayPathStepsPerR,
        ).toStrictEqual([4, 10, 25]);
    });
});

describe('prop sim spinner label (WP24)', () => {
    it('separates the plan label from the trial count with a colon, so a label that already holds a middle dot does not get a second one', () => {
        expect(simSpinnerLabel('$50K · Zero', 5000)).toBe(
            '$50K · Zero: 5000 trials',
        );
        expect(simSpinnerLabel('$50K · Zero', 5000).split(' · ')).toHaveLength(
            2,
        );
    });
});

const EXISTING_SUMMARY_LABELS = [
    'eval pass',
    'funded survive',
    'bust in eval',
    'bust when funded',
    'inactivity closure',
    'timeout',
    'days to pass (p50)',
    'days to pass (p95)',
    'expected attempts',
    'total cost',
    'cost / funded acct',
    'cost / drawdown $',
    'gross payout',
    'payouts / account',
    'payout / funded acct',
    'net',
    'monthly net',
    'ROI on cost',
    'expectancy per trade',
    'max drawdown (p95)',
    'loss streak (p95)',
];

const FUNDED_VALUE_LABEL = 'funded value (engine, 20 funded days, credit-free)';
const EV_PER_ATTEMPT_LABEL =
    'EV per attempt (ignores time; not the ranking objective)';
const WALK_LABEL = 'P(pass) and expected trades (random-walk approximation)';

const ATTEMPT_PRICE_LABEL = 'attempt price';
const PAYOUTS_PER_PAID_LABEL = 'payouts per paid funded account';
const AVERAGE_PAYOUT_LABEL = 'average payout per payout';
const FORMULA_LABEL = 'EV per attempt formula';
const BREAKEVEN_LABEL = 'breakeven pass rate';
const FUNDED_VALUE_RATIO_LABEL = 'funded value / attempt cost';
const LIVE_TRANSFER_SUFFIX = ' (incl. live transfer cash)';
const MINIMUM_BUDGET_LABEL = 'minimum budget for the loss target';
const CROSS_CHECK_LABEL = 'cross-check at that budget';

const ECONOMICS_LABELS = [
    ATTEMPT_PRICE_LABEL,
    'eval pass per attempt',
    'P(payout | funded)',
    PAYOUTS_PER_PAID_LABEL,
    AVERAGE_PAYOUT_LABEL,
    'P(k payouts | funded)',
    FUNDED_VALUE_LABEL,
    EV_PER_ATTEMPT_LABEL,
    FORMULA_LABEL,
    BREAKEVEN_LABEL,
    FUNDED_VALUE_RATIO_LABEL,
    'net R to pass',
    WALK_LABEL,
    'attempt pays (any payout)',
];

const ECONOMICS_ARGV = [
    '--funded-days',
    '20',
    '--risk',
    '200',
    '--winrate',
    '0.5',
    '--rr',
    '1',
];

function economicsFixture(overrides: Partial<SimOutputs> = {}): SimOutputs {
    return fixture({
        anyPayoutGivenFundedProbability: 0.5,
        attemptPassProbability: 0.25,
        attemptPaysProbability: 0.1,
        copyAccounts: 1,
        costPerAttempt: 100,
        drawdownAmount: 2000,
        estimates: {
            ...BASE.estimates,
            anyPayoutGivenFundedProbability: {
                standardError: 0.02,
                value: 0.5,
            },
            attemptPassProbability: { standardError: 0.01, value: 0.25 },
            attemptPaysProbability: { standardError: 0.005, value: 0.1 },
            costPerAttempt: { standardError: 2, value: 100 },
            expectedNetPerAttempt: { standardError: 10, value: 150 },
            expectedPayoutPerFundedAccount: { standardError: 50, value: 1000 },
            payoutsPerFundedAccount: { standardError: 0.1, value: 1.5 },
        },
        expectedNetPerAttempt: 150,
        expectedPayoutPerFundedAccount: 1000,
        fundedPayoutCountDistribution: [
            0.5, 0.25, 0.25, 0, 0, 0, 0, 0, 0, 0, 0,
        ],
        fundedPayoutValues: Array.from({ length: 8 }, () => 500),
        payoutsPerFundedAccount: 1.5,
        profitTarget: 3000,
        tradesPerSuccessfulAttempt: 120,
        ...overrides,
    });
}

function economicsValue(
    rows: readonly (readonly [string, string])[],
    label: string,
): string | undefined {
    return rows.find(([rowLabel]) => rowLabel === label)?.[1];
}

describe('sim attempt economics lines (PT-54, F-V8, F-V9, F-V22)', () => {
    const inputs = parseSimInputs(ECONOMICS_ARGV);
    const rows = simEconomicsRows(economicsFixture(), inputs, apexEodPlan());

    it('keeps every existing summary line, in order, so monthly net stays ahead of EV per attempt (VD-28)', () => {
        expect(simSummaryRows(BASE).map(([label]) => label)).toStrictEqual(
            EXISTING_SUMMARY_LABELS,
        );
    });

    it('adds the attempt economics lines in the documented order', () => {
        expect(rows.map(([label]) => label)).toStrictEqual(ECONOMICS_LABELS);
    });

    it('prints each per-attempt rate with its standard error', () => {
        expect(economicsValue(rows, 'eval pass per attempt')).toBe('25% ± 1%');
        expect(economicsValue(rows, 'P(payout | funded)')).toBe('50% ± 2%');
        expect(economicsValue(rows, ATTEMPT_PRICE_LABEL)).toBe('$100 (SE $2)');
        expect(economicsValue(rows, 'attempt pays (any payout)')).toBe(
            '10% ± 0.5%',
        );
    });

    it('prints the payouts per funded account distribution with a 10+ tail', () => {
        expect(economicsValue(rows, 'P(k payouts | funded)')).toBe(
            '0: 50% | 1: 25% | 2: 25% | 3: <32% | 4: <32% | 5: <32% | 6: <32% | 7: <32% | 8: <32% | 9: <32% | 10+: <32%',
        );
    });

    it('says no trial reached funded when the distribution is empty', () => {
        const empty = simEconomicsRows(
            economicsFixture({ fundedPayoutCountDistribution: [] }),
            inputs,
            apexEodPlan(),
        );
        expect(economicsValue(empty, 'P(k payouts | funded)')).toBe(
            'n/a (no trial reached funded)',
        );
    });

    it('prints the funded value, EV per attempt, breakeven and funded value / attempt cost from the one EV definition', () => {
        expect(economicsValue(rows, FUNDED_VALUE_LABEL)).toBe(
            '$1,000 (SE $50)',
        );
        expect(economicsValue(rows, EV_PER_ATTEMPT_LABEL)).toBe(
            '$150 (SE $10)',
        );
        expect(economicsValue(rows, 'breakeven pass rate')).toBe('10%');
        expect(economicsValue(rows, 'funded value / attempt cost')).toBe(
            '10.00x (net 9:1)',
        );
    });

    it('totals the funded value over the copy group like the EV per attempt', () => {
        const copied = simEconomicsRows(
            economicsFixture({ copyAccounts: 3 }),
            inputs,
            apexEodPlan(),
        );
        expect(economicsValue(copied, FUNDED_VALUE_LABEL)).toBe(
            '$3,000 (SE $150)',
        );
    });

    it('explains a missing breakeven with the typed reason', () => {
        const noValue = simEconomicsRows(
            economicsFixture({
                estimates: {
                    ...economicsFixture().estimates,
                    expectedPayoutPerFundedAccount: {
                        standardError: null,
                        value: 0,
                    },
                },
                expectedNetPerAttempt: -100,
                expectedPayoutPerFundedAccount: 0,
            }),
            inputs,
            apexEodPlan(),
        );
        expect(economicsValue(noValue, 'breakeven pass rate')).toBe(
            'n/a: a funded account earns nothing',
        );
    });

    it('shows the funded value row as n/a with a reason when the decomposition itself is invalid, not a bare amount (PT-54 review F-V8)', () => {
        const invalid = simEconomicsRows(
            economicsFixture({ expectedNetPerAttempt: NaN }),
            inputs,
            apexEodPlan(),
        );
        const reason = economicsValue(invalid, EV_PER_ATTEMPT_LABEL);
        expect(reason).toMatch(/^n\/a: /);
        expect(economicsValue(invalid, FUNDED_VALUE_LABEL)).toBe(reason);
    });

    it('prints the net R to pass and the two-barrier walk beside the simulated trades per pass (the 50/50 fixture: 40% in 150 trades)', () => {
        expect(economicsValue(rows, 'net R to pass')).toBe('15.0R');
        expect(economicsValue(rows, WALK_LABEL)).toBe(
            '40% pass, 150.0 trades to pass or bust (simulated trades per pass 120.0)',
        );
    });

    it('says no positive edge instead of a walk when the expectancy is not positive', () => {
        const noEdge = simEconomicsRows(
            economicsFixture(),
            parseSimInputs([
                '--funded-days',
                '20',
                '--winrate',
                '0.3',
                '--rr',
                '2',
            ]),
            apexEodPlan(),
        );
        expect(economicsValue(noEdge, WALK_LABEL)).toBe('no positive edge');
    });

    it('does not invent a single risk for a ladder run', () => {
        const ladder = simEconomicsRows(
            economicsFixture(),
            parseSimInputs([...ECONOMICS_ARGV, '--ladder', '400,600']),
            apexEodPlan(),
        );
        expect(economicsValue(ladder, 'net R to pass')).toBe(
            'n/a (an eval ladder has no single risk per trade)',
        );
        expect(economicsValue(ladder, WALK_LABEL)).toBe(
            'n/a (an eval ladder has no single risk per trade)',
        );
    });

    it('prints no eval pace for an instant-funded plan', () => {
        const instant = ALL_FIRMS.flatMap((firm) => [...firm.plans]).find(
            (plan) => plan.isInstantFunded,
        );
        if (!instant) throw new Error('no instant-funded plan registered');
        const instantRows = simEconomicsRows(
            economicsFixture(),
            inputs,
            instant,
        );
        expect(economicsValue(instantRows, 'net R to pass')).toBe(
            'n/a (instant funded: no eval)',
        );
        expect(economicsValue(instantRows, WALK_LABEL)).toBe(
            'n/a (instant funded: no eval)',
        );
    });

    it('prints the payouts per paid funded account and the average payout per payout with the funded trials they come from (F-V9)', () => {
        expect(economicsValue(rows, PAYOUTS_PER_PAID_LABEL)).toBe(
            '3.00 (n = 8 funded trials)',
        );
        expect(economicsValue(rows, AVERAGE_PAYOUT_LABEL)).toBe(
            `${formatCurrency(1000 / 1.5)} (n = 8 funded trials)`,
        );
        expect(rows.map(([label]) => label)).not.toContain(
            'payouts per funded-account',
        );
    });

    it('says why the paid-account figures are missing when no funded account paid', () => {
        const none = simEconomicsRows(
            economicsFixture({
                anyPayoutGivenFundedProbability: 0,
                payoutsPerFundedAccount: 0,
            }),
            inputs,
            apexEodPlan(),
        );
        expect(economicsValue(none, PAYOUTS_PER_PAID_LABEL)).toMatch(/^n\/a/);
        expect(economicsValue(none, AVERAGE_PAYOUT_LABEL)).toMatch(/^n\/a/);
    });

    it('prints the filled EV formula from the library numbers', () => {
        expect(economicsValue(rows, FORMULA_LABEL)).toBe(
            `25% chance to pass the eval × $1,000 of payouts − $100 of cost = $150 (SE $10)`,
        );
    });

    it('explains an invalid decomposition on the price and formula rows too', () => {
        const invalid = simEconomicsRows(
            economicsFixture({ expectedNetPerAttempt: NaN }),
            inputs,
            apexEodPlan(),
        );
        const reason = economicsValue(invalid, EV_PER_ATTEMPT_LABEL);
        expect(economicsValue(invalid, ATTEMPT_PRICE_LABEL)).toBe(reason);
        expect(economicsValue(invalid, FORMULA_LABEL)).toBe(reason);
    });

    describe('with a live transfer (PT-93 fold)', () => {
        const liveOut = economicsFixture({
            expectedAttempts: 2,
            expectedLiveTransferCash: 50,
            expectedNetPerAttempt: 175,
        });
        const liveRows = simEconomicsRows(liveOut, inputs, apexEodPlan());
        const library = attemptEconomicsOfRun(liveOut, 20).value;

        it('prints the library breakeven, which folds the live transfer cash per attempt', () => {
            expect(library?.liveTransferCashPerAttempt).toBe(25);
            expect(library?.breakevenPassRate.value).toBeCloseTo(
                100 / 1100,
                10,
            );
            expect(
                economicsValue(
                    liveRows,
                    `${BREAKEVEN_LABEL}${LIVE_TRANSFER_SUFFIX}`,
                ),
            ).toBe(formatPercent(100 / 1100));
            expect(
                economicsValue(
                    liveRows,
                    `${FUNDED_VALUE_RATIO_LABEL}${LIVE_TRANSFER_SUFFIX}`,
                ),
            ).toBe('11.00x (net 10:1)');
        });

        it('adds the live transfer term to the filled formula', () => {
            expect(economicsValue(liveRows, FORMULA_LABEL)).toBe(
                `25% chance to pass the eval × $1,000 of payouts + $25 from live − $100 of cost = $175 (SE $10)`,
            );
        });

        it('keeps the plain labels when there is no live transfer cash', () => {
            expect(economicsValue(rows, BREAKEVEN_LABEL)).toBe('10%');
            expect(
                rows
                    .map(([label]) => label)
                    .filter((label) => label.includes(LIVE_TRANSFER_SUFFIX)),
            ).toStrictEqual([]);
        });
    });
});

const TWO_POINT_NETS: number[] = Array.from({ length: 1000 }, (_, index) =>
    index % 5 === 0 ? 900 : -100,
);

function bankrollInputs(
    bankroll: null | number,
    lossThreshold: null | number,
): BankrollInputs {
    return {
        bankroll: bankroll === null ? null : dollars(bankroll),
        lossThreshold: lossThreshold === null ? null : fraction(lossThreshold),
    };
}

function percentIn(text: string | undefined): number {
    const match = /^(-?\d+(?:\.\d+)?)%/.exec(text ?? '');
    if (!match?.[1]) throw new Error(`no percent in "${String(text)}"`);
    return Number(match[1]) / 100;
}

function twoPointFixture(overrides: Partial<SimOutputs> = {}): SimOutputs {
    return economicsFixture({
        attemptPaysProbability: 0.2,
        costPerAttempt: 100,
        expectedNetPerAttempt: 100,
        expectedTotalCost: 100,
        netValues: TWO_POINT_NETS,
        ...overrides,
    });
}

describe('sim bankroll lines (PT-54, F-V13)', () => {
    const inputs = parseSimInputs(['--seed', '42']);

    it('prints nothing without --bankroll or --loss-threshold', () => {
        expect(
            simBankrollRows(
                twoPointFixture(),
                inputs,
                bankrollInputs(null, null),
            ),
        ).toStrictEqual([]);
    });

    it('prints attempts affordable, the batch loss headline, the no-payout row and an unset threshold, in that order', () => {
        const rows = simBankrollRows(
            twoPointFixture(),
            inputs,
            bankrollInputs(5000, null),
        );
        expect(rows.map(([label]) => label)).toStrictEqual([
            'attempts affordable',
            'P(batch net < 0) over 50 attempts',
            'P(no payout from 50 attempts)',
            'minimum budget for the loss target',
        ]);
        expect(economicsValue(rows, 'attempts affordable')).toBe(
            '50 at $100 per attempt',
        );
        expect(economicsValue(rows, 'minimum budget for the loss target')).toBe(
            'threshold not set',
        );
    });

    it('computes P(batch net < 0) from the run nets: within 3 SE of the exact 0.018502 for the p 0.2, value 1,000, cost 100 two-point case', () => {
        const rows = simBankrollRows(
            twoPointFixture(),
            inputs,
            bankrollInputs(5000, null),
        );
        const text = economicsValue(rows, 'P(batch net < 0) over 50 attempts');
        const standardError = Math.sqrt((0.018502 * (1 - 0.018502)) / 10_000);
        expect(Math.abs(percentIn(text) - 0.018502)).toBeLessThan(
            3 * standardError + 0.0005,
        );
        expect(text).toMatch(/± \d+\.\d%$/);
    });

    it('prints the no-payout probability only as a secondary row with its meaning', () => {
        const rows = simBankrollRows(
            twoPointFixture(),
            inputs,
            bankrollInputs(5000, null),
        );
        expect(economicsValue(rows, 'P(no payout from 50 attempts)')).toBe(
            '<1% (ignores payout size)',
        );
    });

    it('prints the minimum budget for the loss target on P(batch net < 0), near the exact 44 attempts', () => {
        const rows = simBankrollRows(
            twoPointFixture(),
            inputs,
            bankrollInputs(5000, 0.05),
        );
        const text =
            economicsValue(rows, 'minimum budget for the loss target') ?? '';
        const match =
            /^\$([\d,]+) \((\d+) attempts, P\(batch net < 0\) at or below 5% from there up to 1000 attempts\)$/.exec(
                text,
            );
        expect(match).not.toBeNull();
        const attempts = Number(match?.[2]);
        expect(attempts).toBeGreaterThanOrEqual(43);
        expect(attempts).toBeLessThanOrEqual(45);
        expect(Number(match?.[1]?.replaceAll(',', ''))).toBe(attempts * 100);
    });

    it('says no positive edge when the EV per attempt is not positive', () => {
        const rows = simBankrollRows(
            twoPointFixture({
                expectedNetPerAttempt: -100,
                netValues: [-100],
            }),
            inputs,
            bankrollInputs(5000, 0.05),
        );
        expect(economicsValue(rows, 'minimum budget for the loss target')).toBe(
            'no positive edge',
        );
        expect(economicsValue(rows, 'P(batch net < 0) over 50 attempts')).toBe(
            '>99%',
        );
    });

    it('prints only the minimum budget when a threshold is given without a bankroll', () => {
        const rows = simBankrollRows(
            twoPointFixture({ netValues: [100] }),
            inputs,
            bankrollInputs(null, 0.05),
        );
        expect(rows).toStrictEqual([
            [
                'minimum budget for the loss target',
                '$100 (1 attempt, P(batch net < 0) at or below 5% from there up to 1000 attempts)',
            ],
            [
                'cross-check at that budget',
                '0% (assumes one value per paying attempt)',
            ],
        ]);
    });

    it('samples whole trials, priced at the spend per trial, when a trial can hold several attempts', () => {
        const rows = simBankrollRows(
            twoPointFixture({ expectedTotalCost: 250 }),
            parseSimInputs(['--seed', '42', '--max-attempts', '3']),
            bankrollInputs(5000, null),
        );
        expect(rows.map(([label]) => label)).toStrictEqual([
            'attempts affordable',
            'P(batch net < 0) over 20 trials of up to 3 attempts',
            'P(no payout from 50 attempts)',
            'minimum budget for the loss target',
        ]);
    });

    describe('minimum budget from the compound distribution (F-V13)', () => {
        const COST = 100;
        const THREE_POINT_NETS: number[] = Array.from(
            { length: 100 },
            (_, index) => {
                if (index < 60) return -COST;
                return (index < 90 ? 400 : 5000) - COST;
            },
        );
        const threePoint = twoPointFixture({
            costPerAttempt: COST,
            expectedNetPerAttempt: 520,
            expectedTotalCost: COST,
            netValues: THREE_POINT_NETS,
        });
        const threshold = 0.05;

        function closedFormMinimumAttempts(): null | number {
            const { pAttemptPays, valuePerPayingAttempt } =
                empiricalPayingStatsOf(THREE_POINT_NETS, dollars(COST));
            return minimumAttemptsForLossTarget({
                cap: 1000,
                lossProbability: (attempts) =>
                    batchLossClosedForm({
                        attemptCost: dollars(COST),
                        attempts,
                        pAttemptPays,
                        valuePerPayingAttempt,
                    }).value ?? 1,
                meanNetPerSample: dollars(520),
                sampleUnit: LossSampleUnit.Attempt,
                threshold: fraction(threshold),
            }).value;
        }

        it('asks for more attempts than the one-value closed form, which understates dispersed payouts', () => {
            const rows = simBankrollRows(
                threePoint,
                inputs,
                bankrollInputs(null, threshold),
            );
            const closedForm = closedFormMinimumAttempts();
            expect(closedForm).not.toBeNull();
            expect(
                attemptsIn(economicsValue(rows, MINIMUM_BUDGET_LABEL)),
            ).toBeGreaterThan(closedForm ?? Infinity);
        });

        it('prints the closed form at that budget as a labelled cross-check, below the target the compound figure only just meets', () => {
            const rows = simBankrollRows(
                threePoint,
                inputs,
                bankrollInputs(null, threshold),
            );
            const attempts = attemptsIn(
                economicsValue(rows, MINIMUM_BUDGET_LABEL),
            );
            const { pAttemptPays, valuePerPayingAttempt } =
                empiricalPayingStatsOf(THREE_POINT_NETS, dollars(COST));
            const closedFormAtBudget = batchLossClosedForm({
                attemptCost: dollars(COST),
                attempts,
                pAttemptPays,
                valuePerPayingAttempt,
            }).value;
            expect(rows.map(([label]) => label)).toStrictEqual([
                MINIMUM_BUDGET_LABEL,
                CROSS_CHECK_LABEL,
            ]);
            expect(economicsValue(rows, CROSS_CHECK_LABEL)).toBe(
                `${formatPercent(closedFormAtBudget ?? NaN)} (assumes one value per paying attempt)`,
            );
            expect(closedFormAtBudget).toBeLessThan(threshold);
        });

        it('prints no cross-check when there is no minimum budget to cross-check', () => {
            const unset = simBankrollRows(
                threePoint,
                inputs,
                bankrollInputs(5000, null),
            );
            expect(unset.map(([label]) => label)).not.toContain(
                CROSS_CHECK_LABEL,
            );
            const noEdge = simBankrollRows(
                twoPointFixture({ netValues: [-100] }),
                inputs,
                bankrollInputs(5000, threshold),
            );
            expect(economicsValue(noEdge, MINIMUM_BUDGET_LABEL)).toBe(
                'no positive edge',
            );
            expect(noEdge.map(([label]) => label)).not.toContain(
                CROSS_CHECK_LABEL,
            );
        });

        it('keeps whole trials priced at the spend per trial for --max-attempts above 1', () => {
            const rows = simBankrollRows(
                twoPointFixture({ expectedTotalCost: 250 }),
                parseSimInputs(['--seed', '42', '--max-attempts', '3']),
                bankrollInputs(null, threshold),
            );
            const text = economicsValue(rows, MINIMUM_BUDGET_LABEL) ?? '';
            const match = /^\$([\d,]+) \((\d+) trials?,/.exec(text);
            expect(match).not.toBeNull();
            expect(Number(match?.[1]?.replaceAll(',', ''))).toBe(
                Number(match?.[2]) * 250,
            );
        });
    });
});

function attemptsIn(text: string | undefined): number {
    const match = /^\$[\d,]+ \((\d+) attempts?,/.exec(text ?? '');
    if (!match?.[1]) throw new Error(`no attempts in "${String(text)}"`);
    return Number(match[1]);
}

async function capturedSimRun(argv: string[]): Promise<string> {
    const written: string[] = [];
    const writeSpies = [
        vi
            .spyOn(process.stdout, 'write')
            .mockImplementation((chunk: string | Uint8Array) => {
                written.push(String(chunk));
                return true;
            }),
        vi.spyOn(process.stderr, 'write').mockImplementation(() => true),
    ];
    const exitCode = process.exitCode;
    try {
        await simCommand.run?.({
            args: parseArgs<typeof simArguments>(argv, simArguments),
            cmd: simCommand,
            rawArgs: argv,
        });
    } finally {
        for (const spy of writeSpies) spy.mockRestore();
        restoreExitCode(exitCode);
    }
    return written.join('');
}

const SMALL_SIM = [
    '--firm',
    'mffu',
    '--variant',
    'rapid-eod',
    '--trials',
    '40',
    '--eval-days',
    '20',
    '--funded-days',
    '20',
];

describe('prop sim prints the economics after the existing lines (PT-54)', () => {
    it('accepts --bankroll and --loss-threshold and names them in its help', async () => {
        expect(await acceptedFlags(simCommand)).toEqual(
            expect.arrayContaining(['bankroll', 'loss-threshold']),
        );
        expect(await flagsNamedButNotAccepted(simCommand)).toStrictEqual([]);
    });

    it('repeats a typed win rate and loss threshold as they were typed', async () => {
        const stdout = await capturedSimRun([
            ...SMALL_SIM,
            '--winrate',
            '0.455',
            '--rr',
            '2',
            '--loss-threshold',
            '0.125',
        ]);
        expect(stdout).toContain('45.5% WR');
        expect(stdout).toContain('with a win rate of 45.5% and 2:1');
        expect(stdout).toMatch(
            /at or below 12\.5% from there|no positive edge/,
        );
    });

    it('prints monthly net first, then the attempt economics and the bankroll lines', async () => {
        const stdout = await capturedSimRun([
            ...SMALL_SIM,
            '--bankroll',
            '5000',
            '--loss-threshold',
            '0.05',
        ]);
        const monthly = stdout.indexOf('monthly net');
        const evPerAttempt = stdout.indexOf(EV_PER_ATTEMPT_LABEL);
        expect(monthly).toBeGreaterThanOrEqual(0);
        expect(evPerAttempt).toBeGreaterThan(monthly);
        expect(stdout).toContain('attempts affordable');
        expect(stdout).toContain('P(no payout from');
        expect(stdout).toContain('minimum budget for the loss target');
        expect(stdout).not.toMatch(
            /\b(?:implausible|no|strong|typical) edge\b/,
        );
    });

    it('prints the plausibility note for 70% at 1:1 with the Kelly growth and the pace at the run trades per day (F-V22)', async () => {
        const stdout = await capturedSimRun([
            ...SMALL_SIM,
            '--winrate',
            '0.7',
            '--rr',
            '1',
            '--tpd',
            '4',
        ]);
        expect(stdout).toContain(
            edgePlausibilityNote({
                rrRatio: 1,
                tradesPerDay: 4,
                winrate: fraction(0.7),
            }) ?? 'missing note',
        );
        expect(stdout).toContain(
            'with a win rate of 70% and 1:1 (normal is up to +0.3R, strong up to +0.35R). Kelly would grow your own money by 8.58% per trade; with 4 trades a day for 21 trading days it becomes more than 1,000×',
        );
    });

    it('accepts --compound-start and prints what it becomes in the note (F-V22)', async () => {
        expect(await acceptedFlags(simCommand)).toContain('compound-start');
        expect(await flagsNamedButNotAccepted(simCommand)).toStrictEqual([]);
        const stdout = await capturedSimRun([
            ...SMALL_SIM,
            '--winrate',
            '0.7',
            '--rr',
            '1',
            '--tpd',
            '3',
            '--compound-start',
            '5000',
        ]);
        expect(stdout).toContain('178.36×, so $5,000 would become $891,815');
    });

    it('prints no plausibility note at a typical edge even with --compound-start (F-V22)', async () => {
        const stdout = await capturedSimRun([
            ...SMALL_SIM,
            '--winrate',
            '0.52',
            '--rr',
            '1',
            '--compound-start',
            '5000',
        ]);
        expect(stdout).not.toContain('Full Kelly');
    });
});

describe('prop sim prices the live-transfer hazard as your own assumption (PT-73)', () => {
    it('accepts --live-transfer-hazard and names it in its help', async () => {
        expect(await acceptedFlags(simCommand)).toContain(
            'live-transfer-hazard',
        );
        expect(await flagsNamedButNotAccepted(simCommand)).toStrictEqual([]);
    });

    it('prints no live-transfer line when the flag is absent', async () => {
        const stdout = await capturedSimRun(SMALL_SIM);
        expect(stdout).not.toContain('Live transfer');
    });

    it('labels the hazard as your assumption and reports the share sent live', async () => {
        const stdout = await capturedSimRun([
            ...SMALL_SIM,
            '--live-transfer-hazard',
            '0.5',
            '--winrate',
            '0.6',
            '--funded-days',
            '60',
        ]);
        expect(stdout).toContain(
            'Chance to go live after a payout: 50% (your own guess).',
        );
        expect(stdout).toContain('After that the account counts as $0.');
    });

    it('says the modeled live plan continues the account when sizing is set', async () => {
        const stdout = await capturedSimRun([
            ...SMALL_SIM,
            '--live-transfer-hazard',
            '0.5',
            '--winrate',
            '0.6',
            '--funded-days',
            '60',
            '--stop-points',
            '10',
        ]);
        expect(stdout).toContain(
            'After that its regular live withdrawals count.',
        );
    });
});

describe('prop sim names a verified firm trigger it enforces (PT-73)', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('prints the priced-trigger line only when the firm has one', async () => {
        const plain = await capturedSimRun(SMALL_SIM);
        expect(plain).not.toContain('confirmed trigger');
        const firm = findFirm(FirmId.Mffu);
        if (!firm) throw new Error('MFFU not registered');
        vi.spyOn(firm.accountPolicy, 'liveTriggersFor').mockReturnValue([
            new CumulativeAmountTrigger(dollars(1500), {
                fetchedOn: '2026-09-26',
                quote: 'quote',
                sourceKind: PolicySourceKind.LiveFetch,
                url: 'https://example.invalid/rule',
                verification: PolicyVerification.Confirmed,
            }),
        ]);
        const enforced = await capturedSimRun(SMALL_SIM);
        expect(enforced).toContain(
            'An account goes live once it has paid out $1,500 (https://example.invalid/rule, 26 Sep 2026: “quote”).',
        );
        expect(enforced).toContain('$1,500');
    });

    it('says the rest of the account is valued at $0 for a trigger-only run with no modeled live plan', async () => {
        const firm = findFirm(FirmId.Mffu);
        if (!firm) throw new Error('MFFU not registered');
        vi.spyOn(firm.accountPolicy, 'liveTriggersFor').mockReturnValue([
            new CumulativeAmountTrigger(dollars(1500), {
                fetchedOn: '2026-09-26',
                quote: 'quote',
                sourceKind: PolicySourceKind.LiveFetch,
                url: 'https://example.invalid/rule',
                verification: PolicyVerification.Confirmed,
            }),
        ]);
        const stdout = await capturedSimRun(SMALL_SIM);
        expect(stdout).not.toContain(
            'It is not known whether the chance to go live counts here.',
        );
        expect(stdout).toContain('After that the account counts as $0.');
    });
});
