import { type tradingErrorMessages } from '~/lib/i18n/messages/en/errors/trading';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradingErrorMessages: Translated<
    typeof tradingErrorMessages
> = {
    dateFormat: 'Vul een datum in, bijvoorbeeld 24 dec 2026',
    planNameRequired: 'Geef het plan een naam',
    timeFormat: 'Vul een tijd in, bijvoorbeeld 09:30',
    windowOrder: 'Het begin moet voor het einde liggen',
};
