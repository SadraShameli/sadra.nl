import { type accountDetailValuesMessages } from '~/lib/i18n/messages/en/propAccountDetail/values';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailValuesMessages: Translated<
    typeof accountDetailValuesMessages
> = {
    atRisk: {
        atLeast:
            'Op het spel als het account verloren gaat: minstens {amount} (de kosten van een nieuwe poging; alleen exact bij een verse eval)',
        exact: 'Op het spel als het account verloren gaat: {amount}',
        freshWorthMore:
            'Een verse eval is, na aftrek van de kosten van een nieuwe poging, meer waard dan dit account, dus de kosten bij verlies staan op {zero} (het onbegrensde cijfer is {amount}). {disclosure}',
        unavailable:
            'Wat er op het spel staat als het account verloren gaat is niet beschikbaar: {reason}',
    },
    estimatedHow: 'Hoe dit is geschat',
    evPerAttempt: {
        basisEngine: 'Funded waarde: engine.',
        basisFundedRealized: 'Funded waarde: gerealiseerd, n = {n}.',
        basisPassModeled: 'Slagingspercentage: gemodelleerd.',
        basisPassRealized: 'Slagingspercentage: gerealiseerd, n = {n}.',
        label: 'EV per poging:',
        note: 'Per poging, houdt geen rekening met tijd; niet het doel waarop wordt gerangschikt.',
        value: 'EV per poging: {amount}',
    },
    figuresUnavailable:
        'De cijfers vanaf deze stand kunnen niet worden berekend: {reason}',
    firmCountUnknown:
        'Het aantal payouts van de firm is onbekend, dus er worden geen cijfers vanaf deze stand berekend.',
    liveNotValued:
        'Voor een live account is er geen waardemodel vanaf de huidige stand.',
    missingAccount:
        'Dit account zit niet bij de geladen accounts, dus er kunnen geen cijfers vanaf de stand worden berekend.',
    missingState: 'de stand kon niet worden opgebouwd',
    mixedUsers:
        'De accounts horen bij meer dan één gebruiker, dus er worden geen waarden getoond.',
    nextAction: {
        basis: 'Basis: {basis}.',
        documentedRisk: 'Gedocumenteerd risico per trade: {risk}.',
        noSizing:
            'De engine heeft voor dit account geen gedocumenteerde sizing.',
        reasonTitle: 'Waarom deze actie',
        request:
            'Vraag {amount} aan; {cushion} blijft als cushion in het account.',
        requestWithNet:
            'Vraag {amount} aan, je ontvangt {net} na de winstverdeling; {cushion} blijft als cushion in het account.',
        sizingUnchanged:
            'De gedocumenteerde sizing is ongewijzigd: {risk} risico per trade.',
        staleSnapshot: 'De laatste snapshot ({date}) is verouderd.',
        stopForToday:
            'Het gedocumenteerde dagplan heeft vandaag geen risicoruimte meer.',
    },
    nextPayout: {
        averaged:
            'Dagen zijn gemiddeld over de simulaties die een payout bereikten.',
        breach: 'De eerste payout veroorzaakte een overtreding: {share}.',
        days: '{days} kalenderdagen',
        daysWithError: '{days} kalenderdagen (SE {standardError})',
        eligibleNow:
            'Volgens de payoutcontrole van de engine op de laatste snapshot, met de behouden cushion en payout-aanvraag uit je regelboek of persoonlijke regels; {caveat}.',
        evidence: '{evidence}.',
        lost: 'Account verloren voor de eerste payout: {share}.',
        none: 'Geen cijfer voor de volgende payout van dit account.',
        notFunded: 'Nog niet funded',
        soon: 'Binnenkort',
        soonRule:
            'Gemarkeerd als binnenkort als de eerste payout binnen {days} kalenderdagen wordt verwacht en minstens {share} van de simulaties er een bereikt.',
    },
    portfolioUnavailable:
        'Verwachte payouts en volgende acties zijn niet beschikbaar omdat je accounts, kasboek of regelboek niet konden worden geladen.',
    suspendedAction: 'Opgeschort: geen sizing tot het account weer Actief is',
    suspendedNotValued:
        'Een opgeschort account krijgt geen sizing en wordt niet gewaardeerd.',
    unavailable: {
        'ledger-only':
            'Alleen kasboek: de engine modelleert dit account niet, dus het wordt niet gewaardeerd en krijgt geen sizing.',
    },
};
