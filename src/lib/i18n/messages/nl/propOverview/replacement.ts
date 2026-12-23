import { type propOverviewReplacementMessages } from '~/lib/i18n/messages/en/propOverview/replacement';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewReplacementMessages: Translated<
    typeof propOverviewReplacementMessages
> = {
    attemptsPerFunded: 'Pogingen per funded account',
    lagAssumed: '0 sessies (aangenomen: nog geen vervanging gemeten)',
    lagDefault: 'Standaard gebruikte wachttijd bij opnieuw kopen',
    lagHeader: 'Wachttijd bij opnieuw kopen',
    lagMeasured: '{days} sessies (gemeten, n = {n})',
    unmeasured: 'Niet gemeten vervangingen',
};
