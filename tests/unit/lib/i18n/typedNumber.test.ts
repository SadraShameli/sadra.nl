import { describe, expect, it } from 'vitest';

import { parseCopySplitInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/copySplitModel';
import {
    checkNumber,
    checkNumberList,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/numberRule';
import { parsePositionSizeStop } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/positionSize/positionSizeUrlState';
import { compoundStartDollarsOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/TradingInputs';
import { enteredMonthlyBudgetCentsOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import {
    FieldKind,
    parseText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rulebook/rulebookFormValues';
import { Locale, LOCALES } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';
import {
    groupTypedNumber,
    readTypedNumber,
    TypedNumberShape,
    writeTypedNumber,
} from '~/lib/i18n/typedNumber';
import {
    EntryTextKind,
    parseCountText,
    parseMoneyText,
} from '~/lib/prop-accounts';

const ANY_AMOUNT = { max: 10_000_000, min: 0.01 };

const REFUSED = [
    '1.2.3',
    '1,2,3',
    '1,234,567',
    '2,500.50',
    '2.500.50',
    '1.250.00',
    '2.500,50,1',
    '1.250.000.5',
    '12.5,3',
    '-$-5',
    '--5',
    '5 000',
    '50%',
    'veel',
    '?5',
    '-',
    ',',
    '.',
    '$',
    '0x10',
];

const ROUND_TRIP_NUMBERS = [
    0,
    0.05,
    0.1,
    0.125,
    1,
    1.125,
    7.5,
    12.345,
    312.5,
    999.999,
    1000,
    1125,
    2500,
    2500.5,
    1_234_567.891,
    21_474_836.47,
    1e-7,
    1.125e-7,
    1e21,
    ...Array.from({ length: 4000 }, (_, step) => step / 8),
    ...Array.from({ length: 4000 }, (_, step) => (step * 7919) / 1000),
].flatMap((value) => [value, -value]);

describe('readTypedNumber', () => {
    it.each([
        ['2.500', '2500'],
        ['1.250.000', '1250000'],
        ['2.500,50', '2500.50'],
        ['1.250,000', '1250.000'],
        ['2500,50', '2500.50'],
        ['7,5', '7.5'],
        ['1,125', '1.125'],
        ['7.5', '7.5'],
        ['0.125', '0.125'],
        ['2500.50', '2500.50'],
        ['2500.500', '2500.500'],
        ['2500', '2500'],
        ['7,', '7.'],
        [',5', '.5'],
        ['-2.500,50', '-2500.50'],
        ['$ 2.500', '$2500'],
        ['$\u{A0}-2.500,50', '-$2500.50'],
        ['-$2.500', '-$2500'],
        [' 2.500 ', '2500'],
        ['', ''],
        ['  ', '  '],
    ])('reads the Dutch %j as %j', (text, canonical) => {
        expect(readTypedNumber(Locale.Dutch, text)).toBe(canonical);
    });

    it.each([
        ['5.000, 10.000, 20.000', '5000, 10000, 20000'],
        ['5000; 10000', '5000, 10000'],
        ['312,50', '312.50'],
        ['312,50; 400', '312.50, 400'],
        ['300,300', '300.300'],
        ['0,2; 0,3; 0,4; 0,1', '0.2, 0.3, 0.4, 0.1'],
        ['1, 2, 5, 10', '1, 2, 5, 10'],
        ['200, ', '200, '],
        ['200;', '200, '],
        ['', ''],
    ])('reads the Dutch list %j as %j', (text, canonical) => {
        expect(readTypedNumber(Locale.Dutch, text, TypedNumberShape.List)).toBe(
            canonical,
        );
    });

    it('leaves every English text exactly as it was typed', () => {
        for (const text of [...REFUSED, '2,500.50', '1, 2,3', ' 7.5 ', '']) {
            for (const shape of Object.values(TypedNumberShape)) {
                expect(readTypedNumber(Locale.English, text, shape)).toBe(text);
                expect(writeTypedNumber(Locale.English, text, shape)).toBe(
                    text,
                );
            }
        }
    });

    it('reads back the amounts the site prints in Dutch', () => {
        const { currency } = localeFormat(Locale.Dutch);
        for (const amount of [0, 7.5, 2500, -2500.5, 1_250_000.25]) {
            const printed = currency(amount, 2);
            const canonical = readTypedNumber(Locale.Dutch, printed);
            expect(parseMoneyText(canonical)).toEqual({
                cents: amount * 100,
                kind: EntryTextKind.Valid,
            });
        }
    });
});

describe('a refused Dutch text', () => {
    it.each(REFUSED)('%j is refused by every form parser', (text) => {
        const canonical = readTypedNumber(Locale.Dutch, text);
        expect(compoundStartDollarsOf(canonical)).toBeUndefined();
        expect(checkNumber(canonical, ANY_AMOUNT).isRefused).toBe(true);
        expect(parsePositionSizeStop(canonical)).toBeNull();
        expect(enteredMonthlyBudgetCentsOf(canonical)).toBeNull();
        expect(parseMoneyText(canonical).kind).toBe(EntryTextKind.Invalid);
        expect(parseCountText(canonical).kind).toBe(EntryTextKind.Invalid);
        for (const kind of Object.values(FieldKind)) {
            expect(parseText(kind, canonical).ok).toBe(false);
        }
        expect(
            parseCopySplitInputs({ splits: '1', totalRisk: canonical }).inputs,
        ).toBeNull();
    });

    it.each(['1,2,3', '1,2,3; 4', '4; 1.2.3', '4; x'])(
        'the list %j is refused as a whole',
        (text) => {
            const canonical = readTypedNumber(
                Locale.Dutch,
                text,
                TypedNumberShape.List,
            );
            expect(
                checkNumberList(canonical, { ...ANY_AMOUNT, mostValues: 10 })
                    .refusal,
            ).not.toBeNull();
            expect(parseText(FieldKind.Fractions, canonical).ok).toBe(false);
            expect(
                parseCopySplitInputs({ splits: canonical, totalRisk: '1' })
                    .inputs,
            ).toBeNull();
        },
    );

    it('is shown again as it was typed', () => {
        for (const shape of Object.values(TypedNumberShape)) {
            for (const text of ['1,2,3', '1.2.3', '?5']) {
                expect(
                    writeTypedNumber(
                        Locale.Dutch,
                        readTypedNumber(Locale.Dutch, text, shape),
                        shape,
                    ),
                ).toBe(text);
            }
        }
    });
});

describe('groupTypedNumber', () => {
    const many = '1'.repeat(120);

    it.each([
        [Locale.Dutch, '1200', '1.200'],
        [Locale.Dutch, '-1200.50', '-1.200,50'],
        [Locale.Dutch, '-0.5', '-0,5'],
        [Locale.Dutch, `1200.${many}`, `1.200,${many}`],
        [Locale.English, '1200.50', '1,200.50'],
        [Locale.English, `0.${many}`, `0.${many}`],
        [Locale.English, '12345678901234567890', '12,345,678,901,234,567,890'],
        [Locale.English, 'x', 'x'],
        [Locale.English, '', ''],
    ])('writes the %s number %s as %s', (locale, canonical, grouped) => {
        expect(groupTypedNumber(locale, canonical)).toBe(grouped);
    });
});

describe('writeTypedNumber', () => {
    it('writes a value with three decimals so that it is not read as thousands', () => {
        expect(writeTypedNumber(Locale.Dutch, '1.125')).toBe('1,125');
        expect(writeTypedNumber(Locale.Dutch, '1,250.50')).toBe('1250,50');
        expect(
            writeTypedNumber(
                Locale.Dutch,
                '0.125, 1.125',
                TypedNumberShape.List,
            ),
        ).toBe('0,125; 1,125');
    });

    it.each(LOCALES)('reads back every number it writes in %s', (locale) => {
        for (const value of ROUND_TRIP_NUMBERS) {
            const canonical = String(value);
            expect(
                readTypedNumber(locale, writeTypedNumber(locale, canonical)),
            ).toBe(canonical);
        }
    });

    it.each(LOCALES)('reads back every list it writes in %s', (locale) => {
        for (let start = 0; start < ROUND_TRIP_NUMBERS.length; start += 5) {
            const canonical = ROUND_TRIP_NUMBERS.slice(start, start + 5).join(
                ', ',
            );
            expect(
                readTypedNumber(
                    locale,
                    writeTypedNumber(locale, canonical, TypedNumberShape.List),
                    TypedNumberShape.List,
                ),
            ).toBe(canonical);
        }
    });
});
