import { type TradingPlanConfig, type WeightCategory } from './types';

export enum AnswerEffect {
    CostsPoints = 'costsPoints',
    None = 'none',
    NoTrade = 'noTrade',
    WarningOnly = 'warningOnly',
}

export const WARNING_ANSWERS = [
    'boredomHunt',
    'bothSided',
    'distracted',
    'dolTaken',
    'hesitation',
    'outsideWindow',
    'overExtended',
    'quotaUsed',
    'revengeOrFomo',
    'stopExposed',
] as const;

export type WarningAnswer = (typeof WARNING_ANSWERS)[number];

interface AnswerRule {
    readonly knockout?: keyof TradingPlanConfig['knockouts'];
    readonly part?: WeightCategory;
}

const RULES: Readonly<Record<WarningAnswer, AnswerRule>> = {
    boredomHunt: { knockout: 'boredomHunt', part: 'mental' },
    bothSided: { knockout: 'bothSidedLiquidity' },
    distracted: { knockout: 'distracted', part: 'mental' },
    dolTaken: { knockout: 'dolAlreadyTaken' },
    hesitation: { part: 'mental' },
    outsideWindow: { knockout: 'outsideMacroWindow', part: 'context' },
    overExtended: {},
    quotaUsed: { part: 'context' },
    revengeOrFomo: { knockout: 'revengeOrFomo', part: 'mental' },
    stopExposed: { knockout: 'slNotProtected', part: 'sl' },
};

export function answerEffect(
    { knockouts, weights }: Pick<TradingPlanConfig, 'knockouts' | 'weights'>,
    answer: WarningAnswer,
): AnswerEffect {
    const { knockout, part } = RULES[answer];
    const isRuledOut = knockout === undefined ? false : knockouts[knockout];
    if (isRuledOut) return AnswerEffect.NoTrade;
    if (part !== undefined)
        return weights[part] > 0
            ? AnswerEffect.CostsPoints
            : AnswerEffect.WarningOnly;
    return knockout === undefined
        ? AnswerEffect.WarningOnly
        : AnswerEffect.None;
}
