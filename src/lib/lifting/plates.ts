import { WeightUnit } from '~/lib/lifting/format';
import { type UnitWeight } from '~/lib/lifting/types';

const USUAL_POUND_PLATES = [45, 35, 25, 10, 5, 2.5] as const;
const USUAL_POUND_BAR = 45;

export const USUAL_BAR_KG: Readonly<Record<UnitWeight, number>> = {
    kg: 20,
    lb: WeightUnit.fromDisplay(USUAL_POUND_BAR, 'lb'),
};

export const USUAL_PLATES_KG: Readonly<Record<UnitWeight, readonly number[]>> =
    {
        kg: [20, 15, 10, 5, 2.5, 1.25],
        lb: USUAL_POUND_PLATES.map((plate) =>
            WeightUnit.fromDisplay(plate, 'lb'),
        ),
    };
