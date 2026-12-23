import { type propOverviewDiversificationMessages } from '~/lib/i18n/messages/en/propOverview/diversification';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewDiversificationMessages: Translated<
    typeof propOverviewDiversificationMessages
> = {
    emptyDescription:
        'De verdeling per firm verschijnt zodra een account funded is of een payout is uitbetaald.',
    emptyTitle: 'Nog niets om te spreiden',
    funding: 'Funding (nominaal, actieve funded en live accounts)',
    noFunding: 'Nog geen actief funded of live account',
    noPayout: 'Nog geen uitbetaalde payout',
    payouts: 'Ontvangen payouts',
    share: 'Aandeel',
};
