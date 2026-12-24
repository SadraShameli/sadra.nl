import { type propOverviewRunMessages } from '~/lib/i18n/messages/en/propOverview/run';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewRunMessages: Translated<
    typeof propOverviewRunMessages
> = {
    computing: 'De engine berekent deze cijfers op de achtergrond.',
    lifetimeCap: {
        'live-triggers-not-checked':
            'Limiet op payouts in totaal: live-triggers niet gecontroleerd (optimistisch)',
        'verified-count-trigger':
            'Limiet van {payouts} payouts in totaal (geverifieerde trigger op aantal)',
        'verified-no-count-trigger':
            'Limiet op payouts in totaal: geen trigger op aantal (geverifieerd)',
    },
    noInstrument:
        'Er is geen instrument of stop ingesteld, dus het risico loopt in dollars en niet in hele contracten.',
    noOptIns: 'geen opties',
    payoutPolicy: {
        request: 'Alleen de volledige aanvraag, aanvraag van {amount}',
        unresolved:
            'Alleen de volledige aanvraag, grootte van de aanvraag onbekend omdat het plan niet is gemodelleerd',
    },
    retainedCushion: {
        requested: 'Behouden cushion {amount} (aangevraagd)',
        resolved: 'Behouden cushion {amount} (bepaald door de engine)',
    },
};
