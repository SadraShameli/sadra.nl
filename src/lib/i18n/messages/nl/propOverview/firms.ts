import { type propOverviewFirmsMessages } from '~/lib/i18n/messages/en/propOverview/firms';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewFirmsMessages: Translated<
    typeof propOverviewFirmsMessages
> = {
    active: 'Actief',
    failedTitle: 'Je firms konden niet worden getoond',
    openRoster: 'Je firms openen',
    scaleGate: 'Grotere accounts',
    sentLive: 'Live gegaan',
    unmet: 'Nog {count} punten',
    used: 'Firms',
};
