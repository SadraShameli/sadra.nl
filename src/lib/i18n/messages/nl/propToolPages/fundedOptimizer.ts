import { type fundedOptimizerMessages } from '~/lib/i18n/messages/en/propToolPages/fundedOptimizer';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchFundedOptimizerMessages: Translated<
    typeof fundedOptimizerMessages
> = {
    basis: 'Buffer die je houdt: {cushion} · Payout: {payoutRequest} · Meeste payouts in totaal: {lifetimeCap}',
    heading:
        'Manieren om een funded account te handelen, gesorteerd op {objective}',
    lifetimeCapBasis: {
        'live-triggers-not-checked': 'nog niet gecontroleerd',
        'verified-count-trigger':
            'gecontroleerd: de firm gaat live na een aantal payouts',
        'verified-no-count-trigger':
            'gecontroleerd: geen limiet op het aantal payouts',
    },
    percentNeedsStop:
        'Kies een instrument en een stop om ook risico’s te vergelijken die met je buffer meebewegen',
    policyBasis: {
        'calculator-override': 'je eigen instelling',
        'rulebook-default': 'uit het regelboek',
    },
    progress: '{completed} van {total} vergeleken',
    refusal: {
        'invalid-lists': 'Deze keuzes kunnen niet worden vergeleken: {issues}',
        'ladder-rung-below-one-contract':
            'Elk risico in de ladder is kleiner dan één contract bij deze stop.',
        'no-candidates':
            'Bij dit risico en deze stop is er niets te vergelijken.',
        'percent-needs-stop': 'Kies eerst een instrument en een stop.',
    },
    standardError: '{value} ± {standardError}',
    toolbar: 'Sorteren',
    trialsReduced:
        'Gebruikt {max} simulaties per rij in plaats van {requested}',
};
