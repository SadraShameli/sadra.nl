import { type propOverviewReplacementMessages } from '~/lib/i18n/messages/en/propOverview/replacement';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewReplacementMessages: Translated<
    typeof propOverviewReplacementMessages
> = {
    attemptsPerFunded: 'Pogingen per funded account',
    basis: 'Totdat je een account hebt vervangen, gaan berekeningen ervan uit dat je dezelfde dag opnieuw koopt.',
    lagAssumed: 'Dezelfde dag (je hebt er nog geen vervangen)',
    lagHeader: 'Dagen tot nieuwe koop',
    lagMeasured: '{days} handelsdagen (uit {n})',
    unmeasured: 'Vervangingen zonder datum',
};
