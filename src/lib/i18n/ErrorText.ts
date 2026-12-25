import {
    type AbstractIntlMessages,
    createTranslator,
    IntlError,
    IntlErrorCode,
} from 'use-intl/core';
import { z } from 'zod';

import { KeyedTextCodec, writeKeyedText } from './KeyedText';
import { type Locale } from './Locale';
import { type LocaleFormat, localeFormat } from './LocaleFormat';
import { type Messages } from './messages';
import { type MessageKey, type Translator } from './Translator';

const ERROR_TEXT_PREFIX = 'error-text:';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/u;

const PLAN_VALUE = 'plan';

const ERROR_TEXT_FORMATS = {
    number: {
        exact: { maximumFractionDigits: 20, useGrouping: false },
        usd: {
            currency: 'USD',
            currencyDisplay: 'narrowSymbol',
            style: 'currency',
            trailingZeroDisplay: 'stripIfInteger',
        },
    },
} as const;

const errorTextListSchema = z.object({
    separator: z.string().nullable(),
    texts: z.array(z.string()).readonly(),
});

const errorTextValueSchema = z.union([
    z.number(),
    z.string(),
    errorTextListSchema,
]);

const errorTextCodec = new KeyedTextCodec(
    ERROR_TEXT_PREFIX,
    errorTextValueSchema,
);

export type ErrorTextList = z.infer<typeof errorTextListSchema>;

export type TranslateErrorText = (text: string) => string;

type ErrorTextArguments<Key extends MessageKey<'errors'>> =
    undefined extends TranslatorValues<Key>
        ? [key: Key]
        : [key: Key, values: ErrorTextValues<TranslatorValues<Key>>];

type ErrorTextValues<Values> = {
    readonly [Name in keyof Values]: string extends Values[Name]
        ? ErrorTextList | Values[Name]
        : Values[Name];
};

type TranslatorValues<Key extends MessageKey<'errors'>> = Parameters<
    typeof translateKey<Key>
>[2];

export function errorText<Key extends MessageKey<'errors'>>(
    ...[key, values]: ErrorTextArguments<Key>
): string {
    return errorTextCodec.encode(key, values);
}

export function errorTextList(
    texts: readonly string[],
    separator: null | string = null,
): ErrorTextList {
    return { separator, texts };
}

export function errorTextTranslator(
    locale: Locale,
    { errors }: Pick<Messages, 'errors'>,
): TranslateErrorText {
    const translator = lazyTranslator(locale, errors);
    const listText = ({ separator, texts }: ErrorTextList): string => {
        const translated = texts.map(translate);
        return separator === null
            ? localeFormat(locale).conjunctionList(translated)
            : translated.join(separator);
    };
    function translate(text: string): string {
        const match = errorTextCodec.find(text);
        if (match === null) return text;
        const values = Object.fromEntries(
            Object.entries(match.values).map(([name, value]) => [
                name,
                typeof value === 'object'
                    ? listText(value)
                    : shownValue(localeFormat(locale), name, value),
            ]),
        );
        try {
            const translated = writeKeyedText(
                translateKey,
                translator(),
                match.key,
                values,
            );
            return `${match.before}${translated}${translate(match.after)}`;
        } catch (error) {
            if (isMissingMessage(error)) return text;
            throw error;
        }
    }
    return translate;
}

export function isErrorText(text: string): boolean {
    return errorTextCodec.find(text) !== null;
}

function isMissingMessage(error: unknown): boolean {
    return (
        error instanceof IntlError &&
        error.code === IntlErrorCode.MISSING_MESSAGE
    );
}

function lazyTranslator(locale: Locale, messages: AbstractIntlMessages) {
    const create = () =>
        createTranslator({
            formats: ERROR_TEXT_FORMATS,
            locale,
            messages,
            onError: (error) => {
                throw error;
            },
        });
    let created: null | ReturnType<typeof create> = null;
    return () => (created ??= create());
}

function shownValue(
    format: LocaleFormat,
    name: string,
    value: number | string,
): number | string {
    if (typeof value === 'number') return value;
    if (name === PLAN_VALUE) return format.planName(value);
    return ISO_DATE.test(value) ? format.date(value) : value;
}

function translateKey<Key extends MessageKey<'errors'>>(
    t: Translator<'errors'>,
    ...input: Parameters<typeof t<Key>>
): string {
    return t(...input);
}
