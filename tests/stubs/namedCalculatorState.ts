import {
    buildDefaultLabScenarios,
    defaultCalculatorState,
} from '~/app/[locale]/(app)/prop-calculator/_components/calculatorReducer';
import { type CalculatorState } from '~/app/[locale]/(app)/prop-calculator/_components/types';

import { TOOLS_TEXT } from './toolsText';

export function namedCalculatorState(): CalculatorState {
    return defaultCalculatorState(buildDefaultLabScenarios(TOOLS_TEXT));
}
