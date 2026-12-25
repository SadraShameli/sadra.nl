import { type tradingErrorMessages } from '~/lib/i18n/messages/en/errors/trading';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradingErrorMessages: Translated<
    typeof tradingErrorMessages
> = {
    chooseAccountType: 'Kies een soort account',
    chooseDayType: 'Kies een soort dag',
    chooseDirection: 'Kies een richting',
    chooseDisplacement: 'Kies de laatste sterke beweging',
    choosePriceTarget: 'Kies een soort koersdoel',
    chooseResult: 'Kies een resultaat',
    chooseSetupType: 'Kies een soort setup',
    dateFormat: 'Vul een datum in, bijvoorbeeld 24 dec 2026',
    lossAboveZero: 'Bij verlies hoort 0 of een negatief getal, zoals -1',
    negativeRisk: 'Vul het risico in zonder minteken',
    planNameRequired: 'Geef het plan een naam',
    timeFormat: 'Vul een tijd in, bijvoorbeeld 09:30',
    winBelowZero: 'Bij winst hoort 0 of een positief getal, zoals 2',
    windowOrder: 'Kies een begin voor het einde',
};
