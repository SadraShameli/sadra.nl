import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
    attemptEconomicsCardModel,
    AttemptEconomicsRowId,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/economics/attemptEconomicsModel';
import { estimatePercent } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/uncertainText';
import { projectSummaryRows } from '~/cli/commands/prop/bankroll/project';
import { riskRows } from '~/cli/commands/prop/bankroll/risk';
import { compareRowCells } from '~/cli/commands/prop/compare/command';
import { simSummaryRows } from '~/cli/commands/prop/sim/command';
import {
    formatSimulatedShare,
    formatSimulatedShareWithError,
} from '~/lib/format';
import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';
import {
    dollars,
    findFirm,
    FirmId,
    fraction,
    type SimInputs,
    type SimOutputs,
    simulate,
} from '~/lib/prop-calculator';
import { independentBatches } from '~/lib/prop-calculator/economics';
import { simulateBankrollTimeline } from '~/lib/prop-calculator/portfolioTimeline';

import { ENGINE_TEXT } from '../stubs/engineText';
import { TOOL_PAGES_TEXT } from '../stubs/toolPagesText';

const SOURCE_ROOTS = [
    'src/app/[locale]/(dashboard)/profile/prop-calculator',
    'src/cli/commands/prop',
    'src/lib/prop-accounts',
    'src/lib/prop-calculator',
] as const;
const PLAIN_PERCENT_OF_SIMULATED_SHARE =
    /(?:formatPercent|format\.percent|\bpercent)\(\s*(?:[\w.?]+\.)?(?:accountLostBeforeFirstPayoutProbability|anyPayoutGivenFundedProbability|attemptPassProbability|attemptPaysProbability|bustProbability|evalPassProbability|firstPayoutCausedBreachProbability|fundedBustProbability|fundedSurvivalProbability|inactivityClosureProbability|liveBustProbability|liveInactivityClosureProbability|liveTransferProbability|lossProbability|lossRisk|noPayoutProbability|pathRuin|pEverCashflowPositive|pFinalNetNegative|probabilityZeroPayouts|risk10LossesPercent|risk5LossesPercent|timeoutProbability)(?:\.value)?\b(?!\.standardError)/;
const PLAIN_CERTAINTY = /(?<![\d.,])(?:0|100)(?:\.0+)?%/;
const TRIALS = 200;

function never(): SimInputs {
    const plan = findFirm(FirmId.TopStep)?.plans.find(
        (candidate) => candidate.isPurchasable && !candidate.isInstantFunded,
    );
    if (plan === undefined) throw new Error('no TopStep evaluation');
    return {
        fundedHorizonDays: 21,
        maxEvalDays: 60,
        plan,
        riskPerTrade: 500,
        rrRatio: 1,
        seed: 1,
        tradesPerDay: 2,
        trials: TRIALS,
        winrate: 0.02,
    };
}

function sourceFiles(): string[] {
    return SOURCE_ROOTS.flatMap((root) =>
        readdirSync(root, { recursive: true, withFileTypes: true })
            .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
            .map((entry) => path.join(entry.parentPath, entry.name)),
    );
}

function valueOf(
    rows: readonly (readonly [string, string])[],
    label: string,
): string | undefined {
    return rows.find(([name]) => name === label)?.[1];
}

describe('a simulated chance never reads as certain', () => {
    const inputs = never();
    const out: SimOutputs = simulate(inputs);

    it('starts from a run in which no trial passed', () => {
        expect(out.evalPassProbability).toBe(0);
        expect(out.bustProbability).toBe(1);
    });

    it('shows the bound in the sim and compare tables', () => {
        const summary = simSummaryRows(out);
        expect(valueOf(summary, 'eval pass')).toBe('<2%');
        expect(valueOf(summary, 'bust in eval')).toBe('>98%');
        expect(compareRowCells(out)[0]).toBe('<2%');
    });

    it('shows the bound in the bankroll risk table and keeps an entered rate as it is', () => {
        const risk = {
            budget: dollars(1000),
            lossThreshold: null,
            passRateOverride: null,
            payoutRateOverride: null,
        };
        const rows = riskRows(out, risk, 1);
        expect(valueOf(rows, 'P(attempt pays)')).toBe('<2%');
        expect(valueOf(rows, 'P(batch net < 0)')).toBe('>99%');
        const entered = riskRows(
            out,
            { ...risk, payoutRateOverride: fraction(0) },
            1,
        );
        expect(valueOf(entered, 'P(attempt pays)')).toMatch(/^0% /);
    });

    it('shows the bound in the bankroll projection', () => {
        const projection = simulateBankrollTimeline({
            ...inputs,
            bankroll: {
                maxConcurrentAccounts: 1,
                monthlyBudget: null,
                payoutLagDays: 0,
                reinvestFraction: fraction(1),
                roundBudget: null,
                startingBankroll: dollars(1000),
            },
            dayBudget: 63,
        });
        expect(projection.trials).toBe(TRIALS);
        expect(
            valueOf(projectSummaryRows(projection), 'P(final net < 0)'),
        ).toBe('>98%');
    });

    it('shows the bound in the economics card, in its rows and its formula', () => {
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            out,
            21,
        );
        const pass = model.decomposition?.find(
            ({ id }) => id === AttemptEconomicsRowId.PerAttemptPass,
        );
        expect(pass?.valueText).toBe('<2%');
        expect(model.formula).toContain('<2%');
        expect(model.formula).not.toMatch(PLAIN_CERTAINTY);
    });

    it('gives no chance at all for funded accounts when no trial was funded', () => {
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            out,
            21,
        );
        const paid = model.decomposition?.find(
            ({ id }) => id === AttemptEconomicsRowId.PayoutGivenFunded,
        );
        expect(paid).toBeDefined();
        expect(paid?.valueText).toBeNull();
        expect(formatSimulatedShare(0, 0)).toBe('n/a');
        expect(formatSimulatedShareWithError(0, null, 0)).toBe('n/a');
    });

    it('leaves the error out beside a bound', () => {
        expect(
            estimatePercent(
                localeFormat(Locale.English),
                { standardError: 0, value: 0 },
                500,
            ),
        ).toBe('<1%');
    });

    it('counts a batch of several attempts as one trial', () => {
        expect(independentBatches(2000, 10)).toBe(200);
        expect(independentBatches(5, 10)).toBe(1);
        expect(independentBatches(5, 0)).toBe(5);
    });

    it('has no page, command or text left that prints one as a plain percentage', () => {
        const plain = sourceFiles().filter((file) =>
            PLAIN_PERCENT_OF_SIMULATED_SHARE.test(readFileSync(file, 'utf8')),
        );
        expect(plain).toEqual([]);
    });
});
