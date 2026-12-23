import { type fundedOptimizerMessages } from '~/lib/i18n/messages/en/propToolPages/fundedOptimizer';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchFundedOptimizerMessages: Translated<
    typeof fundedOptimizerMessages
> = {
    basis: 'Cushion: {cushion} · Payout-aanvraag: {payoutRequest} · Limiet op payouts in totaal: {lifetimeCap}',
    heading: 'Kandidaten, gerangschikt op {objective}',
    lifetimeCapBasis: {
        'live-triggers-not-checked': 'nog niet gecontroleerd',
        'verified-count-trigger':
            'een geverifieerde trigger op het aantal payouts',
        'verified-no-count-trigger':
            'geverifieerd dat er geen trigger op het aantal payouts is',
    },
    percentNeedsStop:
        'kandidaten met een percentage van de cushion zijn weggelaten: kies een instrument en een stop om ze in hele contracten te plaatsen',
    policyBasis: {
        'calculator-override': 'jouw instelling',
        'rulebook-default': 'standaard uit het regelboek',
    },
    progress: '{completed} van {total} varianten',
    refusal: {
        'invalid-lists': 'Ongeldige funded kandidaten: {issues}',
        'ladder-rung-below-one-contract':
            'Elke rung van de funded ladder is minder dan één contract bij deze stop.',
        'no-candidates':
            'Geen funded beleid om te testen bij dit risico en deze stop.',
        'percent-needs-stop':
            'Kandidaten met een percentage van de cushion hebben een instrument en een stop nodig.',
    },
    standardError: '{value} (SE {standardError})',
    toolbar: 'Rangschikking van de funded-optimizer',
    trialsReduced:
        'simulaties verlaagd van {requested} naar {max}: de vergelijking draait hoogstens {max} simulaties per beleid, dus de standaardfouten horen bij {max} simulaties',
};
