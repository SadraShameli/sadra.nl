import { type propOverviewViewMessages } from '~/lib/i18n/messages/en/propOverview/view';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewViewMessages: Translated<
    typeof propOverviewViewMessages
> = {
    externalFirmsConsequence:
        'Accounts bij een firm die je zelf hebt toegevoegd staan in de kaarten hieronder als een firm die niet in de lijst staat, tot je firms zijn geladen.',
    ledgerFailedTitle: 'De kasboekkaarten worden niet getoond',
    loadFailedTitle: 'Het laden van je {source} is mislukt',
    repairRulebook: 'Regelboek herstellen',
    staleMessage:
        '{error} De cijfers hieronder gebruiken je laatst geladen {source}.',
    staleTitle: 'Het vernieuwen van je {source} is mislukt',
};
