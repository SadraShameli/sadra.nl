import { type propOverviewPayoutTimingMessages } from '~/lib/i18n/messages/en/propOverview/payoutTiming';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewPayoutTimingMessages: Translated<
    typeof propOverviewPayoutTimingMessages
> = {
    between: 'Tussen latere payouts',
    days: '{value} dagen',
    emptyDescription:
        'Je ziet hier hoelang het duurt tot een funded account uitbetaalt.',
    emptyTitle: 'Nog geen payouts',
    ended: '{count, plural, one {{count, number} funded account eindigde} other {{count, number} funded accounts eindigden}} zonder payout',
    explanation:
        'Dagen tot de eerste payout en tussen latere. Accounts zonder payout zitten niet in het gemiddelde.',
    noSample: 'Nog geen payout op dit plan.',
    sample: '{error, select, none {} other {± {error}, }}uit {n}',
    tableLabel: 'Dagen per plan',
    toFirst: 'Tot de eerste payout',
    waiting:
        '{count, plural, one {{count, number} funded account heeft} other {{count, number} funded accounts hebben}} nog geen payout (het oudste is {days, plural, one {{days, number} dag} other {{days, number} dagen}} oud)',
};
