import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import {
    kpiDescription,
    panelDescription,
    planComparisonDescription,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/kpiDescriptions';
import {
    PtddBench,
    ptddBenchScale,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ptddBench';
import { buildSimInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCalculator';
import { descriptionMessages } from '~/lib/i18n/messages/en/propToolPages/descriptions';
import {
    ALL_FIRMS,
    DayStopRuleKind,
    DEFAULT_RUNG_SIZING,
    dollars,
    flatDayPolicy,
    fraction,
    newFundedCycleTrackerAfterReset,
    PolicySizing,
    RetryKind,
    SIM_DEFAULTS,
    simulate,
    TRADING_DAYS_PER_MONTH,
    withFundedResetTaken,
} from '~/lib/prop-calculator';
import { mulberry32 } from '~/lib/prop-calculator/rng';
import {
    FundedStage,
    LossStreak,
    newPhaseStats,
    PayoutTotals,
    runFundedDays,
    TradeTotals,
} from '~/lib/prop-calculator/simulator';

import { TOOL_PAGES_TEXT } from '../../../stubs/toolPagesText';
import { TOOLS_TEXT } from '../../../stubs/toolsText';
import { EM_DASH } from '../../proseDashes';

const PROP_CALCULATOR_WEB_ROOT = path.join(
    process.cwd(),
    'src',
    'app',
    '[locale]',
    '(dashboard)',
    'profile',
    'prop-calculator',
);

function namesIn(text: string, names: readonly string[]): string[] {
    return names.filter((name) =>
        new RegExp(String.raw`\b${name}\b`, 'i').test(text),
    );
}

const GENERIC_FIRM_NAME_WORDS = new Set([
    'funded',
    'funding',
    'futures',
    'my',
    'profit',
    'take',
    'trader',
    'trading',
]);

function firmNameForms(displayName: string): string[] {
    const words = displayName.split(/\s+/);
    const prefixes = words.map((_word, index) =>
        words.slice(0, index + 1).join(' '),
    );
    const initials =
        words.length > 1 ? [words.map((word) => word[0]).join('')] : [];
    return [...prefixes, ...words, ...initials].filter(
        (form) => !GENERIC_FIRM_NAME_WORDS.has(form.toLowerCase()),
    );
}

function sourceFilesUnder(directory: string): string[] {
    return readdirSync(directory, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
        .map((entry) => path.join(entry.parentPath, entry.name));
}

describe('kpiDescriptions renames riskOfRuin to bustBeforePassing (F-V13, PT-61)', () => {
    it('has no riskOfRuin key', () => {
        expect(Object.hasOwn(descriptionMessages.kpi, 'riskOfRuin')).toBe(
            false,
        );
    });

    it('keeps the exact wording under bustBeforePassing', () => {
        expect(kpiDescription(TOOL_PAGES_TEXT, 'bustBeforePassing')).toBe(
            'Probability of busting the drawdown rule before hitting the profit target. Same number as bust% but framed as the risk you take on.',
        );
    });
});

describe('kpiDescriptions gains texts for the new attempt-economics KPIs (F-V9, PT-61)', () => {
    it.each([
        'evPerAttempt',
        'breakevenPassRate',
        'rewardToRisk',
        'payoutsPerFundedAccount',
        'payoutProbabilityGivenFunded',
    ] as const)('has a non-empty description for %s', (key) => {
        expect(kpiDescription(TOOL_PAGES_TEXT, key).length).toBeGreaterThan(0);
    });
});

describe('the monthly net description names every day in its duration (PT-111b)', () => {
    it('names the live days a transferred account keeps its slot', () => {
        expect(kpiDescription(TOOL_PAGES_TEXT, 'monthlyNet')).toContain(
            'the live days after a transfer included',
        );
    });
});

describe('kpiDescriptions and panelDescriptions (WP21b: no em dashes in writing)', () => {
    it('no KPI or panel description contains an em dash', () => {
        const withEmDash = [
            ...Object.entries(descriptionMessages.kpi),
            ...Object.entries(descriptionMessages.panel),
        ]
            .filter(([, text]) => text.includes(EM_DASH))
            .map(([key]) => key);
        expect(withEmDash).toEqual([]);
    });
});

describe('prop calculator web text (WP23: no em dashes in writing)', () => {
    it('no page, panel or helper under the prop calculator web tree contains an em dash', () => {
        const withEmDash = sourceFilesUnder(PROP_CALCULATOR_WEB_ROOT).flatMap(
            (file) =>
                readFileSync(file, 'utf8')
                    .split('\n')
                    .map((line, index) => ({ index, line }))
                    .filter(({ line }) => line.includes(EM_DASH))
                    .map(
                        ({ index }) =>
                            `${file.slice(PROP_CALCULATOR_WEB_ROOT.length + 1)}:${index + 1}`,
                    ),
        );
        expect(withEmDash).toEqual([]);
    });
});

describe('monthlyNet tooltip matches the engine for every plan and form input (T32, N-71, N-72, WP43 to WP43g)', () => {
    afterEach(() => {
        vi.doUnmock('~/lib/prop-calculator');
        vi.resetModules();
    });

    it('is the capped one-request horizon credit, the pool since funding, a funded reset or the last payout, and the per-account formula over the trial duration times the copy-traded accounts', () => {
        expect(kpiDescription(TOOL_PAGES_TEXT, 'monthlyNet')).toBe(
            `Expected $ profit per month after all fees, averaged across every trial, whether it passed, busted or timed out, plus a horizon credit: one more payout request for each account still open at the funded horizon end, net of the split and the payout method fee, and capped like a real request by the payout ladder step, request size, profit share and request caps, and by the plan's payout profit pool (the profit made since funding, a funded reset or the last payout, or the whole account profit on plans that pay from account profit) only on plans with no payout ladder and no profit share. The credit is $0 when those caps leave nothing to request (for example an emptied payout profit pool, or, on a plan whose ladder denies an unaffordable step, a step above what the account could withdraw: its withdrawable balance, or its profit share if lower), once a lifetime payout cap is reached or once the payout ladder is exhausted; the payout day, qualifying-day, consistency, minimum profit and minimum request gates are not applied to the credit, since continued trading would clear them. = (avg net + avg horizon credit) per account × ${TRADING_DAYS_PER_MONTH} ÷ avg trial duration in trading days, from the first eval day to the trial's end (the live days after a transfer included, when a live-transfer hazard is set), plus the rebuy lag times the average number of attempts a trial takes when the form sets a rebuy lag above 0 (at 0, the default, the duration alone), times the number of copy-traded accounts when the form sets more than one.`,
        );
    });

    it('takes the trading days per month from TRADING_DAYS_PER_MONTH instead of a duplicated literal', async () => {
        const mockedTradingDaysPerMonth = TRADING_DAYS_PER_MONTH + 1;
        vi.resetModules();
        vi.doMock('~/lib/prop-calculator', async (importOriginal) => ({
            ...(await importOriginal<object>()),
            TRADING_DAYS_PER_MONTH: mockedTradingDaysPerMonth,
        }));
        const reloaded =
            await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/kpiDescriptions');
        expect(
            reloaded.kpiDescription(TOOL_PAGES_TEXT, 'monthlyNet'),
        ).toContain(
            `× ${mockedTradingDaysPerMonth} ÷ avg trial duration in trading days,`,
        );
    });

    it('says the denominator adds the rebuy lag per attempt when one is set and is the duration alone at 0, the default the calculator form passes', () => {
        expect(buildSimInputs(defaultCalculatorState()).rebuyLagDays).toBe(0);
        expect(SIM_DEFAULTS.rebuyLagDays).toBe(0);
        expect(kpiDescription(TOOL_PAGES_TEXT, 'monthlyNet')).toContain(
            "÷ avg trial duration in trading days, from the first eval day to the trial's end (the live days after a transfer included, when a live-transfer hazard is set), plus the rebuy lag times the average number of attempts a trial takes when the form sets a rebuy lag above 0 (at 0, the default, the duration alone), times the number of copy-traded accounts",
        );
    });

    it('matches the simulator: the denominator is the duration at 0 and the duration plus the rebuy lag times the average attempts at a lag above 0', () => {
        const rebuyLagDays = 4;
        const base = buildSimInputs({
            ...defaultCalculatorState(),
            maxAttempts: 3,
            trials: 200,
            winrate: 0.3,
        });
        const withoutLag = simulate(base);
        const withLag = simulate({ ...base, rebuyLagDays });
        const creditInclusiveNet =
            withoutLag.expectedNet + withoutLag.expectedHorizonCredit;
        expect(withoutLag.expectedAttempts).toBeGreaterThan(1);
        expect(creditInclusiveNet).not.toBe(0);
        expect(withLag.expectedNet).toBe(withoutLag.expectedNet);
        expect(withLag.expectedAttempts).toBe(withoutLag.expectedAttempts);
        const durationAtZero =
            (creditInclusiveNet * TRADING_DAYS_PER_MONTH) /
            withoutLag.expectedMonthlyNet;
        expect(withLag.expectedMonthlyNet).toBeCloseTo(
            (creditInclusiveNet * TRADING_DAYS_PER_MONTH) /
                (durationAtZero + rebuyLagDays * withoutLag.expectedAttempts),
            6,
        );
        expect(withLag.expectedMonthlyNet).not.toBeCloseTo(
            withoutLag.expectedMonthlyNet,
            6,
        );
    });

    it('a funded reset restarts the cycle profit pool at the reset balance, as the gloss says', () => {
        const plan = ALL_FIRMS.flatMap((firm) => firm.plans).find(
            (candidate) => candidate.fundedReset !== null,
        );
        if (!plan) throw new Error('no plan with a funded reset');
        const state = plan.initialState();
        plan.beginFundedPhase(state);
        const tracker = newFundedCycleTrackerAfterReset(state, 1);
        expect(tracker.lastPayoutBalance).toBe(state.balance);
        expect(tracker.payoutsIssued).toBe(0);
    });

    it('the simulator restarts the pool at the reset balance when an account it runs busts and takes a funded reset (WP43h)', () => {
        const withReset = ALL_FIRMS.flatMap((firm) => firm.plans).find(
            (candidate) => candidate.fundedReset !== null,
        );
        if (!withReset) throw new Error('no plan with a funded reset');
        const plan = withFundedResetTaken(withReset, true);
        const losingRun = (maxDays: number) => {
            const state = plan.initialState();
            plan.beginFundedPhase(state);
            const fundedStartBalance = state.balance;
            const totals = new TradeTotals();
            const run = runFundedDays({
                commission: dollars(0),
                dayOffsetBase: 0,
                dayPolicy: flatDayPolicy(
                    plan.fundedDrawdown.amount,
                    1,
                    { kind: DayStopRuleKind.None },
                    PolicySizing.ContractCapped,
                ),
                discounts: undefined,
                equityCurve: null,
                idleDayProbability: 0,
                maxDays,
                minRetainedCushion: plan.resolveRetainedCushion(undefined),
                payoutRequestSize: undefined,
                plan,
                positionSizing: null,
                rng: mulberry32(1),
                rrRatio: 2,
                rungSizing: DEFAULT_RUNG_SIZING,
                sink: new PayoutTotals(),
                state,
                stats: newPhaseStats(
                    state.balance,
                    totals,
                    new LossStreak(totals),
                ),
                winrate: fraction(0),
            });
            return { fundedStartBalance, run, state };
        };
        const firstReset = losingRun(TRADING_DAYS_PER_MONTH).run
            .fundedResets[0];
        if (!firstReset) throw new Error('the losing run never took a reset');

        const { fundedStartBalance, run, state } = losingRun(
            firstReset.dayOffset,
        );
        expect(run.fundedResets).toHaveLength(1);
        expect(run.stage).toBe(FundedStage.HorizonReached);
        expect(state.balance).toBe(fundedStartBalance);
        expect(run.tracker.fundedResetsUsed).toBe(1);
        expect(run.tracker.lastPayoutBalance).toBe(fundedStartBalance);
        expect(run.tracker.payoutsIssued).toBe(0);
    });
});

describe('P(no payout) is documented on both comparison panels (PT-61d, F-V25)', () => {
    const definition =
        'P(no payout) = share of trials that reached funded and took no payout within the funded horizon';

    it.each(['firmComparison', 'planComparison'] as const)(
        '%s states the P(no payout) definition',
        (key) => {
            expect(descriptionMessages.panel[key]).toContain(definition);
        },
    );
});

describe('the plan comparison tooltip explains the PT:DD grades the table prints, not colours (wave 7 review)', () => {
    it('names every grade and no colour', () => {
        for (const bench of Object.values(PtddBench)) {
            expect(
                planComparisonDescription(
                    TOOL_PAGES_TEXT,
                    ptddBenchScale(TOOLS_TEXT),
                ),
            ).toContain(bench);
        }
        expect(
            planComparisonDescription(
                TOOL_PAGES_TEXT,
                ptddBenchScale(TOOLS_TEXT),
            ),
        ).not.toMatch(/\b(?:green|amber|red)\b/i);
    });
});

describe('the cost and cash-flow tooltips name no re-buy firm by hand (N-84, WP52b)', () => {
    const rebuyPlans = ALL_FIRMS.flatMap((firm) =>
        firm.plans
            .filter((plan) => plan.fees.retry === RetryKind.Rebuy)
            .map((plan) => ({ firm, plan })),
    );
    const retryTexts = {
        cashFlow: panelDescription(TOOL_PAGES_TEXT, 'cashFlow'),
        totalCost: kpiDescription(TOOL_PAGES_TEXT, 'totalCost'),
    };

    it('the firm data still has plans whose every retry is a re-buy', () => {
        expect(rebuyPlans.length).toBeGreaterThan(0);
    });

    function firmMentionsIn(text: string): string[] {
        const firmNames = ALL_FIRMS.flatMap((firm) => [
            firm.id,
            ...firmNameForms(firm.displayName),
        ]);
        const planNames = rebuyPlans.map(({ plan }) =>
            plan.label.replace(/^\$\d+K · /, ''),
        );
        const parenthesised = text.match(/\(\s*[A-Z][^)]*\)/g) ?? [];
        return [
            ...namesIn(text, [...firmNames, ...planNames]),
            ...parenthesised,
        ];
    }

    it.each([
        'on MFF plans every retry is a re-buy',
        'a re-buy on plans where every retry is a re-buy (MFF)',
        'a re-buy on plans where every retry is a re-buy (Acme)',
        'TPT and FTMO re-buy every retry',
        'E8 plans re-buy, as do Alpha plans',
        'Take Profit plans re-buy every retry',
        'plans such as Rapid re-buy every retry',
    ])('the firm-mention check flags %j', (probe) => {
        expect(firmMentionsIn(probe)).not.toEqual([]);
    });

    it.each(Object.entries(retryTexts))(
        '%s names no firm and no re-buy plan',
        (_key, text) => {
            expect(firmMentionsIn(text)).toEqual([]);
        },
    );

    it('totalCost still says a plan whose every retry is a re-buy bills the re-buy', () => {
        expect(kpiDescription(TOOL_PAGES_TEXT, 'totalCost')).toContain(
            'a re-buy on plans where every retry is a re-buy, otherwise the cheaper of a reset and a re-buy.',
        );
    });

    it('cashFlow still says the re-buy applies when the plan has no reset or every retry on it is a re-buy', () => {
        expect(panelDescription(TOOL_PAGES_TEXT, 'cashFlow')).toContain(
            'or at the re-buy when the plan has no reset or every retry on it is a re-buy, for as long as the timeline has days left;',
        );
    });
});

describe('the optimalRiskSweep panel description (PT-63d)', () => {
    it('calls the starred row the engine optimum, as the table does, and never the best monthly net', () => {
        const text = panelDescription(TOOL_PAGES_TEXT, 'optimalRiskSweep');
        expect(text).toContain('engine optimum');
        expect(text).not.toMatch(/\bbest monthly net\b/);
    });
});
