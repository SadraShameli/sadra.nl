'use client';

import { useMemo } from 'react';

import { useText } from '~/lib/i18n/useText';
import { TradingPhase } from '~/lib/prop-calculator';

import { type ReadyAdviceInput } from './adviceInput';
import {
    type AdviceValueView,
    adviceValueViewOf,
    adviceWithValues,
} from './adviceValueModel';
import { adviceViewModel } from './adviceViewModel';
import {
    AccountAdvicePhase,
    type AccountAdviceState,
    AdviceValuesPhase,
} from './useAccountAdvice';

export interface AdviceViews {
    readonly valueView: AdviceValueView;
    readonly view: ReturnType<typeof adviceViewModel>;
}

export function useAdviceViews({
    adviceState,
    input,
}: {
    readonly adviceState: AccountAdviceState;
    readonly input: null | ReadyAdviceInput;
}): AdviceViews | null {
    const text = useText('propAccountDetail');
    const toolPagesText = useText('propToolPages');
    const toolsText = useText('propTools');
    const engineText = useText('propEngine');
    const advice =
        adviceState.phase === AccountAdvicePhase.Ready
            ? adviceState.advice
            : null;
    const outcome =
        adviceState.phase === AccountAdvicePhase.Ready &&
        adviceState.values.phase === AdviceValuesPhase.Ready
            ? adviceState.values.result
            : null;
    return useMemo(() => {
        if (advice === null || input === null) return null;
        const { limits, phase, plan, riskUnit } = input;
        const valueView = adviceValueViewOf(text, toolsText, engineText, {
            context: {
                phase: phase ?? TradingPhase.Funded,
                plan,
                unit: riskUnit,
            },
            documentedRisk: advice.dailyPlanCard?.rungs[0]?.risk ?? null,
            outcome,
        });
        return {
            valueView,
            view: adviceViewModel(
                {
                    detail: text,
                    engine: engineText,
                    toolPages: toolPagesText,
                    tools: toolsText,
                },
                adviceWithValues(advice, valueView),
                limits,
            ),
        };
    }, [advice, engineText, input, outcome, text, toolPagesText, toolsText]);
}
