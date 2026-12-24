import {
    buildDefaultLabScenarios,
    defaultCalculatorState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { type CalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';

export function namedCalculatorState(): CalculatorState {
    return defaultCalculatorState(buildDefaultLabScenarios());
}
