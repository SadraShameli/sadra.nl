import { type propOverviewViewMessages } from '~/lib/i18n/messages/en/propOverview/view';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewViewMessages: Translated<
    typeof propOverviewViewMessages
> = {
    externalFirmsConsequence:
        'Accounts bij een firm die je zelf hebt toegevoegd staan in de kaarten hieronder als een firm die niet in de lijst staat, tot je firms zijn geladen.',
    ledgerFailedTitle: 'De kasboekkaarten worden niet getoond',
    loadFailedTitle: 'Het laden van je {source} is mislukt',
    loading: {
        alerts: 'Meldingen laden',
        concentration: 'Winstconcentratie laden',
        cushion: 'Cushionbord laden',
        evSources: 'Herkomst van de EV laden',
        exposure: 'Blootstelling laden',
        ledger: 'Kasboekkaarten laden',
        nextPayout: 'Cijfers vanaf de eigen stand van elk account laden',
        projection: 'Projectie vanaf een verse start laden',
        readiness: 'Overzicht van payoutgereedheid laden',
        violations: 'Regelovertredingen laden',
    },
    repairRulebook: 'Regelboek herstellen',
    staleMessage:
        '{error} De cijfers hieronder gebruiken je laatst geladen {source}.',
    staleTitle: 'Het vernieuwen van je {source} is mislukt',
};
