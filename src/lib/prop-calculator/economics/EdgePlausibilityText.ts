import { TRADING_DAYS_PER_MONTH } from '~/lib/prop-calculator/core';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { compoundedMultiple } from './EdgeMath';
import {
    EDGE_COMPARISON_TOLERANCE,
    edgePlausibility,
    type EdgePlausibilityInputs,
    PlausibilityLevel,
    type PlausibilityThresholds,
} from './EdgePlausibility';

export type EdgePlausibilityNoteInputs = Pick<
    EdgePlausibilityInputs,
    'rrRatio' | 'winrate'
> & {
    compoundStartDollars?: number;
    tradesPerDay?: number;
};

interface SecondExpectancySource {
    readonly confirmedRrRatio: number;
    readonly confirmedWinrate: number;
    readonly skillExpectancyR: number;
}

const MAX_SHOWN_COMPOUNDED_MULTIPLE = 1000;

const TRADING_SKILL_EXPECTANCY: SecondExpectancySource = {
    confirmedRrRatio: 2,
    confirmedWinrate: 0.4,
    skillExpectancyR: 0.26,
};

export function edgePlausibilityNoteText(
    text: EngineText,
    inputs: EdgePlausibilityNoteInputs,
    thresholds: PlausibilityThresholds,
): null | string {
    const result = edgePlausibility({ ...inputs, thresholds });
    if (
        result.value === null ||
        result.value.level === PlausibilityLevel.Typical
    ) {
        return null;
    }
    const { format, t } = text;
    const { expectancyR, kellyGrowthPerTrade, level } = result.value;
    const sign = expectancyR >= 0 ? '+' : '-';
    const plausibility = t('economics.edgePlausibility.expectancy', {
        expectancy: `${sign}${format.fixed(Math.abs(expectancyR), 2)}`,
        level: t(`economics.edgePlausibility.level.${level}`),
        rr: format.fixed(inputs.rrRatio, 2),
        strong: format.fixed(thresholds.strongMaxExpectancyR, 2),
        typical: format.fixed(thresholds.typicalMaxExpectancyR, 2),
        winrate: format.fixed(inputs.winrate * 100, 0),
    });
    const secondSource = secondSourceText(text, inputs);
    const note =
        secondSource === null
            ? plausibility
            : `${plausibility} ${secondSource}`;
    return kellyGrowthPerTrade.value === null
        ? note
        : `${note} ${kellyGrowthText(text, kellyGrowthPerTrade.value, inputs)}`;
}

function kellyGrowthText(
    text: EngineText,
    growthPerTrade: number,
    inputs: EdgePlausibilityNoteInputs,
): string {
    const { format, t } = text;
    const growth = format.percent(Math.expm1(growthPerTrade), 2);
    const pace = paceText(text, growthPerTrade, inputs);
    return pace === null
        ? t('economics.edgePlausibility.kelly', { growth })
        : t('economics.edgePlausibility.kellyWithPace', { growth, pace });
}

function paceText(
    { format, t }: EngineText,
    growthPerTrade: number,
    { compoundStartDollars, tradesPerDay }: EdgePlausibilityNoteInputs,
): null | string {
    if (
        tradesPerDay === undefined ||
        !Number.isFinite(tradesPerDay) ||
        tradesPerDay <= 0
    ) {
        return null;
    }
    const multiple = compoundedMultiple(
        growthPerTrade,
        Math.round(tradesPerDay * TRADING_DAYS_PER_MONTH),
    ).value;
    const pace = {
        days: format.exact(TRADING_DAYS_PER_MONTH),
        trades: format.exact(tradesPerDay),
    };
    if (multiple === null || !Number.isFinite(multiple)) {
        return t('economics.edgePlausibility.compoundedTooLarge', pace);
    }
    if (multiple > MAX_SHOWN_COMPOUNDED_MULTIPLE) {
        return t('economics.edgePlausibility.compoundedMoreThan', {
            ...pace,
            multiple: format.number(MAX_SHOWN_COMPOUNDED_MULTIPLE),
        });
    }
    const compounded = t('economics.edgePlausibility.compounded', {
        ...pace,
        multiple: format.number(multiple),
    });
    return compoundStartDollars === undefined ||
        !Number.isFinite(compoundStartDollars) ||
        compoundStartDollars <= 0
        ? compounded
        : t('economics.edgePlausibility.becomes', {
              compounded,
              end: format.currency(compoundStartDollars * multiple),
              start: format.currency(compoundStartDollars),
          });
}

function secondSourceText(
    { format, t }: EngineText,
    { rrRatio, winrate }: EdgePlausibilityNoteInputs,
): null | string {
    const { confirmedRrRatio, confirmedWinrate, skillExpectancyR } =
        TRADING_SKILL_EXPECTANCY;
    const isConfirmedEdge =
        Math.abs(winrate - confirmedWinrate) <= EDGE_COMPARISON_TOLERANCE &&
        Math.abs(rrRatio - confirmedRrRatio) <= EDGE_COMPARISON_TOLERANCE;
    return isConfirmedEdge
        ? t('economics.edgePlausibility.secondSource', {
              expectancy: format.r(skillExpectancyR),
          })
        : null;
}
