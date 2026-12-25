import { type propOverviewViolationsMessages } from '~/lib/i18n/messages/en/propOverview/violations';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewViolationsMessages: Translated<
    typeof propOverviewViolationsMessages
> = {
    cost: 'Kosten',
    emptyTitle: 'Nog geen overtredingen',
    kind: 'Soort',
    noCost: 'Geen bedrag ingevuld.',
    total: 'Samen {cost}{share, select, none {} other {, {share} van je netto}}.',
};
