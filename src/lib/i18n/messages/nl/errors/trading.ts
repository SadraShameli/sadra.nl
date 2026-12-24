import { type tradingErrorMessages } from '~/lib/i18n/messages/en/errors/trading';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradingErrorMessages: Translated<
    typeof tradingErrorMessages
> = {
    dateFormat: 'JJJJ-MM-DD',
    planNameRequired: 'Vul een naam voor je plan in',
    timeFormat: 'UU:MM',
    windowOrder: 'Het begin moet voor het einde liggen',
};
