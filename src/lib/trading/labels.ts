import { type TextContext } from '~/lib/i18n/Translator';

import type { ConfluenceKey, DolType } from './types';

type ExplainedCode = ConfluenceKey | DolType;

export function liquidityHint(
    { t }: Pick<TextContext<'tradeChecklist'>, 't'>,
    code: ExplainedCode,
): string | undefined {
    return code === 'None' || code === 'Trendline liquidity'
        ? undefined
        : t(`labels.terms.${code}`);
}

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
