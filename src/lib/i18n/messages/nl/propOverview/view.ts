import { type propOverviewViewMessages } from '~/lib/i18n/messages/en/propOverview/view';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewViewMessages: Translated<
    typeof propOverviewViewMessages
> = {
    externalFirmsConsequence:
        'Tot je eigen firms geladen zijn, staan ze als “Andere firm”.',
    ledgerFailedTitle: 'Je kasboek wordt niet getoond',
    loadFailedTitle: 'Het laden van je {source} is mislukt',
    repairRulebook: 'Regelboek openen',
    staleMessage: '{error} Je ziet je laatst geladen {source}.',
    staleTitle: 'Het vernieuwen van je {source} is mislukt',
};
