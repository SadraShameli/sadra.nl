import { type copyGroupsPageMessages } from '~/lib/i18n/messages/en/propAccountPages/copyGroups';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchCopyGroupsPageMessages: Translated<
    typeof copyGroupsPageMessages
> = {
    accountsLoadFailed: 'Je accounts konden niet worden geladen',
    archived: 'Gearchiveerd',
    conflict: {
        explanation:
            '{candidate} zit in de fase {stage}, maar {group} heeft al leden in een andere fase: {members}. Alle leden van een groep moeten in dezelfde fase zitten, ook inactieve en gearchiveerde leden. Haal die leden eerst weg, of voeg {candidate} toe aan een groep met accounts in de fase {stage}.',
        member: '{label} ({stage})',
        memberWithState: '{label} ({stage}, {state})',
        thisAccount: 'Dit account',
        title: '{account} kan niet bij {group}',
    },
    create: {
        created: '{name} aangemaakt',
        form: 'Een copy group aanmaken',
        name: 'Naam van de groep',
        submit: 'Groep aanmaken',
    },
    delete: {
        button: '{name} verwijderen',
        confirm: 'Groep verwijderen',
        deleted: '{name} verwijderd',
        description:
            '{count, plural, =0 {De groep heeft geen leden.} one {Het {members} lid verlaat de groep en blijft bestaan als account.} other {De {members} leden verlaten de groep en blijven bestaan als account.}} Verder wordt er niets verwijderd.',
        title: 'De copy group “{name}” verwijderen?',
    },
    emptyDescription:
        'Maak hierboven een groep aan en voeg de accounts toe die je copier samen handelt.',
    emptyTitle: 'Nog geen copy groups',
    lead: 'Accounts die je samen handelt via een trade copier. Alle leden van een groep moeten in dezelfde fase zitten, ook inactieve en gearchiveerde leden. De omvang van de actieve leden wordt samen bepaald, als één gecorreleerde positie.',
    loadFailed: 'Je copy groups konden niet worden geladen',
    loading: 'Je copy groups worden geladen',
    members: {
        accountToAdd: 'Account om aan {group} toe te voegen',
        add: 'Toevoegen',
        addForm: 'Een account aan {group} toevoegen',
        addTo: 'Aan {group} toevoegen',
        choose: 'Kies een account',
        chooseRequired: 'Kies een account om toe te voegen.',
        inactive: 'Inactieve of gearchiveerde leden.',
        inactiveInfo:
            'Ze tellen niet mee voor de omvang van de groep, maar wel als de fase van een nieuw lid wordt gecontroleerd.',
        inactiveTitle: 'Inactieve of gearchiveerde leden',
        option: '{label} ({stage}, {firm})',
        removeFrom: 'Uit {group} halen',
    },
    metaDescription:
        'Groepeer de prop-accounts die je trade copier samen handelt, met één fase per groep.',
    metaTitle: 'Copy groups',
    mixedStages: {
        detail: '{summary}. {roster}. Voor de omvang van de groep moeten alle actieve leden in dezelfde fase zitten. Bepaal welke fase deze groep handelt, haal de andere accounts nu van de copier en haal ze daarna uit de groep. Kopieer niet één omvang over meerdere fasen: elke fase heeft een eigen regel voor de omvang, dus één omvang voor accounts in de fasen {stages} is voor minstens één daarvan verkeerd.',
        title: 'Verschillende fasen',
    },
    rename: {
        button: 'Naam van {name} wijzigen',
        cancel: 'Annuleren',
        label: 'Nieuwe naam voor {name}',
        save: 'Naam opslaan',
    },
    simulation: {
        changed:
            'De groep is gewijzigd sinds de laatste simulatie. Voer die opnieuw uit voor actuele cijfers.',
        failed: 'De simulatie kon niet worden uitgevoerd',
        figure: {
            'all-bust-same-day': {
                label: 'Alle accounts gaan op dezelfde dag verloren',
                note: 'Het aandeel simulaties waarin alle accounts samen op één dag verloren gaan: het gekopieerde verlies dat de hele groep in één keer uitschakelt.',
            },
            'any-bust': {
                label: 'Minstens één account gaat verloren',
                note: 'Het aandeel simulaties waarin een account van de groep binnen de horizon verloren gaat.',
            },
            'days-to-first-bust': {
                label: 'Dagen tot het eerste verloren account',
                note: 'Alleen geteld in simulaties waarin minstens één account verloren gaat.',
            },
            'horizon-credit': {
                label: 'Credit aan het einde van de horizon (geen cash)',
                note: 'Wat de accounts die aan het einde van de horizon nog leven kunnen aanvragen, met één begrensde aanvraag per account. Dit staat los van de cash hierboven: het is geen ontvangen cash.',
            },
            'realized-payout': {
                label: 'Payouts die de groep ontvangt',
                note: 'De verwachte ontvangen cash na de winstverdeling, opgeteld over alle accounts en {days} dagen.',
            },
            'reset-fees': {
                label: 'Kosten van funded resets',
                note: 'De verwachte kosten om accounts te resetten die hun drawdown raken, opgeteld over de groep.',
            },
        },
        heading: 'Gecorreleerd verliesrisico en payouts',
        leftOut:
            'Weggelaten omdat hun omvang niet kon worden bepaald: {accounts}.',
        method: 'Elke kopie handelt met {risk} per trade, geplaatst binnen de regels van het eigen plan, over een funded horizon van {days} dagen en {trials} simulaties. De accounts nemen dezelfde trades, met steeds dezelfde winsten en verliezen, dus accounts met verschillende plannen gaan samen verloren als één verlies door hun verschillende cushions heen gaat.',
        noBust: 'In geen enkele simulatie ging een account verloren',
        noSize: 'De groep heeft nog geen gedocumenteerde omvang om mee te simuleren.',
        notSimulated: 'Niet gesimuleerd',
        notSimulatedReason: 'Niet gesimuleerd: {reason}',
        run: 'Groep simuleren',
        runAgain: 'Opnieuw uitvoeren',
    },
    sizing: {
        belowOneContract:
            'Eén contract bij deze stop riskeert meer dan de toegestane omvang voor {accounts}.',
        contracts: 'Contracten per kopie',
        contractsCaption: '{risk} risico per stuk bij deze stop',
        countBlock: 'Samen aanvragen vanaf {accounts}: {reason}.',
        divergence:
            '{account} zou trade {trade} op {ownRisk} zetten, boven de {groupRisk} van de groep (de groep neemt de kleinste)',
        enterBalance:
            'Voer het saldo van vandaag in voor {account} om de omvang van de groep te zien.',
        exposureInfo:
            'Gezamenlijke blootstelling: de som van de eigen gedocumenteerde rung van elk account. Dit is een bovengrens voor het slechtste geval van de groep, omdat de gedeelde omvang nooit groter is dan die van een van de leden.',
        failed: 'Omvang en blootstelling konden niet worden gecontroleerd',
        groupSize: 'Gedocumenteerde omvang voor elke kopie',
        groupSizeCaption: 'Bepaald door {accounts} op {date}',
        label: 'Omvang voor {group}',
        ladderLabel: 'Gedocumenteerde ladder voor {group}',
        leftOut:
            '{count, plural, one {{members} lid} other {{members} leden}} niet meegerekend: {accounts}.',
        liveTriggersEnforced:
            'De omvang van de groep houdt rekening met de geverifieerde live-triggers van de firm van elk lid.',
        liveTriggersNotChecked:
            'Live-triggers niet gecontroleerd: de regels waarmee de firms van deze groep een account live zetten zijn hier niet allemaal geverifieerd, of het aantal payouts bij de firm is onbekend. Bij deze omvang kan de firm een account dus live zetten.',
        loading: 'Omvang en blootstelling worden nog geladen.',
        maxDailyLoss: 'Dagverlies in het slechtste geval',
        noCushion: 'Geen cushionruimte over voor {accounts}.',
        noGroupSize:
            'Geen enkele rung past vandaag in de ruimte van de groep, dus de groep heeft geen omvang.',
        payoutCountConcurrent:
            'Hierbij tellen de leden die klaar zijn om een payout aan te vragen, zonder openstaande aanvraag, alsof ze samen aanvragen.',
        payoutCountNotChecked:
            'Payoutlimiet van de firm niet gecontroleerd: het aantal uitbetaalde payouts bij de firm is onbekend voor deze groep, dus er is niet gecontroleerd of de leden met een gezamenlijke aanvraag de geverifieerde limiet van de firm bereiken.',
        refreshConsequence:
            'De getoonde omvang en blootstelling kunnen verouderd zijn.',
        refreshFailed: 'Omvang en blootstelling konden niet worden vernieuwd',
        refused: 'De omvang van de groep is bij deze stop niet te plaatsen',
        refusedDetail: 'Die is kleiner dan één contract, dat {risk} riskeert.',
        shareOfCushion: '{share} van de gezamenlijke cushion',
        source: 'Bron: {sources}.',
        staleTitle:
            'Het saldo van {account} is van {date}, te oud om de omvang op te baseren',
        stateUnknown: 'de stand van het account kon niet worden gecontroleerd',
        unsizedTitle: 'De omvang voor {account} kon niet worden bepaald',
    },
    stagesAndFirms: '{stages}. Firms: {firms}',
    terms: {
        dailyCeiling: 'Winstplafond per dag: {amount}.',
        dailyTrigger: 'Stoptrigger per dag: {amount}.',
        maxTrades:
            'Hoogstens {count, plural, one {{trades} trade} other {{trades} trades}} per dag.',
        profitCeiling: 'Winstplafond vandaag: {amount}. {constraint}',
        stopRule: {
            afterLosses:
                'Stopregel: stop na {count, plural, one {{losses} verlies} other {{losses} verliezen}}.',
            afterTarget: 'Stopregel: stop na {amount} winst.',
            dayGreen: 'Stopregel: stop zodra de dag groen is.',
            firstWin: 'Stopregel: stop na de eerste winst.',
            none: 'Stopregel: geen.',
        },
    },
    title: 'Copy groups',
    unassignedEmpty: 'Elk actief account zit in een groep.',
    unassignedTitle: 'Accounts zonder groep',
};
