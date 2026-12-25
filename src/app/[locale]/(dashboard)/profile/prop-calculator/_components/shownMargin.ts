import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';

const MARGIN_DECIMALS = 2;

export function shownMargin(
    format: LocaleFormat,
    margin: null | string,
): null | string {
    const isRoundedAway = [
        format.currency(0),
        format.number(0, MARGIN_DECIMALS),
        format.percent(0),
    ].some((zero) => zero === margin);
    return isRoundedAway ? null : margin;
}
