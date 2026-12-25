import { type propOverviewTimelineMessages } from '~/lib/i18n/messages/en/propOverview/timeline';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewTimelineMessages: Translated<
    typeof propOverviewTimelineMessages
> = {
    cash: 'Bedrag',
    date: 'Datum',
    edits: 'Wijzigingen aan een account staan in het logboek van dat account.',
    emptyTitle: 'Er is nog niets gebeurd',
    entry: 'Soort',
    info: 'Geld dat je ontving heeft een plus, geld dat je uitgaf een min.',
    noMatch: 'Geen gebeurtenissen gevonden',
    payoutGrossCounted: '{status} (bruto geteld)',
    payoutNoCash: '{status} ({amount}, niet ontvangen)',
    search: 'Tijdlijn doorzoeken',
};
