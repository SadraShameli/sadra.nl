import {
    buildDefaultLabScenarios,
    defaultCalculatorState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { type CalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';

export function namedCalculatorState(): CalculatorState {
    const state = defaultCalculatorState(buildDefaultLabScenarios());
    return {
        ...state,
        portfolio: [
            {
                activationDiscountPercent: 0,
                count: 20,
                evalDiscountPercent: 0,
                firmId: state.firm.id,
                id: 'apex-50k-eod',
                instrument: null,
                linkActivationDiscount: false,
                monthlySubscriptionDiscountPercent: 0,
                planId: state.plan.id,
                resetDiscountPercent: 0,
                stopPoints: null,
            },
        ],
    };
}
