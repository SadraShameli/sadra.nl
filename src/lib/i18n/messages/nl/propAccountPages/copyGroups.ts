import { type copyGroupsPageMessages } from '~/lib/i18n/messages/en/propAccountPages/copyGroups';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchCopyGroupsPageMessages: Translated<
    typeof copyGroupsPageMessages
> = {
    accountsLoadFailed: 'Je accounts konden niet worden geladen',
    addAccount: 'Account toevoegen',
    archived: 'Gearchiveerd',
    create: {
        created: '{name} toegevoegd.',
        submit: 'Copy group toevoegen',
    },
    delete: {
        button: '{name} verwijderen',
        confirm: 'Verwijderen',
        deleted: '{name} verwijderd.',
        description:
            '{count, plural, =0 {De groep is leeg.} one {Het {members} account blijft bestaan.} other {De {members} accounts blijven bestaan.}} Alleen de groep wordt verwijderd.',
        title: '“{name}” verwijderen?',
    },
    emptyDescription:
        'Voeg een groep toe voor de accounts die je trade copier samen handelt.',
    emptyTitle: 'Nog geen copy groups',
    emptyWithoutAccounts:
        'Voeg eerst je accounts toe. Daarna zet je de accounts die samen handelen in een groep.',
    lead: 'Accounts die dezelfde trades nemen via een trade copier.',
    loadFailed: 'Je copy groups konden niet worden geladen',
    members: {
        account: 'Account',
        addAccountToGroup: '{account} aan een groep toevoegen',
        addAccountToNewGroup: 'Copy group met {account} toevoegen',
        addTo: 'Account aan {group} toevoegen',
        addToGroup: 'Aan een groep toevoegen',
        addToNewGroup: 'Copy group met dit account toevoegen',
        choose: 'Kies een account',
        chooseGroup: 'Kies een groep',
        group: 'Groep',
        inactive: 'Inactieve of gearchiveerde accounts',
        inactiveInfo:
            'Ze tellen niet mee voor de grootte van de groep, maar ze moeten wel in dezelfde fase zitten.',
        option: '{label} ({firm})',
        removeFrom: 'Uit {group} halen',
    },
    mixedStages: {
        detail: '{summary}. {roster}. Accounts in verschillende fases ({stages}) hebben een andere grootte nodig, dus houd één fase in deze groep en haal de andere nu van de copier.',
        title: 'Accounts in verschillende fases',
    },
    name: 'Naam van de groep',
    rename: {
        button: '{name} bewerken',
        save: 'Opslaan',
    },
    simulation: {
        changed: 'De groep is gewijzigd. Voer de simulatie opnieuw uit.',
        failed: 'De simulatie kon niet worden uitgevoerd',
        figure: {
            'all-bust-same-day': {
                label: 'Alle accounts op dezelfde dag verloren',
                note: 'Hoe vaak één slechte dag je de hele groep kost.',
            },
            'any-bust': {
                label: 'Minstens één account verloren',
                note: 'Hoe vaak één of meer accounts van de groep verloren gaan.',
            },
            'days-to-first-bust': {
                label: 'Dagen tot het eerste account verloren is',
                note: 'Alleen simulaties waarin een account verloren gaat.',
            },
            'horizon-credit': {
                label: 'Nog aan te vragen aan het einde',
                note: 'Wat de overgebleven accounts nog kunnen uitbetalen. Dit heb je niet ontvangen.',
            },
            'realized-payout': {
                label: 'Payouts in {days} dagen',
                note: 'Wat je ontvangt, alle accounts samen.',
            },
            'reset-fees': {
                label: 'Kosten van funded resets',
                note: 'Wat resets van funded accounts kosten, alle accounts samen.',
            },
        },
        heading: 'Als alle accounts samen verliezen',
        leftOut:
            'Niet meegerekend, omdat er geen grootte te berekenen was: {accounts}.',
        margin: 'Marge ± {margin}',
        method: 'De accounts winnen en verliezen samen. Elk account riskeert {risk} per trade, {days} dagen lang, in {trials} simulaties.',
        noBust: 'In geen enkele simulatie ging een account verloren',
        noSize: 'Deze groep heeft nog geen grootte.',
        notSimulated: 'Niet gesimuleerd',
        notSimulatedReason: 'Niet gesimuleerd: {reason}',
        run: 'Groep simuleren',
        runAgain: 'Opnieuw simuleren',
        running: 'Simuleren…',
    },
    sizing: {
        allAccounts: 'Alle accounts samen',
        appearsOnceLoaded: 'De grootte van de groep verschijnt hier.',
        balanceDate: 'Saldo van {date}',
        belowOneContract:
            'Eén contract bij deze stop riskeert meer dan {accounts} mag nemen.',
        contracts: 'Contracten per account',
        contractsCaption: '{risk} per contract bij deze stop',
        contractsHint: 'Vul je stop in om te zien hoeveel contracten passen.',
        contractsTitle: 'Contracten voor je stop',
        countBlock: 'Samen een payout aanvragen voor {accounts}: {reason}.',
        decidedBy: 'Dat is nu {accounts}.',
        divergence:
            '{account} kan {ownRisk} nemen op trade {trade}, maar de groep neemt het laagste bedrag: {groupRisk}',
        exposureInfo:
            'Het meeste dat de groep op één dag kan verliezen, alle accounts samen.',
        failed: 'De grootte kon niet worden gecontroleerd',
        groupSize: 'Risico per trade voor elk account',
        label: 'Grootte van {group}',
        ladderLabel: 'Risico per trade voor {group}',
        leftOut:
            '{count, plural, one {{members} account} other {{members} accounts}} niet meegerekend: {accounts}.',
        liveTriggersEnforced:
            'Telt de bekende regels mee voor wanneer de firm een account live zet.',
        liveTriggersNotChecked:
            'Niet alle regels voor live gaan zijn hier bekend, dus controleer zelf of een payout een account live zet.',
        loading: 'De grootte van de groep wordt nog geladen.',
        lowestDecides:
            'Elk account neemt dezelfde trade, dus het account dat het minste mag riskeren bepaalt het.',
        maxDailyLoss: 'Meeste dat je op een dag kunt verliezen',
        memberStop: '{account}: {reason}',
        more: 'Trades, contracten en simulatie',
        notCalculated: 'Niet berekend',
        payoutCountConcurrent:
            'Dit telt alle accounts die klaar zijn voor een payout alsof ze samen aanvragen.',
        payoutCountNotChecked:
            'Het aantal payouts bij deze firm is onbekend, dus de payoutlimiet is niet gecontroleerd.',
        perAccount: 'Trades per account',
        refused: 'Er past geen positie bij deze stop',
        refusedDetail: 'Eén contract riskeert al {risk}.',
        shareOfCushion: 'Dat is {share} van de buffer van alle accounts.',
        shortLadder:
            'De tabel gaat uit van een verlies op elke trade. Na {count, plural, one {{count, number} verlies} other {{count, number} verliezen}} op rij is er die dag geen volgende trade.',
        staleBalance: 'Saldo van {date}, te oud',
        staleReason:
            'Een eval of live account heeft het saldo van de laatste handelsdag nodig.',
        staleShort: 'Saldo te oud',
        stateUnknown: 'het account kon niet worden gecontroleerd',
    },
    summary:
        '{stage, select, eval {{count, plural, one {{count, number} account} other {{count, number} accounts}} in evaluatie} funded {{count, plural, one {{count, number} funded account} other {{count, number} funded accounts}}} other {{count, plural, one {{count, number} live account} other {{count, number} live accounts}}}}',
    terms: {
        dailyCeiling: 'Stop bij {amount} winst op een dag.',
        dailyTrigger: 'Stop met handelen bij {amount} op een dag.',
        maxTrades:
            'Hoogstens {count, plural, one {{trades} trade} other {{trades} trades}} per dag.',
        profitCeiling: 'Hoogstens {amount} winst vandaag. {constraint}',
        stopRule: {
            afterLosses:
                'Stop na {count, plural, one {{losses} verlies} other {{losses} verliezen}}.',
            afterTarget: 'Stop bij {amount} winst.',
            dayGreen: 'Stop zodra de dag winst heeft.',
            firstWin: 'Stop na de eerste winst.',
            none: 'Geen regel om voor de dag te stoppen.',
        },
    },
    unassignedTitle: 'Accounts zonder groep',
};
