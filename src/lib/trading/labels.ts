import { type TextContext } from '~/lib/i18n/Translator';

export function liquidityLabel(
    { t }: Pick<TextContext<'tradeChecklist'>, 't'>,
    code: string,
): string {
    switch (code) {
        case 'None': {
            return t('labels.liquidity.none');
        }
        case 'Trendline liquidity': {
            return t('labels.liquidity.trendline');
        }
        default: {
            return code;
        }
    }
}
