import { EMPTY_HEAT_CLASS, HeatScale } from '~/components/ui/heat-scale';

const HEAT_LEVELS = [1, 2, 3, 4] as const;

const HEAT_LEVEL_SCALE = HeatScale.spanning(HEAT_LEVELS);

export const HEAT_LEVEL_CLASS: readonly string[] = [
    EMPTY_HEAT_CLASS,
    ...HEAT_LEVELS.map((level) => HEAT_LEVEL_SCALE.tileClassName(level)),
];
