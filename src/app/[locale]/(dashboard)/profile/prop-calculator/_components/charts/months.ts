import {
    numberAxisOf,
    type ValueScale,
} from '~/components/ui/chart/value-scale';
import { TRADING_DAYS_PER_MONTH } from '~/lib/prop-calculator';

const MAX_MONTH_STEPS = 6;

export function monthAxisOf(months: readonly number[]): ValueScale {
    return numberAxisOf(months, { isWhole: true, maxSteps: MAX_MONTH_STEPS });
}

export function monthOfDay(day: number): number {
    return day / TRADING_DAYS_PER_MONTH;
}
