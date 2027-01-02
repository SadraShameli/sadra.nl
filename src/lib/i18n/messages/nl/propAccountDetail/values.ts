import type { accountDetailValuesMessages } from '~/lib/i18n/messages/en/propAccountDetail/values';
import type { Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailValuesMessages: Translated<
    typeof accountDetailValuesMessages
> = {
    atRisk: {
        atLeast: 'Dit account verliezen kost je minstens {amount}',
        exact: 'Dit account verliezen kost je {amount}',
        freshWorthMore:
            'Een nieuwe eval is meer waard dan dit account ({amount}), dus het verliezen kost {zero}. {disclosure}',
        label: 'Kosten als je het verliest',
        unavailable:
            'Wat je met het account verliest, is niet bekend: {reason}',
    },
    endedNotValued:
        'Een verloren, gesloten of gearchiveerd account heeft geen waarde of volgende payout.',
    estimatedHow: 'Hoe dit is berekend',
    evPerAttempt: {
        basisEngine: 'Payouts: uit de simulatie.',
        basisFundedRealized: 'Payouts: uit {n} van je eigen accounts.',
        basisPassModeled: 'Kans eval halen: uit de simulatie.',
        basisPassRealized: 'Kans eval halen: uit {n} van je eigen pogingen.',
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
        noSizing: 'Je regelboek heeft geen risico voor dit account.',
        payoutAfterBalance: 'Je had een payout na je laatste saldo.',
        planRulesChanged:
            'De regels van het plan zijn gewijzigd sinds je dit account kocht.',
        reasonTitle: 'Waarom',
        request:
            'Vraag {amount} aan; minstens {cushion} blijft in het account.',
        requestWithNet:
            'Vraag {amount} aan, je ontvangt {net}; minstens {cushion} blijft in het account.',
        sizingUnchanged: 'Je risico per trade blijft {risk}.',
        staleSession:
            'Je laatste saldo is van {date}. Voor {stage, select, live {een live account} other {een eval}} heb je het saldo van de laatste handelsdag nodig.',
        staleSnapshot: 'Je laatste saldo ({date}) is te oud.',
        stopForToday: 'Je regels staan vandaag geen risico meer toe.',
        trade: 'Handel met een risico van {risk}',
        tradeFirst: 'Eerste trade met een risico van {risk}',
    },
    nextPayout: {
        about: 'Ca. {days}',
        averaged: 'Het gemiddelde van de simulaties met een payout.',
        breach: 'Kans dat de payout zelf je het account kost: {share}.',
        chance: '{share} kans, ongeveer {days}',
        days: '{days, select, 1 {1 dag} other {{days} dagen}}',
        eligibleNow: 'Volgens je laatste saldo en je regels; {caveat}.',
        evidence: '{evidence}.',
        lost: 'Kans om het account eerst te verliezen: {share}.',
        margin: 'Foutmarge van de dagen: {margin}.',
        newBalance: 'Vul eerst je saldo in',
        none: 'Niet berekend voor dit account.',
        notFunded: 'Nog niet funded',
        share: '{share} kans.',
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
