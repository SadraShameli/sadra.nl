import { Locale } from '~/lib/i18n/Locale';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import {
    TypedNumberShape,
    withoutEnglishGrouping,
    writeTypedNumber,
} from '~/lib/i18n/typedNumber';
import {
    dollars,
    type Dollars,
    floorToWholeCents,
} from '~/lib/prop-calculator';

import { type ToolPagesText } from './ToolPagesText';

export enum NumberListRefusal {
    Range = 'range',
    TooMany = 'too-many',
}

export interface CheckedNumber {
    readonly isRefused: boolean;
    readonly value: null | number;
}

export interface CheckedNumberList {
    readonly refusal: null | NumberListRefusal;
    readonly values: null | readonly number[];
}

export interface NumberListRule extends NumberRule {
    readonly mostValues: number;
}

export interface NumberRule {
    readonly isWhole?: boolean;
    readonly max: number;
    readonly min: number;
}

const GROUPED_LIST_SEPARATOR: Readonly<Record<Locale, string>> = {
    [Locale.Dutch]: '; ',
    [Locale.English]: ', ',
};
const LIST_SEPARATOR = ',';
const SPACED_SEPARATOR = /,\s+/u;
const GROUPS_WITH_LEADING_ZERO = /(?<!\d)[1-9]\d{0,2}(?:,0\d{2})+(?!\d)/gu;

export function checkNumber(text: string, rule: NumberRule): CheckedNumber {
    if (text.trim() === '') return { isRefused: false, value: null };
    const value = Number(text);
    return isWithin(value, rule)
        ? { isRefused: false, value }
        : { isRefused: true, value: null };
}

export function checkNumberList(
    text: string,
    rule: NumberListRule,
): CheckedNumberList {
    const values = text
        .split(LIST_SEPARATOR)
        .map((piece) => piece.trim())
        .filter((piece) => piece !== '')
        .map(Number);
    if (text.trim() === '') return { refusal: null, values: null };
    if (values.length === 0 || values.some((value) => !isWithin(value, rule))) {
        return { refusal: NumberListRefusal.Range, values: null };
    }
    return values.length > rule.mostValues
        ? { refusal: NumberListRefusal.TooMany, values: null }
        : { refusal: null, values };
}

export function dollarsIn(text: string, rule: NumberRule): Dollars | null {
    const { value } = checkNumber(text, rule);
    return value === null ? null : dollars(floorToWholeCents(value));
}

export function groupedNumberList(
    format: LocaleFormat,
    canonical: string,
): string {
    const pieces = canonical
        .split(LIST_SEPARATOR)
        .map((piece) => piece.trim())
        .filter((piece) => piece !== '');
    return pieces.length === 0 ||
        pieces.some((piece) => !Number.isFinite(Number(piece)))
        ? writeTypedNumber(format.locale, canonical, TypedNumberShape.List)
        : pieces
              .map((piece) => format.exact(Number(piece)))
              .join(GROUPED_LIST_SEPARATOR[format.locale]);
}

export function numberListRefusalText(
    { format, t }: ToolPagesText,
    refusal: NumberListRefusal,
    { isWhole = false, max, min, mostValues }: NumberListRule,
): string {
    return refusal === NumberListRefusal.TooMany
        ? t('numberRule.tooMany', { max: format.count(mostValues) })
        : t(isWhole ? 'numberRule.wholeList' : 'numberRule.list', {
              max: format.exact(max),
              min: format.exact(min),
          });
}

export function numberRuleText(
    { format, t }: ToolPagesText,
    { isWhole = false, max, min }: NumberRule,
): string {
    return t(isWhole ? 'numberRule.whole' : 'numberRule.any', {
        max: format.exact(max),
        min: format.exact(min),
    });
}

export function withoutListGrouping(text: string): string {
    if (SPACED_SEPARATOR.test(text)) {
        return text
            .split(SPACED_SEPARATOR)
            .map(withoutEnglishGrouping)
            .join(', ');
    }
    const joined = text.replaceAll(GROUPS_WITH_LEADING_ZERO, (groups) =>
        withoutEnglishGrouping(groups),
    );
    const whole = withoutEnglishGrouping(text);
    return joined === text || whole === text ? joined : whole;
}

function isWithin(value: number, { isWhole = false, max, min }: NumberRule) {
    return (
        Number.isFinite(value) &&
        value >= min &&
        value <= max &&
        (!isWhole || Number.isSafeInteger(value))
    );
}
