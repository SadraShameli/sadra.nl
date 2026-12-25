import { type TextContext } from '~/lib/i18n/Translator';
import { ClockDuration, DistanceUnit, WeightUnit } from '~/lib/lifting/format';
import {
    type SetType,
    type UnitDistance,
    type UnitWeight,
} from '~/lib/lifting/types';

export interface SetUnits {
    readonly unitDistance: UnitDistance;
    readonly unitWeight: UnitWeight;
}

interface SetResult {
    readonly distanceM: null | number;
    readonly durationS: null | number;
    readonly reps: null | number;
    readonly weightKg: null | number;
}

export function setResultText(
    { format, t }: TextContext<'lifting'>,
    { distanceM, durationS, reps, weightKg }: SetResult,
    { unitDistance, unitWeight }: SetUnits,
): null | string {
    const weight = weightKg
        ? WeightUnit.format(format, weightKg, unitWeight)
        : null;
    const lift =
        weight === null
            ? reps
                ? t('shared.repCount', { count: reps })
                : null
            : reps
              ? `${weight} × ${format.count(reps)}`
              : weight;
    const distance = distanceM
        ? `${format.number(DistanceUnit.toDisplay(distanceM, unitDistance))} ${unitDistance}`
        : null;
    const parts = [
        lift,
        distance,
        durationS ? ClockDuration.write(durationS) : null,
    ].filter((part) => part !== null);
    return parts.length === 0 ? null : parts.join(', ');
}

export function setTypeText(
    { t }: Pick<TextContext<'lifting'>, 't'>,
    type: SetType,
): null | string {
    return type === 'working' ? null : t(`labels.setTypes.${type}`);
}
