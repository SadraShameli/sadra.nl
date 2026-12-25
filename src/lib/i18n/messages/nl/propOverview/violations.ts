import { type propOverviewViolationsMessages } from '~/lib/i18n/messages/en/propOverview/violations';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewViolationsMessages: Translated<
    typeof propOverviewViolationsMessages
> = {
    cost: 'Kosten',
    count: 'Aantal',
    detected: 'Gevonden in je journal',
    emptyTitle: 'Nog geen overtredingen',
    kind: 'Soort',
    logged: 'Door jou toegevoegd',
    shareOfNetCash: 'Deel van je netto',
    totalCost: 'Totale kosten',
};
