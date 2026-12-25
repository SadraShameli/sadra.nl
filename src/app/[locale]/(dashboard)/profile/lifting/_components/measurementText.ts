import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type TextContext, type Translator } from '~/lib/i18n/Translator';
import {
    type MeasurementKind,
    type MeasurementUnit,
    type UnitLength,
    type UnitWeight,
} from '~/lib/lifting/types';
import { type RouterOutputs } from '~/trpc/react';

export type MeasurementRow =
    RouterOutputs['lifting']['measurement']['list'][number];

const MEASUREMENT_FRACTION_DIGITS = 3;

export function measurementKindName(
    t: Translator<'lifting'>,
    kind: MeasurementKind,
): string {
    return t(`labels.measurementKinds.${kind}`);
}

export function measurementLabel(
    { format, t }: TextContext<'lifting'>,
    measurement: MeasurementRow,
): string {
    return `${measurementKindName(t, measurement.kind)} ${measurementValue(format, measurement)}`;
}

export function measurementUnitFor(
    kind: MeasurementKind,
    {
        unitLength,
        unitWeight,
    }: { readonly unitLength: UnitLength; readonly unitWeight: UnitWeight },
): MeasurementUnit {
    if (kind === 'bodyfat') return '%';
    return kind === 'weight' ? unitWeight : unitLength;
}

export function measurementValue(
    format: LocaleFormat,
    { unit, valueNumeric }: Pick<MeasurementRow, 'unit' | 'valueNumeric'>,
): string {
    return format.withUnit(
        format.number(valueNumeric, MEASUREMENT_FRACTION_DIGITS),
        unit,
    );
}
