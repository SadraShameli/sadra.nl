import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import {
    type MeasurementUnit,
    UNIT_LENGTH_VALUES,
    UNIT_WEIGHT_VALUES,
    type UnitDistance,
    type UnitLength,
    type UnitWeight,
} from '~/lib/lifting/types';

export const KG_PER_LB = 0.45359237;
export const CM_PER_IN = 2.54;
export const M_PER_MI = 1609.344;

const WHOLE_WEIGHT_FROM = 1000;
const TYPED_WEIGHT_DIGITS = 2;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
const CLOCK_PATTERN = /^(?:(\d+):)?(\d+):([0-5]\d)$/u;
const MINUTES_PATTERN = /^\d+$/u;

const UNIT_LENGTHS: ReadonlySet<MeasurementUnit> = new Set(UNIT_LENGTH_VALUES);
const UNIT_WEIGHTS: ReadonlySet<MeasurementUnit> = new Set(UNIT_WEIGHT_VALUES);

export class IncompatibleMeasurementUnitsError extends Error {
    constructor(from: MeasurementUnit, to: MeasurementUnit) {
        super(`A measurement in ${from} cannot be shown in ${to}`);
        this.name = 'IncompatibleMeasurementUnitsError';
    }
}

export const ClockDuration = {
    read(text: string): null | number {
        const typed = text.trim();
        if (MINUTES_PATTERN.test(typed))
            return Number(typed) * SECONDS_PER_MINUTE;
        const match = CLOCK_PATTERN.exec(typed);
        if (match === null) return null;
        const [, hours = '0', minutes = '0', seconds = '0'] = match;
        return (
            Number(hours) * SECONDS_PER_HOUR +
            Number(minutes) * SECONDS_PER_MINUTE +
            Number(seconds)
        );
    },

    write(totalSeconds: number): string {
        const hours = Math.floor(totalSeconds / SECONDS_PER_HOUR);
        const minutes = Math.floor(
            (totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE,
        );
        const seconds = String(totalSeconds % SECONDS_PER_MINUTE).padStart(
            2,
            '0',
        );
        return hours === 0
            ? `${minutes}:${seconds}`
            : `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`;
    },
};

export const DistanceUnit = {
    fromDisplay(value: number, unit: UnitDistance): number {
        return unit === 'm' ? value : value * M_PER_MI;
    },

    toDisplay(valueMeters: number, unit: UnitDistance): number {
        return unit === 'm' ? valueMeters : valueMeters / M_PER_MI;
    },
};

export const DurationFormat = {
    elapsedSince(format: LocaleFormat, startMs: number, nowMs: number): string {
        return DurationFormat.seconds(format, (nowMs - startMs) / 1000);
    },

    ms(format: LocaleFormat, milliseconds: number): string {
        if (!Number.isFinite(milliseconds)) return '0 ms';
        const safe = Math.max(0, milliseconds);
        if (safe < 1000) return `${Math.round(safe)} ms`;
        const seconds = safe / 1000;
        return seconds < 60
            ? `${format.number(seconds, 1)} s`
            : DurationFormat.seconds(format, seconds);
    },

    seconds({ hourUnit }: LocaleFormat, totalSeconds: number): string {
        if (!Number.isFinite(totalSeconds)) return '0 s';
        const safe = Math.max(0, Math.round(totalSeconds));
        if (safe >= 3600) {
            const h = Math.floor(safe / 3600);
            const m = Math.floor((safe % 3600) / 60);
            return m === 0 ? `${h} ${hourUnit}` : `${h} ${hourUnit} ${m} min`;
        }
        if (safe >= 60) {
            const m = Math.floor(safe / 60);
            const s = safe % 60;
            return s === 0 ? `${m} min` : `${m} min ${s} s`;
        }
        return `${safe} s`;
    },
};

export const LengthUnit = {
    format(format: LocaleFormat, valueCm: number, unit: UnitLength): string {
        const display = LengthUnit.toDisplay(valueCm, unit);
        return `${format.number(display, 1)} ${unit}`;
    },

    fromDisplay(value: number, unit: UnitLength): number {
        return unit === 'cm' ? value : value * CM_PER_IN;
    },

    toDisplay(valueCm: number, unit: UnitLength): number {
        return unit === 'cm' ? valueCm : valueCm / CM_PER_IN;
    },
};

export const MeasurementUnitConversion = {
    canDisplay(from: MeasurementUnit, to: MeasurementUnit): boolean {
        return (
            from === to ||
            (isUnitWeight(from) && isUnitWeight(to)) ||
            (isUnitLength(from) && isUnitLength(to))
        );
    },

    toDisplay(
        value: number,
        from: MeasurementUnit,
        to: MeasurementUnit,
    ): number {
        if (from === to) return value;
        if (isUnitWeight(from) && isUnitWeight(to)) {
            return WeightUnit.toDisplay(
                WeightUnit.fromDisplay(value, from),
                to,
            );
        }
        if (isUnitLength(from) && isUnitLength(to)) {
            return LengthUnit.toDisplay(
                LengthUnit.fromDisplay(value, from),
                to,
            );
        }
        throw new IncompatibleMeasurementUnitsError(from, to);
    },
};

export const WeightUnit = {
    asTyped(valueKg: number, unit: UnitWeight): number {
        const display = WeightUnit.toDisplay(valueKg, unit);
        return WeightUnit.fromDisplay(
            Number(display.toFixed(TYPED_WEIGHT_DIGITS)),
            unit,
        );
    },

    format(format: LocaleFormat, valueKg: number, unit: UnitWeight): string {
        const display = WeightUnit.toDisplay(valueKg, unit);
        return `${format.number(display, Math.abs(display) < WHOLE_WEIGHT_FROM ? 1 : 0)} ${unit}`;
    },

    fromDisplay(value: number, unit: UnitWeight): number {
        return unit === 'kg' ? value : value * KG_PER_LB;
    },

    toDisplay(valueKg: number, unit: UnitWeight): number {
        return unit === 'kg' ? valueKg : valueKg / KG_PER_LB;
    },
};

function isUnitLength(unit: MeasurementUnit): unit is UnitLength {
    return UNIT_LENGTHS.has(unit);
}

function isUnitWeight(unit: MeasurementUnit): unit is UnitWeight {
    return UNIT_WEIGHTS.has(unit);
}
