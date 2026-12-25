import { type roundsPageMessages } from '~/lib/i18n/messages/en/propAccountPages/rounds';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchRoundsPageMessages: Translated<typeof roundsPageMessages> = {
    addAccount: 'Account toevoegen',
    bankrollConsequence:
        'Optie B gebruikt het budget van optie A tot je bankroll is geladen.',
    bankrollLoadFailed: 'Je bankroll kon niet worden geladen',
    byFirm: {
        columns: {
            closed: 'Gesloten',
            firm: 'Firm',
            meanMultiple: 'Gemiddeld rendement tot nu toe',
            rounds: 'Rondes',
            sharePositive: 'Rondes met winst',
        },
        info: 'Alleen gesloten rondes tellen mee, elk met het rendement tot nu toe. Accounts in een gesloten ronde kunnen nog actief zijn en later uitbetalen.',
        sharePositive: '{share} van {sampleSize}',
        sharePositiveWithInterval:
            '{share} van {sampleSize} (tussen {lower} en {upper})',
        spread: '{worst} tot {best}',
        title: 'Rondes per firm',
        withoutFirm:
            '{rounds, select, 1 {1 ronde} other {{rounds} rondes}} zonder firm, niet in deze tabel',
    },
    close: {
        action: 'Ronde sluiten',
        closed: '{name} gesloten.',
        date: 'Einddatum',
        description:
            'De accounts blijven erin. Je kunt geen accounts meer toevoegen en de ronde niet meer openen.',
        title: '“{name}” sluiten?',
        tooEarly: 'Kies {date} of later, op die dag begint de ronde.',
    },
    delete: {
        deleted: '{name} verwijderd.',
        description:
            '{count, plural, =0 {De ronde heeft geen accounts.} one {Het account blijft, maar zit niet meer in een ronde.} other {De {accounts} accounts blijven, maar zitten niet meer in een ronde.}} Je kunt dit niet ongedaan maken.',
        title: '“{name}” verwijderen?',
    },
    form: {
        accounts: 'Accounts',
        accountsClosed:
            'Deze ronde is gesloten. Je kunt accounts eruit halen, maar niet toevoegen.',
        accountsHint:
            'Accounts die al in een andere ronde zitten, staan er niet bij.',
        add: 'Ronde toevoegen',
        budget: 'Budget',
        chooseFirm: 'Kies een firm',
        couldNotSave: 'Opslaan is niet gelukt',
        created: '{name} toegevoegd.',
        edit: 'Ronde bewerken',
        firm: 'Firm',
        name: 'Naam',
        noAccounts: 'Geen accounts om uit te kiezen.',
        openedOn: 'Startdatum',
        overrideBudget: 'Meer dan het budget toestaan',
        overrideBudgetHint:
            'Het budget is op. Zet dit aan om toch accounts toe te voegen.',
        purchasedOn: 'Gekocht op {date}',
        save: 'Opslaan',
        saved: '{name} opgeslagen.',
    },
    lead: 'Een ronde is een groep accounts die je samen koopt met één budget.',
    loadFailed: 'Je rondes konden niet worden geladen',
    missing: {
        closedRound:
            'Nog geen gesloten ronde bij deze firm heeft een resultaat.',
        spend: 'In deze ronde is niets uitgegeven.',
    },
    nextRound: {
        basis: 'Na {round} ({plan}), met een winstpercentage van {winRate} en {rr}:1.',
        basisWithPassRate:
            'Na {round} ({plan}), met een winstpercentage van {winRate} en {rr}:1. Je slaagde in {passRate} van {attempts}.',
        budget: 'Budget',
        computeFailed: 'De volgende ronde kon niet worden berekend',
        endedAttempts: 'Je eigen pogingen op dit plan: {sample}.',
        leftOut:
            '{count, plural, one {Eén account heeft} other {Sommige accounts hebben}} geen plan, of een plan dat niet meer bestaat, en {count, plural, one {telt} other {tellen}} niet mee: {accounts}.',
        medianMonthlyNet: 'Netto per maand',
        noRecommendation:
            'Geen aanbeveling: de optie waar je klaar voor bent, levert geen geld op.',
        optionA: 'Optie A: nog een keer hetzelfde budget',
        optionB: 'Optie B: het budget en je payouts',
        pathRuin: 'Kans dat het geld opraakt',
        rebuyLagAssumed:
            'Een verloren account wordt dezelfde dag vervangen, omdat je er op dit plan nog geen hebt vervangen.',
        rebuyLagMeasured:
            'Dagen tot een nieuw account: {days}, uit {samples} van jezelf.',
        recommended: 'Aanbevolen',
        roundNetNegative: 'Kans op verlies',
        scaleGateNotMet: 'Niet klaar voor grotere accounts',
        thresholdsNotSet: 'Niet ingevuld',
        title: 'Volgende ronde',
    },
    rounds: {
        budgetOf: '{spent} van {budget}',
        budgetSpent: '{spent}, geen budget',
        chanceBasis:
            '{count, plural, one {{attempts} poging} other {{attempts} pogingen}}',
        chanceBasisWithEstimate:
            '{count, plural, one {{attempts} poging} other {{attempts} pogingen}}, snelle schatting {estimate}',
        chanceKnown:
            'De kans op verlies komt uit {draws} trekkingen uit je eigen beëindigde pogingen.',
        chanceMissing: 'Kans op verlies nog niet bekend: {reason}.',
        closedOn: 'Gesloten {date}',
        columns: {
            budget: 'Uitgegeven',
            chance: 'Kans op verlies',
            inProgress: 'Actief',
            label: 'Naam',
            net: 'Netto',
            payouts: 'Payouts',
            started: 'Gestart',
            status: 'Status',
            toDateMultiple: 'Rendement tot nu toe',
        },
        cycleDays: '{count, plural, one {{days} dag} other {{days} dagen}}',
        emptyDescription:
            'Zet accounts die je samen koopt in een ronde en zie wat ze kosten en opleveren.',
        emptyTitle: 'Nog geen rondes',
        emptyWithoutAccounts:
            'Voeg je eerste account toe. Daarna kun je accounts groeperen die je samen hebt gekocht.',
        endedMultiple: 'Beëindigd {multiple}',
        inDays: 'in {days}',
        infoCycle:
            'De dagen onder een rendement lopen van de eerste kosten tot de laatste payout van een gesloten ronde.',
        infoReturn:
            'Rendement tot nu toe: payouts voor elke uitgegeven dollar, dus 1× betekent dat je je geld terug hebt. “Beëindigd” telt alleen de accounts die verloren of gesloten zijn.',
        table: 'Rondes',
        title: 'Je rondes',
    },
    suggestions: {
        accept: 'Deze ronde toevoegen',
        description:
            'Deze accounts heb je samen gekocht, maar ze zitten niet in een ronde.',
        purchasedBetween:
            '{accounts, select, 1 {1 account} other {{accounts} accounts}} gekocht {range}',
        purchasedOn:
            '{accounts, select, 1 {1 account} other {{accounts} accounts}} gekocht op {date}',
        title: 'Suggesties',
    },
};
