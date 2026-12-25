import { type accountDetailValuesMessages } from '~/lib/i18n/messages/en/propAccountDetail/values';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailValuesMessages: Translated<
    typeof accountDetailValuesMessages
> = {
    atRisk: {
        atLeast: 'Dit account verliezen kost je minstens {amount}',
        exact: 'Dit account verliezen kost je {amount}',
        freshWorthMore:
            'Een nieuwe eval is meer waard dan dit account ({amount}), dus het verliezen kost {zero}. {disclosure}',
        unavailable:
            'Wat je met het account verliest, is niet bekend: {reason}',
    },
    endedNotValued:
        'Een verloren, gesloten of gearchiveerd account heeft geen waarde of volgende payout.',
    estimatedHow: 'Hoe dit is berekend',
    evPerAttempt: {
        basisEngine: 'Payouts: uit de simulatie.',
        basisFundedRealized: 'Payouts: uit {n} van je eigen accounts.',
        basisPassModeled: 'Kans om te slagen: uit de simulatie.',
        basisPassRealized: 'Kans om te slagen: uit {n} van je eigen pogingen.',
        label: 'Verwacht per poging:',
        note: 'Telt niet mee hoelang een poging duurt.',
        value: 'Verwacht per poging: {amount}',
    },
    figuresUnavailable: 'Niet berekend: {reason}',
    firmCountUnknown:
        'Niet berekend, omdat de payouts bij deze firm niet bekend zijn.',
    liveNotValued: 'Niet berekend voor live accounts.',
    missingAccount: 'Niet berekend, omdat dit account niet geladen is.',
    missingState: 'het saldo past niet bij het plan',
    mixedUsers: 'Niet berekend.',
    nextAction: {
        basis: 'Op basis van: {basis}.',
        documentedRisk: 'Risico per trade: {risk}.',
        noSizing: 'Je regelboek heeft geen risico voor dit account.',
        reasonTitle: 'Waarom',
        request: 'Vraag {amount} aan; {cushion} blijft in het account.',
        requestWithNet:
            'Vraag {amount} aan, je ontvangt {net}; {cushion} blijft in het account.',
        sizingUnchanged: 'Je risico per trade blijft {risk}.',
        staleSnapshot: 'Je laatste saldo ({date}) is te oud.',
        stopForToday: 'Je regels staan vandaag geen risico meer toe.',
    },
    nextPayout: {
        averaged: 'Het gemiddelde van de simulaties met een payout.',
        breach: 'Kans dat de payout zelf je het account kost: {share}.',
        days: '{days, select, 1 {1 dag} other {{days} dagen}}',
        daysWithError:
            '{days, select, 1 {1 dag} other {{days} dagen}} ± {standardError}',
        eligibleNow: 'Volgens je laatste saldo en je regels; {caveat}.',
        evidence: '{evidence}.',
        lost: 'Kans om het account eerst te verliezen: {share}.',
        none: 'Niet berekend voor dit account.',
        notFunded: 'Nog niet funded',
        soon: 'Binnenkort',
        soonRule:
            '“Binnenkort” betekent binnen {days} dagen, in minstens {share} van de simulaties.',
    },
    portfolioUnavailable:
        'Niet berekend, omdat een deel van je gegevens niet kon worden geladen.',
    suspendedNotValued: 'Niet berekend voor opgeschorte accounts.',
    unavailable: {
        'ledger-only': 'Je houdt hier alleen het geld bij.',
    },
};
