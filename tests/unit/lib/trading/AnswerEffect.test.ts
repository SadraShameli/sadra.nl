import { describe, expect, it } from 'vitest';

import type { Answers, TradingPlanConfig } from '~/lib/trading/types';

import {
    AnswerEffect,
    answerEffect,
    WARNING_ANSWERS,
    type WarningAnswer,
} from '~/lib/trading/AnswerEffect';
import { DEFAULT_PLAN } from '~/lib/trading/defaults';
import { scoreAssessment } from '~/lib/trading/scoring';

import { ANSWERS } from '../../app/trade-checklist/assessmentFixture';

const RULES_OFF: TradingPlanConfig = {
    ...DEFAULT_PLAN,
    knockouts: {
        boredomHunt: false,
        bothSidedLiquidity: false,
        distracted: false,
        dolAlreadyTaken: false,
        outsideMacroWindow: false,
        revengeOrFomo: false,
        slNotProtected: false,
    },
};

const WEIGHTLESS: TradingPlanConfig = {
    ...RULES_OFF,
    weights: { ...RULES_OFF.weights, context: 0, mental: 0, sl: 0 },
};

const GIVEN: Readonly<Record<WarningAnswer, Answers>> = {
    boredomHunt: mental('boredomHunt'),
    bothSided: { ...ANSWERS, dol: { ...ANSWERS.dol, bothSided: true } },
    distracted: mental('distracted'),
    dolTaken: {
        ...ANSWERS,
        finals: { ...ANSWERS.finals, dolAlreadyTaken: true },
    },
    hesitation: mental('hesitation'),
    outsideWindow: {
        ...ANSWERS,
        context: { ...ANSWERS.context, windowId: null },
    },
    overExtended: {
        ...ANSWERS,
        finals: { ...ANSWERS.finals, overExtended: true },
    },
    quotaUsed: {
        ...ANSWERS,
        context: { ...ANSWERS.context, windowQuotaUsed: true },
    },
    revengeOrFomo: mental('revengeOrFomo'),
    stopExposed: { ...ANSWERS, sl: { bb: false, ob: false, swing: false } },
};

function mental(flag: keyof Answers['mental']): Answers {
    return { ...ANSWERS, mental: { ...ANSWERS.mental, [flag]: true } };
}

function scoredEffect(
    plan: TradingPlanConfig,
    answer: WarningAnswer,
): AnswerEffect {
    const clean = scoreAssessment(plan, ANSWERS);
    const flagged = scoreAssessment(plan, GIVEN[answer]);
    if (flagged.redFlags.length > 0) return AnswerEffect.NoTrade;
    if (flagged.score < clean.score) return AnswerEffect.CostsPoints;
    return flagged.weaknesses.length > clean.weaknesses.length
        ? AnswerEffect.WarningOnly
        : AnswerEffect.None;
}

describe('what a warning answer is said to do', () => {
    it.each([
        ['the standard plan', DEFAULT_PLAN],
        ['a plan without rules against trading', RULES_OFF],
        ['a plan where the parts have no weight', WEIGHTLESS],
    ])('is what the score does with it, in %s', (_name, plan) => {
        for (const answer of WARNING_ANSWERS)
            expect([answer, answerEffect(plan, answer)]).toEqual([
                answer,
                scoredEffect(plan, answer),
            ]);
    });

    it('never calls hesitation a reason not to trade', () => {
        expect(answerEffect(DEFAULT_PLAN, 'hesitation')).toBe(
            AnswerEffect.CostsPoints,
        );
    });
});
