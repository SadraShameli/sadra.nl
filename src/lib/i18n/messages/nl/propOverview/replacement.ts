import { type propOverviewReplacementMessages } from '~/lib/i18n/messages/en/propOverview/replacement';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewReplacementMessages: Translated<
    typeof propOverviewReplacementMessages
> = {
    attemptsPerFunded: 'Pogingen per funded account',
    lagAssumed: 'Dezelfde dag (je hebt er nog geen vervangen)',
    lagDefault: 'Dagen tot nieuwe koop, gebruikt in berekeningen',
    lagHeader: 'Dagen tot nieuwe koop',
    lagMeasured: '{days} handelsdagen (uit {n})',
    unmeasured: 'Niet bekend',
};
