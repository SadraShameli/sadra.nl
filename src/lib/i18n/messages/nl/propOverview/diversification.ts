import { type propOverviewDiversificationMessages } from '~/lib/i18n/messages/en/propOverview/diversification';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewDiversificationMessages: Translated<
    typeof propOverviewDiversificationMessages
> = {
    emptyDescription: 'Je ziet hier hoe je geld over firms is verdeeld.',
    emptyTitle: 'Nog niets om te tonen',
    funding: 'Accountgrootte, funded en live',
    noFunding: 'Nog geen funded of live account',
    noPayout: 'Nog geen payouts',
    payouts: 'Ontvangen payouts',
    share: 'Deel',
};
