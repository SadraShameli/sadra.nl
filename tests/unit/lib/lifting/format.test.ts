import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';
import {
    DurationFormat,
    IncompatibleMeasurementUnitsError,
    LengthUnit,
    MeasurementUnitConversion,
    TonnageFormat,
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

describe('measurements in the language of the reader', () => {
    const english = localeFormat(Locale.English);
    const dutch = localeFormat(Locale.Dutch);

    it('writes weights without grouping and with the decimal separator of the reader', () => {
        expect(WeightUnit.format(english, 82.54, 'kg')).toBe('82.5 kg');
        expect(WeightUnit.format(dutch, 82.54, 'kg')).toBe('82,5 kg');
        expect(WeightUnit.format(english, 12_345, 'kg')).toBe('12345 kg');
        expect(WeightUnit.format(dutch, 80, 'kg')).toBe('80 kg');
    });

    it('writes lengths, tonnage and short durations the same way', () => {
        expect(LengthUnit.format(english, 38.25, 'cm')).toBe('38.3 cm');
        expect(LengthUnit.format(dutch, 38.25, 'cm')).toBe('38,3 cm');
        expect(TonnageFormat.format(english, 12_340, 'kg')).toBe('12.3k kg');
        expect(TonnageFormat.format(dutch, 12_340, 'kg')).toBe('12,3k kg');
        expect(DurationFormat.ms(english, 1500)).toBe('1.5s');
        expect(DurationFormat.ms(dutch, 1500)).toBe('1,5s');
    });
});
