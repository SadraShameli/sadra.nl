import { LOCALES } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';

export const PENDING_FIGURE = 'Pending\u{0}';

export const UNAVAILABLE_FIGURE = 'Not available';

const MISSING_FIGURES: ReadonlySet<string> = new Set([
    UNAVAILABLE_FIGURE,
    ...LOCALES.map((locale) => localeFormat(locale).notApplicable),
]);

export function hasFigure(text: string): boolean {
    return text !== '' && !isMissingFigure(text);
}

export function isMissingFigure(text: string): boolean {
    return MISSING_FIGURES.has(text);
}

export function isPendingFigure(text: string): boolean {
    return text === PENDING_FIGURE;
}
