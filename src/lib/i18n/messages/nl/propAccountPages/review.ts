import { type reviewPageMessages } from '~/lib/i18n/messages/en/propAccountPages/review';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchReviewPageMessages: Translated<typeof reviewPageMessages> = {
    accept: 'Deze omvang overnemen in het beslissingenlog',
    adherence: {
        description: 'Review per {date}.',
        info: 'Gebaseerd op de laatste beslissing per account, ongeacht de datum. Gevolgd betekent dat het werkelijke risico hoogstens {step} van het geaccepteerde risico afwijkt ({note}), dezelfde regel als in het overzicht.',
        notRecorded:
            '{count, plural, one {Bij {decisions} beslissing is geen werkelijk risico vastgelegd} other {Bij {decisions} beslissingen is geen werkelijk risico vastgelegd}}; leg het vast in het beslissingenlog op de accountpagina.',
        rate: 'Naleving: {rate} ({followed} van de {measured} laatste beslissingen met een vastgelegd werkelijk risico gevolgd)',
        rateMissing:
            'Naleving: bij nog geen enkele beslissing is een werkelijk risico vastgelegd',
        title: 'Naleving',
    },
    alreadyRecorded: 'Al vastgelegd voor {date}',
    eitherField: '{first} of {second}',
    emptyAction: 'Account toevoegen',
    emptyDescription:
        'De review omvat actieve accounts met een gemodelleerd plan.',
    emptyTitle: 'Geen account om te reviewen',
    lastDecision: {
        accepted: '(geaccepteerd {accepted})',
        acceptedAndActual: '(geaccepteerd {accepted}, werkelijk {actual})',
        adherence: {
            followed: 'gevolgd',
            'not-followed': 'niet gevolgd',
            'not-recorded': 'werkelijk risico niet vastgelegd',
        },
        line: 'Laatste beslissing op {date}: {adherence}',
        lineBelow:
            'Laatste beslissing op {date}: {adherence} (met minder dan het geaccepteerde risico gehandeld)',
    },
    lead: 'Voer voor elk actief account de snapshot van deze week in, zie wat er sinds vorige week aan de omvang is veranderd en neem omvangen over in het beslissingenlog.',
    ledgerOnly:
        '{count, plural, =0 {Kasboekaccounts horen niet bij} one {{accounts} kasboekaccount valt buiten} other {{accounts} kasboekaccounts vallen buiten}} deze review. Ze hebben alleen een saldo, dus er is geen plan om een omvang op te baseren.',
    loadFailed: 'De weekreview kon niet worden geladen',
    loadFailedDetail:
        'De review heeft je accounts, hun fase op de reviewdatum, de laatste snapshots, de laatste beslissingen, de overtredingen en je regelboek samen nodig. Bij onvolledige gegevens wordt de review niet getoond, zodat geen nalevingspercentage of omvangwijziging op ontbrekende gegevens berust. Herlaad de pagina om het opnieuw te proberen.',
    metaDescription:
        'Voer voor elk actief account de snapshot van deze week in, met controles op aannemelijkheid, de verandering in omvang sinds vorige week en geaccepteerde omvangen in het beslissingenlog.',
    metaTitle: 'Weekreview',
    missingFields: 'Nodig: {fields}',
    navigation: {
        label: 'Accounts in deze review',
        next: 'Volgend account',
        position: '{position} van {total}',
        previous: 'Vorig account',
        select: 'Account om te reviewen',
        status: {
            'needs-fixes': 'Aanpassen nodig',
            'not-updated': 'Niet bijgewerkt',
            ready: 'Klaar om vast te leggen',
            recorded: 'Al vastgelegd',
        },
    },
    nothingToRecord:
        'Niets om deze week vast te leggen: voer een snapshot in voor een account',
    nothingToRecordUnchanged:
        'Niets om deze week vast te leggen: voer een snapshot in voor een account of vink {option} aan',
    notUpdated:
        '{count, plural, one {{accounts} account niet bijgewerkt: het telt niet mee} other {{accounts} accounts niet bijgewerkt: ze tellen niet mee}} in de snapshots en beslissingen van deze review, tenzij je een snapshot invoert.',
    notUpdatedUnchanged:
        '{count, plural, one {{accounts} account niet bijgewerkt: het telt niet mee} other {{accounts} accounts niet bijgewerkt: ze tellen niet mee}} in de snapshots en beslissingen van deze review, tenzij je een snapshot invoert of {option} aanvinkt.',
    ready: '{count, plural, one {{ready} van {total} account} other {{ready} van {total} accounts}} klaar om vast te leggen',
    recorded:
        '{count, plural, one {{snapshots} snapshot vastgelegd} other {{snapshots} snapshots vastgelegd}}',
    recordUnchanged: 'Ongewijzigd vastleggen',
    refreshFailed: 'Vernieuwen is niet gelukt',
    refreshFailedDetail:
        'Sommige gegevens konden niet opnieuw worden geladen, dus wat je ziet kan verouderd zijn. Je invoer blijft bewaard. Herlaad de pagina om het opnieuw te proberen.',
    saveFailed: 'Deze review kon niet worden opgeslagen',
    sizing: {
        assumptions:
            'Gaat ervan uit dat er geen payout openstaat en controleert de live-triggers en gewijzigde planregels niet.',
        assumptionsTitle: 'Aannames bij de omvang',
        change: '({amount} t.o.v. vorige week)',
        headline: 'Risico per trade volgens {rule}',
        notReady: {
            'no-eval-advice':
                'Geen evaladvies bij een plan dat direct funded is',
            'not-modeled':
                'Vul de invoer hierboven aan om de omvang te bepalen',
            'reconstruction-failed':
                'De omvang voor dit account kon niet uit de invoer worden bepaald',
            stale: 'Verouderd; geen bedrag voorgesteld',
        },
    },
    skipped:
        '{count, plural, one {{accounts} account} other {{accounts} accounts}} overgeslagen',
    submit: 'Review van deze week indienen',
    title: 'Weekreview',
    unchangedSince: 'Ongewijzigd sinds {date}',
    violations: {
        alreadyLogged: 'Voor deze beslissing is al een overtreding vastgelegd.',
        cost: '(kosten {amount})',
        log: 'Overtreding vastleggen',
        logFor: 'Overtreding vastleggen voor {account}',
        none: 'Geen overtredingen vastgelegd van {from} tot en met {to}.',
        period: 'Overtredingen van {from} tot en met {to}:',
    },
};
