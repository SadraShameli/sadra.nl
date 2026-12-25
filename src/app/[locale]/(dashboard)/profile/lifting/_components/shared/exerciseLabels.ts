import { type Translator } from '~/lib/i18n/Translator';
import { EQUIPMENT_VALUES, MUSCLE_VALUES } from '~/lib/lifting/types';

export function equipmentName(t: Translator<'lifting'>, value: string): string {
    const known = EQUIPMENT_VALUES.find((equipment) => equipment === value);
    return known === undefined ? value : t(`labels.equipment.${known}`);
}

export function muscleName(t: Translator<'lifting'>, value: string): string {
    const known = MUSCLE_VALUES.find((muscle) => muscle === value);
    return known === undefined ? value : t(`labels.muscles.${known}`);
}
