import type { reviewPageMessages } from '~/lib/i18n/messages/en/propAccountPages/review';
import type { Translated } from '~/lib/i18n/messages/Translated';

export const dutchReviewPageMessages: Translated<typeof reviewPageMessages> = {
    accept: 'Dit risico overnemen',
    adherence: {
        info: 'Gevolgd betekent dat je echte risico binnen {step} van het risico lag dat je had overgenomen ({note}).',
        notRecorded:
            '{count, plural, one {{decisions} beslissing heeft} other {{decisions} beslissingen hebben}} nog geen echt risico. Vul het in op de accountpagina.',
        rate: '{rate}, {followed} van je {measured} laatste beslissingen gevolgd',
        rateMissing: 'Nog geen beslissing heeft een echt risico',
        title: 'Heb je het plan gevolgd?',
    },
    alreadyRecorded: 'Al opgeslagen voor {date}.',
    balanceOf: 'Vul het saldo aan het einde van {date} in.',
    editRecorded: 'Bewerken',
    eitherField: '{first} of {second}',
    emptyAction: 'Account toevoegen',
    emptyDescription: 'Voeg een account toe om je weekreview te beginnen.',
    emptyTitle: 'Geen accounts om na te lopen',
    fieldOnDate: '{field} op {date}',
    lastDecision: {
        accepted: 'Overgenomen {accepted}.',
        acceptedAndActual: 'Overgenomen {accepted}, echt {actual}.',
        adherence: {
            followed: 'gevolgd',
            'not-followed': 'niet gevolgd',
            'not-recorded': 'echt risico niet ingevuld',
        },
        line: 'Laatste beslissing op {date}: {adherence}.',
        lineBelow:
            'Laatste beslissing op {date}: {adherence} (je riskeerde minder).',
    },
    lead: 'Vul de saldo’s van deze week in en zie je nieuwe risico per trade.',
    ledgerOnly:
        '{count, plural, one {{accounts} account doet niet mee: daarvan is alleen het saldo bekend.} other {{accounts} accounts doen niet mee: daarvan is alleen het saldo bekend.}}',
    loadFailed: 'De weekreview kon niet worden geladen',
    loadFailedDetail:
        'Een deel van je gegevens kon niet worden geladen, dus er wordt niets getoond.',
    missingFields: 'Nog nodig: {fields}',
    navigation: {
        label: 'Accounts in deze weekreview',
        next: 'Volgend account',
        position: '{position} van {total}',
        previous: 'Vorig account',
        select: 'Account',
        status: {
            incomplete: 'Nog niet compleet',
            'needs-fixes': 'Verbetering nodig',
            'not-updated': 'Geen nieuw saldo',
            ready: 'Klaar om op te slaan',
            recorded: 'Al opgeslagen',
        },
    },
    notUpdated:
        '{count, plural, one {{accounts} account heeft nog geen nieuw saldo. Het telt pas mee als je het bijwerkt.} other {{accounts} accounts hebben nog geen nieuw saldo. Ze tellen pas mee als je ze bijwerkt.}}',
    payout: {
        countDiffers:
            '{count, plural, =0 {Je hebt hier geen payouts vastgelegd.} one {Je hebt hier {count, number} payout vastgelegd.} other {Je hebt hier {count, number} payouts vastgelegd.}} Controleer dit aantal, of leg de payout vast op de pagina van het account.',
        newer: 'Je had een payout na het laatste saldo. Vul het saldo na die payout in.',
        sameDay:
            'Je had een payout op de dag van het laatste saldo. Vul het saldo na die payout in.',
        sameDayWarning:
            'Je had een payout op deze datum. Vul het saldo na die payout in.',
    },
    progress:
        '{recorded, number} van {total, number} opgeslagen{toDo, plural, =0 {{ready, plural, =0 {} other {, {ready, number} klaar}}} other {, {ready, plural, =0 {nog niets} other {{ready, number}}} klaar}}',
    recorded:
        '{count, plural, one {{snapshots} saldo opgeslagen} other {{snapshots} saldo’s opgeslagen}}.',
    recordUnchanged: 'Ongewijzigd opslaan',
    refreshFailed: 'Vernieuwen is niet gelukt',
    refreshFailedDetail:
        'Wat je ziet, kan verouderd zijn. Wat je hebt ingevuld, blijft staan.',
    restarted:
        'Het account ging na het laatste saldo naar een andere fase of kreeg een reset. Voeg een nieuw saldo toe.',
    saveFailed: 'De weekreview kon niet worden opgeslagen',
    sizing: {
        assumptions: 'Payouts na dit saldo zijn ervan afgetrokken.',
        assumptionsTitle: 'Hoe dit is berekend',
        change: '{amount} vergeleken met vorige week',
        notReady: {
            'new-balance-needed':
                'Nog niet bekend: dit saldo is van voor een payout, een reset of een nieuwe fase.',
            'no-eval-advice': 'Niet beschikbaar: dit plan heeft geen eval.',
            'not-modeled': 'Nog niet bekend: vul de velden hierboven in.',
            'reconstruction-failed':
                'Niet bekend: uit dit saldo was geen risico te berekenen.',
            'rules-changed':
                'Niet bekend: de regels van het plan zijn veranderd. Bekijk ze eerst op de pagina van dit account.',
            stale: 'Niet bekend: het saldo van {date} is te oud. Een eval of live account heeft het saldo van de laatste handelsdag nodig.',
        },
        ownRules: 'Uit je regelboek. Anders dan de standaardregels: {rules}.',
        standardRules: 'Uit je regelboek, met de standaardregels.',
        title: 'Risico per trade',
        unchanged: 'Hetzelfde als vorige week',
    },
    skipped:
        '{count, plural, one {{accounts} account} other {{accounts} accounts}} overgeslagen.',
    stillFrom: 'Nog van {date}.',
    storedUnder:
        'Je had een payout na deze week, dus dit saldo wordt opgeslagen voor {date}. Vul het saldo van die dag in.',
    submit: 'Deze week opslaan',
    unchangedSince: 'Ongewijzigd sinds {date}',
    violations: {
        alreadyLogged:
            'Je hebt voor deze beslissing al een overtreding toegevoegd.',
        cost: '(kosten {amount})',
        log: 'Overtreding toevoegen',
        logFor: 'Overtreding toevoegen voor {account}',
        none: 'Geen overtredingen van {from} tot en met {to}.',
        period: 'Overtredingen van {from} tot en met {to}:',
    },
};
