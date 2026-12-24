import { type propOverviewFirmsMessages } from '~/lib/i18n/messages/en/propOverview/firms';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewFirmsMessages: Translated<
    typeof propOverviewFirmsMessages
> = {
    active: 'Actief',
    failedTitle: 'Het overzicht van je firms kon niet worden berekend',
    openRoster: 'Open je firms en de voorwaarden om op te schalen',
    scaleGate: 'Opschalen',
    sentLive: 'Live gezet',
    unmet: '{count} niet gehaald',
    used: 'Gebruikte firms',
};
