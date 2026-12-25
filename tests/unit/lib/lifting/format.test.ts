import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';
import {
    ClockDuration,
    DurationFormat,
    IncompatibleMeasurementUnitsError,
    LengthUnit,
    MeasurementUnitConversion,
    WeightUnit,
} from '~/lib/lifting/format';

describe('MeasurementUnitConversion', () => {
    it('converts a weight logged in pounds into kilograms', () => {
        expect(
            MeasurementUnitConversion.toDisplay(176.37, 'lb', 'kg'),
        ).toBeCloseTo(80, 2);
    });

    it('converts a length logged in inches into centimetres', () => {
        expect(MeasurementUnitConversion.toDisplay(10, 'in', 'cm')).toBeCloseTo(
            25.4,
            6,
        );
    });

    it('keeps a value already in the display unit', () => {
        expect(MeasurementUnitConversion.toDisplay(18, '%', '%')).toBe(18);
    });

    it('refuses to show a weight as a length', () => {
        expect(MeasurementUnitConversion.canDisplay('kg', 'cm')).toBe(false);
        expect(() =>
            MeasurementUnitConversion.toDisplay(80, 'kg', 'cm'),
        ).toThrow(IncompatibleMeasurementUnitsError);
    });
});

describe('ClockDuration', () => {
    it.each([
        ['12:30', 750],
        ['1:05:30', 3930],
        ['12', 720],
        ['0:45', 45],
    ])('reads %s', (text, seconds) => {
        expect(ClockDuration.read(text)).toBe(seconds);
    });

    it.each(['12:75', 'twelve', '', '-3'])('refuses %j', (text) => {
        expect(ClockDuration.read(text)).toBeNull();
    });

    it('writes minutes and seconds, and hours only when needed', () => {
        expect(ClockDuration.write(720)).toBe('12:00');
        expect(ClockDuration.write(45)).toBe('0:45');
        expect(ClockDuration.write(3930)).toBe('1:05:30');
    });
});

describe('measurements in the language of the reader', () => {
    const english = localeFormat(Locale.English);
    const dutch = localeFormat(Locale.Dutch);

    it('writes weights with a thousands sign and the decimal separator of the reader', () => {
        expect(WeightUnit.format(english, 82.54, 'kg')).toBe('82.5 kg');
        expect(WeightUnit.format(dutch, 82.54, 'kg')).toBe('82,5 kg');
        expect(WeightUnit.format(english, 12_345, 'kg')).toBe('12,345 kg');
        expect(WeightUnit.format(dutch, 80, 'kg')).toBe('80 kg');
    });

    it('keeps the half kilos of a heavy bar', () => {
        expect(WeightUnit.format(english, 147.5, 'kg')).toBe('147.5 kg');
        expect(WeightUnit.format(dutch, 162.5, 'kg')).toBe('162,5 kg');
        expect(WeightUnit.format(english, 13_862.5, 'kg')).toBe('13,863 kg');
    });

    it('writes lengths and short durations the same way', () => {
        expect(LengthUnit.format(english, 38.25, 'cm')).toBe('38.3 cm');
        expect(LengthUnit.format(dutch, 38.25, 'cm')).toBe('38,3 cm');
        expect(DurationFormat.ms(english, 1500)).toBe('1.5 s');
        expect(DurationFormat.ms(dutch, 1500)).toBe('1,5 s');
    });
});
