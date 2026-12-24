import { type roundsPageMessages } from '~/lib/i18n/messages/en/propAccountPages/rounds';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchRoundsPageMessages: Translated<typeof roundsPageMessages> = {
    bankrollConsequence:
        'Optie B op de kaart "Volgende ronde" is begrensd op het budget van optie A tot je bankroll is geladen.',
    bankrollLoadFailed: 'Je beschikbare bankroll kon niet worden geladen',
    byFirm: {
        columns: {
            closed: 'Gesloten',
            firm: 'Firm',
            maxMultiple: 'Hoogste multiple',
            meanMultiple: 'Gemiddelde multiple',
            minMultiple: 'Laagste multiple',
            rounds: 'Rondes',
            sample: 'Data',
            sharePositive: 'Aandeel positief',
        },
        info: 'Multiples en het aandeel positief gebruiken alleen gesloten rondes; open rondes tellen mee bij Rondes, maar niet in de spreiding of de n daarvan.',
        sharePositive: '{share} (n = {sampleSize})',
        sharePositiveWithInterval:
            '{share} (95%-BI {lower} tot {upper}, n = {sampleSize})',
        title: 'Rondes per firm',
        withoutFirm: 'Rondes zonder firm: {rounds} (niet in deze tabel)',
    },
    form: {
        assignFailed:
            'De ronde is aangemaakt, maar één account kon er niet aan worden toegewezen: {reason}',
        budget: 'Budget (optioneel)',
        budgetHint: 'Laat leeg voor geen budget.',
        chooseFirm: 'Kies een firm',
        couldNotSave: 'Opslaan is niet gelukt',
        created: '{label} aangemaakt',
        firm: 'Firm',
        label: 'Label',
        name: 'Een ronde toevoegen',
        openedOn: 'Geopend op',
        submit: 'Ronde toevoegen',
        title: 'Nieuwe ronde',
    },
    lead: 'Verdeel je aankopen in rondes met een optioneel budget en zie per ronde de uitgaven, payouts en gerealiseerde multiple.',
    loadFailed: 'De pagina met rondes kon niet worden geladen',
    metaDescription:
        'Verdeel aankopen in rondes met een optioneel budget en zie per ronde de uitgaven, payouts en gerealiseerde multiple.',
    metaTitle: 'Rondes',
    missing: {
        closedRound:
            'Nog geen gesloten ronde bij deze firm heeft een multiple.',
        cycle: 'De ronde heeft nog geen payout om de cyclus af te sluiten.',
        endedAccount:
            'Nog geen account met uitgaven van deze ronde is geëindigd.',
        spend: 'In deze ronde is niets uitgegeven, dus er is geen multiple.',
    },
    nextRound: {
        basis: 'Na het sluiten van {round} ({plan}), gemodelleerd met een winstpercentage van {winRate} en {rr}:1.',
        basisWithPassRate:
            'Na het sluiten van {round} ({plan}), gemodelleerd met een winstpercentage van {winRate} en {rr}:1 (je gerealiseerde slagingspercentage is {passRate} over {attempts}).',
        budget: 'Budget',
        computeFailed: 'De volgende ronde kon niet worden berekend',
        endedAttempts: 'Je beëindigde pogingen op dit plan: {sample}.',
        leftOut:
            'Deze ronde heeft ook {count, plural, one {een lid waarvan niet is gecontroleerd of het plan overeenkomt} other {leden waarvan niet is gecontroleerd of het plan overeenkomt}}. De uitgaven en payouts daarvan zijn weggelaten: {accounts}.',
        medianMonthlyNet: 'Mediaan netto per maand (P50)',
        optionA: 'Optie A: herhalen met hetzelfde budget',
        optionB: 'Optie B: budget plus toegewezen payouts',
        pathRuin: 'Kans dat de bankroll opraakt',
        rebuyLagAssumed:
            'Wachttijd bij opnieuw kopen: aangenomen op nul, omdat er op dit plan nog geen vervanging is gemeten.',
        rebuyLagMeasured:
            'Wachttijd bij opnieuw kopen: {days} sessies op dit plan, gemeten uit {samples} van je vervangingen.',
        recommended: 'Aanbevolen',
        roundNetNegative: 'P(ronde netto negatief)',
        scaleGateNotMet: 'nog niet klaar om op te schalen',
        thresholdsNotSet: 'drempels niet ingesteld',
        title: 'Volgende ronde',
    },
    rounds: {
        budgetOf: '{spent} van {budget}',
        budgetSpent: '{spent} uitgegeven (geen budget ingesteld)',
        closedForm: 'Controle met formule: {chance}',
        columns: {
            budget: 'Budget',
            cycle: 'Cyclus',
            firm: 'Firm',
            inProgress: 'Lopend',
            label: 'Label',
            likeThisNetNegative: 'P(zo’n ronde netto negatief)',
            net: 'Netto',
            payouts: 'Payouts',
            realizedMultiple: 'Gerealiseerde multiple',
            status: 'Status',
            toDateMultiple: 'Multiple tot nu toe',
        },
        cycleDays: '{count, plural, one {{days} dag} other {{days} dagen}}',
        emptyDescription:
            'Maak er hieronder een aan of neem een suggestie over.',
        emptyTitle: 'Nog geen rondes',
        inProgress: '{accounts} lopend',
        likeThis:
            '{chance} (bootstrapschatting over {count, plural, one {{attempts} poging} other {{attempts} pogingen}}, {resamples} resamples)',
        noneInProgress: 'geen',
        table: 'Rondes',
        title: 'Je rondes',
    },
    suggestions: {
        description:
            'Samen gekochte accounts die nog niet in een ronde zitten.',
        prefill: 'Ronde vooraf invullen',
        purchasedBetween: '{accounts} accounts gekocht {range}',
        purchasedOn: '{accounts} accounts gekocht op {date}',
        title: 'Suggesties voor rondes',
    },
    title: 'Rondes',
};
