import { type roundsPageMessages } from '~/lib/i18n/messages/en/propAccountPages/rounds';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchRoundsPageMessages: Translated<typeof roundsPageMessages> = {
    bankrollConsequence:
        'Optie B gebruikt het budget van optie A tot je bankroll is geladen.',
    bankrollLoadFailed: 'Je bankroll kon niet worden geladen',
    byFirm: {
        columns: {
            closed: 'Gesloten',
            firm: 'Firm',
            maxMultiple: 'Beste rendement tot nu toe',
            meanMultiple: 'Gemiddeld rendement tot nu toe',
            minMultiple: 'Slechtste rendement tot nu toe',
            rounds: 'Rondes',
            sample: 'Resultaten',
            sharePositive: 'Rondes met winst',
        },
        info: 'Alleen gesloten rondes tellen mee, elk met het rendement tot nu toe. Accounts in een gesloten ronde kunnen nog actief zijn en later uitbetalen.',
        sharePositive: '{share} van {sampleSize}',
        sharePositiveWithInterval:
            '{share} van {sampleSize} (tussen {lower} en {upper})',
        title: 'Rondes per firm',
        withoutFirm:
            '{rounds, select, 1 {1 ronde} other {{rounds} rondes}} zonder firm, niet in deze tabel',
    },
    form: {
        assignFailed:
            'De ronde is toegevoegd, maar één account kon er niet in: {reason}',
        budget: 'Budget (optioneel)',
        budgetHint: 'Laat leeg als je geen budget hebt.',
        chooseFirm: 'Kies een firm',
        couldNotSave: 'Opslaan is niet gelukt',
        created: '{label} toegevoegd.',
        firm: 'Firm',
        label: 'Naam',
        name: 'Ronde toevoegen',
        openedOn: 'Startdatum',
        submit: 'Ronde toevoegen',
        title: 'Ronde toevoegen',
    },
    lead: 'Een ronde is een groep accounts die je samen koopt met één budget.',
    loadFailed: 'Je rondes konden niet worden geladen',
    metaDescription:
        'Een ronde is een groep accounts die je samen koopt met één budget.',
    metaTitle: 'Rondes',
    missing: {
        closedRound:
            'Nog geen gesloten ronde bij deze firm heeft een resultaat.',
        cycle: 'Nog geen payout in deze ronde.',
        endedAccount: 'Nog geen account van deze ronde is afgelopen.',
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
            '{count, plural, one {Eén account heeft} other {Sommige accounts hebben}} een ander plan en {count, plural, one {telt} other {tellen}} niet mee: {accounts}.',
        medianMonthlyNet: 'Netto per maand',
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
        budgetSpent: '{spent} uitgegeven, geen budget',
        closedForm: 'Snelle schatting: {chance}',
        columns: {
            budget: 'Budget',
            cycle: 'Cyclus',
            firm: 'Firm',
            inProgress: 'Actieve accounts',
            label: 'Naam',
            likeThisNetNegative: 'Kans op verlies',
            net: 'Netto',
            payouts: 'Payouts',
            realizedMultiple: 'Rendement van beëindigde accounts',
            status: 'Status',
            toDateMultiple: 'Rendement tot nu toe',
        },
        cycleDays: '{count, plural, one {{days} dag} other {{days} dagen}}',
        emptyDescription: 'Voeg een ronde toe of gebruik een suggestie.',
        emptyTitle: 'Nog geen rondes',
        inProgress: '{accounts} actief',
        likeThis:
            '{chance} ({count, plural, one {{attempts} poging} other {{attempts} pogingen}}, {resamples} trekkingen)',
        noneInProgress: 'Geen',
        table: 'Rondes',
        title: 'Je rondes',
    },
    suggestions: {
        description:
            'Deze accounts heb je samen gekocht, maar ze zitten niet in een ronde.',
        prefill: 'Deze ronde toevoegen',
        purchasedBetween:
            '{accounts, select, 1 {1 account} other {{accounts} accounts}} gekocht {range}',
        purchasedOn:
            '{accounts, select, 1 {1 account} other {{accounts} accounts}} gekocht op {date}',
        title: 'Suggesties',
    },
    title: 'Rondes',
};
