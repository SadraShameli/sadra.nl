import { type AdviceTexts } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/adviceViewModel';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';

export function adviceTextsIn(locale: Locale): AdviceTexts {
    return {
        detail: textIn(locale, 'propAccountDetail'),
        engine: textIn(locale, 'propEngine'),
        toolPages: textIn(locale, 'propToolPages'),
        tools: textIn(locale, 'propTools'),
    };
}

export const ADVICE_TEXTS = adviceTextsIn(Locale.English);
