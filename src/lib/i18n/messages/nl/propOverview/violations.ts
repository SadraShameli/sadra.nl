import { type propOverviewViolationsMessages } from '~/lib/i18n/messages/en/propOverview/violations';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewViolationsMessages: Translated<
    typeof propOverviewViolationsMessages
> = {
    cost: 'Kosten',
    count: 'Aantal',
    detected: 'Gevonden in je journal',
    emptyTitle: 'Nog geen regelovertredingen vastgelegd',
    kind: 'Soort',
    logged: 'Door jou vastgelegd',
    shareOfNetCash: 'Aandeel van netto cash',
    totalCost: 'Totale kosten',
};
