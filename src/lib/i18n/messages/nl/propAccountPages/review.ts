import { type reviewPageMessages } from '~/lib/i18n/messages/en/propAccountPages/review';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchReviewPageMessages: Translated<typeof reviewPageMessages> = {
    accept: 'Dit risico overnemen',
    adherence: {
        description: 'Tot en met {date}.',
        info: 'Gevolgd betekent dat je echte risico binnen {step} van het risico lag dat je had overgenomen ({note}).',
        notRecorded:
            '{count, plural, one {{decisions} beslissing heeft} other {{decisions} beslissingen hebben}} nog geen echt risico. Vul het in op de accountpagina.',
        rate: 'Je volgde {followed} van je {measured} laatste beslissingen ({rate})',
        rateMissing: 'Nog geen beslissing heeft een echt risico',
        title: 'Heb je het plan gevolgd?',
    },
    alreadyRecorded: 'Al vastgelegd voor {date}',
    eitherField: '{first} of {second}',
    emptyAction: 'Account toevoegen',
    emptyDescription: 'Voeg een account toe om je weekreview te beginnen.',
    emptyTitle: 'Geen accounts om na te lopen',
    fieldOnDate: '{field} op {date}',
    lastDecision: {
        accepted: '(overgenomen {accepted})',
        acceptedAndActual: '(overgenomen {accepted}, echt {actual})',
        adherence: {
            followed: 'gevolgd',
            'not-followed': 'niet gevolgd',
            'not-recorded': 'echt risico niet ingevuld',
        },
        line: 'Laatste beslissing op {date}: {adherence}',
        lineBelow:
            'Laatste beslissing op {date}: {adherence} (je riskeerde minder)',
    },
    lead: 'Vul de saldo’s van deze week in en zie je nieuwe risico per trade.',
    ledgerOnly:
        '{count, plural, =0 {Accounts met alleen een saldo staan niet} one {{accounts} account met alleen een saldo staat niet} other {{accounts} accounts met alleen een saldo staan niet}} in deze weekreview.',
    loadFailed: 'De weekreview kon niet worden geladen',
    loadFailedDetail:
        'Een deel van je gegevens kon niet worden geladen, dus er wordt niets getoond.',
    metaDescription:
        'Vul de saldo’s van deze week in en zie je nieuwe risico per trade.',
    metaTitle: 'Weekreview',
    missingFields: 'Nog nodig: {fields}',
    navigation: {
        label: 'Accounts in deze weekreview',
        next: 'Volgend account',
        position: '{position} van {total}',
        previous: 'Vorig account',
        select: 'Account',
        status: {
            'needs-fixes': 'Verbetering nodig',
            'not-updated': 'Geen nieuw saldo',
            ready: 'Klaar om op te slaan',
            recorded: 'Al opgeslagen',
        },
    },
    nothingToRecord: 'Vul voor minstens één account een saldo in',
    nothingToRecordUnchanged:
        'Vul voor minstens één account een saldo in of kies “{option}”',
    notUpdated:
        '{count, plural, one {{accounts} account heeft geen nieuw saldo en telt niet mee} other {{accounts} accounts hebben geen nieuw saldo en tellen niet mee}}.',
    notUpdatedUnchanged:
        '{count, plural, one {{accounts} account heeft geen nieuw saldo en telt niet mee} other {{accounts} accounts hebben geen nieuw saldo en tellen niet mee}}, tenzij je “{option}” kiest.',
    payout: {
        newer: 'Je had een payout na het laatste saldo. Vul het saldo na die payout in.',
        sameDay:
            'Je had een payout op de dag van het laatste saldo. Vul het saldo na die payout in.',
        sameDayWarning:
            'Je had een payout op deze datum. Vul het saldo na die payout in.',
    },
    progress:
        '{recorded, number} van {total, number} opgeslagen{ready, plural, =0 {} other {, {ready, number} klaar om op te slaan}}{toDo, plural, =0 {} other {, nog {toDo, number} te doen}}',
    recorded:
        '{count, plural, one {{snapshots} saldo opgeslagen} other {{snapshots} saldo’s opgeslagen}}.',
    recordUnchanged: 'Ongewijzigd opslaan',
    refreshFailed: 'Vernieuwen is niet gelukt',
    refreshFailedDetail:
        'Wat je ziet, kan verouderd zijn. Wat je hebt ingevuld, blijft staan.',
    saveFailed: 'De weekreview kon niet worden opgeslagen',
    sizing: {
        assumptions: 'Payouts na dit saldo zijn ervan afgetrokken.',
        assumptionsTitle: 'Hoe dit is berekend',
        change: '({amount} vergeleken met vorige week)',
        headline: 'Risico per trade volgens {rule}',
        notReady: {
            'new-balance-needed': 'Vul eerst het saldo na de payout in',
            'no-eval-advice': 'Dit plan heeft geen eval',
            'not-modeled': 'Vul eerst de velden hierboven aan',
            'reconstruction-failed':
                'Uit dit saldo was geen risico te berekenen',
            stale: 'Het saldo is te oud',
        },
    },
    skipped:
        '{count, plural, one {{accounts} account} other {{accounts} accounts}} overgeslagen.',
    storedUnder:
        'Je had een payout na deze week, dus dit saldo wordt opgeslagen voor {date}. Vul het saldo van die dag in.',
    submit: 'Deze week opslaan',
    title: 'Weekreview',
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
