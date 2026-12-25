import { type propOverviewTimelineMessages } from '~/lib/i18n/messages/en/propOverview/timeline';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewTimelineMessages: Translated<
    typeof propOverviewTimelineMessages
> = {
    cash: 'Bedrag',
    date: 'Datum',
    emptyTitle: 'Er is nog niets gebeurd',
    entry: 'Wat er gebeurde',
    info: 'Geld dat je ontving heeft een plus, geld dat je uitgaf een min.',
    payoutGrossCounted: '{status} (bruto geteld)',
    payoutNoCash: '{status} ({amount}, niet ontvangen)',
};
