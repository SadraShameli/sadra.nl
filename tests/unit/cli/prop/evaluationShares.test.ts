import { describe, expect, it } from 'vitest';

import { evaluationAnswer } from '~/cli/commands/prop/sim/evaluationRun';
import { unseenShareBound } from '~/lib/format';
import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';
import { ALL_FIRMS } from '~/lib/prop-calculator';

const TRIALS = 2000;

function answerFor(evalPassProbability: number) {
    const plan = ALL_FIRMS.flatMap(({ plans }) => plans).find(
        ({ isInstantFunded }) => !isInstantFunded,
    );
    if (plan === undefined) throw new Error('no plan with an evaluation');
    return evaluationAnswer(
        {
            fundedHorizonDays: 0,
            maxEvalDays: 30,
            plan,
            riskPerTrade: 100,
            rrRatio: 2,
            seed: 1,
            tradesPerDay: 1,
            trials: TRIALS,
            winrate: 0.4,
        },
        {
            bustProbability: 1 - evalPassProbability,
            daysToPassP5: 1,
            daysToPassP50: 2,
            daysToPassP95: 3,
            evalPassProbability,
            netValues: Array.from({ length: TRIALS }, () => 0),
            timeoutProbability: 0,
        },
        null,
    );
}

describe('the shares prop sim prints as JSON', () => {
    it('keep their standard error where the site writes only <1% or >99%', () => {
        const { lose, pass } = answerFor(0.005);
        const standardError = Math.sqrt((0.005 * 0.995) / TRIALS);
        expect(pass.bound).toBeNull();
        expect(pass.standardError).toBeCloseTo(standardError, 12);
        expect(lose.standardError).toBeCloseTo(standardError, 12);
    });

    it('give the exact bound that the text rounds up to whole percentages', () => {
        const { outOfDays } = answerFor(0.5);
        expect(outOfDays).toEqual({
            bound: { share: 0.0015, side: 'under' },
            standardError: null,
            value: 0,
        });
        expect(unseenShareBound(200)).toBe(1.5);
        expect(localeFormat(Locale.English).simulatedShare(0, 200)).toBe('<2%');
    });
});
