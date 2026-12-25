import { type propToolsPlanningMessages } from '~/lib/i18n/messages/en/propTools/planning';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropToolsPlanningMessages: Translated<
    typeof propToolsPlanningMessages
> = {
    cashFlow: {
        accounts: 'Accounts',
        accountsAllowed:
            '{firm} staat op dit plan hoogstens {max, plural, one {# funded account} other {# funded accounts}} tegelijk toe',
        basis: '{trials} simulaties van {accounts, select, 1 {1 account} other {{accounts} accounts}}.',
        breakEvenDistribution: 'Maand waarin je break-even bent',
        cappedDetail: 'Zo blijft de pagina snel.',
        cappedTitle:
            'Berekend met {cap} trades per dag in plaats van {setting}',
        description:
            'Een account loopt tot het verloren is of alles heeft uitbetaald; daarna koop je een nieuw. {hasAmount, select, yes {Elke payout is {amount}.} other {Elke payout is zoveel als het plan toestaat.}} De simulator stopt een funded account na {days} handelsdagen, dus het netto per maand daar kan sterk verschillen.',
        everBreakEven: 'Kans op break-even',
        everBreakEvenCaption:
            'Hoeveel simulaties hun kosten binnen deze periode terugverdienen.',
        horizon: 'Periode',
        horizonOption: {
            'one-year': '1 jaar',
            'six-months': '6 maanden',
            'three-years': '3 jaar',
            'two-years': '2 jaar',
        },
        medianBreakEven: 'Break-even na',
        medianBreakEvenCaption:
            'De helft van de simulaties die break-even komen, doet het sneller.',
        medianCaption:
            'De helft van de simulaties eindigt hoger, de helft lager.',
        medianFinalNet: 'Netto, midden',
        medianSpend: 'Uitgaven, midden',
        medianSpendCaption:
            'De helft van de simulaties geeft meer uit, de helft minder.',
        months: '{months} maanden',
        netNegative: 'Kans op verlies',
        netNegativeCaption: 'Hoeveel simulaties onder nul eindigen.',
        noBreakEven:
            'Geen enkele simulatie komt in deze periode op break-even.',
        options: 'Opties voor cashflow',
        p10: 'Netto, slecht scenario',
        p10Caption: '1 op de 10 simulaties eindigt lager.',
        p90: 'Netto, goed scenario',
        p90Caption: '1 op de 10 simulaties eindigt hoger.',
        roiOnSpend: 'Rendement op je uitgaven',
        roiOnSpendCaption: 'Netto aan het einde gedeeld door je uitgaven.',
        spendVsPayout: 'Uitgaven en payouts',
        title: 'Netto in de tijd',
        trials: 'Simulaties',
    },
    copySplit: {
        contractsPlaced:
            '{contracts, plural, one {# contract} other {# contracten}} per account op de evallimiet: elk {perAccount}, samen {group}',
        cycleNet: 'Netto per cyclus, groep',
        fallback:
            'Deze tabel is gesorteerd op netto per maand, omdat je doel hier geen invloed heeft.',
        fundedRisk: 'Funded risico ($)',
        fundedRiskInfo:
            'Risico per funded trade op elk account. Het wordt niet over de accounts verdeeld.',
        fundedRiskInvalid: 'Vul een bedrag boven 0 in.',
        info: 'Is het beter om hetzelfde totale risico op één account te nemen of het over meerdere gekopieerde accounts te verdelen?',
        monthlyNet: 'Netto per maand, groep',
        netPerFee: 'Netto per $ 1 kosten',
        noiseNote:
            'Bij rijen met “kan toeval zijn” is het verschil met de beste rij te klein om zeker te weten.',
        previous: 'Dit zijn de laatste cijfers, voor je eerdere invoer.',
        refused: 'Niet mogelijk: {reason}',
        refusedWithoutReason: 'Niet mogelijk:',
        row: '{count, plural, one {# account} other {# accounts}} met {risk}',
        split: 'Verdeeld over',
        splits: 'Aantallen accounts',
        splitsInfo:
            'Aantallen om te vergelijken, met puntkomma’s ertussen, zoals 1; 2; 5; 10.',
        title: 'Eén groot account of meerdere kleine?',
        totalRisk: 'Totaal risico ($)',
        totalRiskInfo:
            'Risico per trade van alle accounts samen. Het wordt gelijk verdeeld.',
        trials: '{trials} simulaties per rij, met de gebruikelijke payoutgrootte als je er zelf geen hebt ingevuld.',
        unchanged:
            'Dit zijn de laatste cijfers; verbeter het gemarkeerde veld om ze bij te werken.',
        withinNoise: 'Kan toeval zijn',
        withStandardError: '{value}\u{A0}±\u{A0}{error}',
    },
    funnel: {
        attemptCost: 'Kosten per poging ($)',
        attempts: 'Pogingen',
        averagePayout: 'Gemiddelde payout ($)',
        fees: 'Kosten',
        fundedWorth:
            'Een funded account betaalt gemiddeld {worth} uit, met één payout per account. Een poging kost {cost}.',
        hint: 'Vul alle vijf velden in om het resultaat te zien.',
        legend: 'Probeer je eigen cijfers',
        net: 'Netto',
        paid: 'Uitbetaald, gemiddeld',
        passed: 'Geslaagd, gemiddeld',
        passRate: 'Gehaald (%)',
        payoutMultiple: 'Payouts per $ 1 kosten',
        payoutRate: 'Uitbetaald (%)',
        payoutRateInfo: 'Deel van de funded accounts dat een payout krijgt.',
        payouts: 'Payouts',
    },
    portfolio: {
        accountsMax: 'Hoogstens {max} bij {firm}.',
        accountsOf: '{count} van {max}',
        add: 'Firm toevoegen',
        addSubmit: 'Firm toevoegen',
        addTitle: 'Firm toevoegen',
        clearAll: 'Alles verwijderen',
        clearDescription:
            'Je begint met een lege planner. Dit kun je niet ongedaan maken.',
        clearTitle:
            '{count, plural, one {# firm} other {Alle # firms}} verwijderen?',
        combinedMonthlyNet: 'Samen netto per maand',
        combinedMonthlyNetInfo:
            'Wat alle accounts samen naar verwachting per maand opleveren, na kosten.',
        contractSizing: 'Grootte volgens de contractlimiet',
        costPerAccount: 'Kosten elk',
        coupon: 'met korting',
        couponDiscounts: 'Kortingen',
        editTitle: 'Firm bewerken',
        emptyDescription: 'Voeg firms toe om te zien wat ze samen opleveren.',
        emptyTitle: 'Nog geen firms',
        fundedSurvival: 'Houdt het account',
        globalSizing: 'Mijn invoer gebruiken',
        medianDays: 'Dagen tot gehaald',
        netEach: '{amount} elk',
        netPerMonth: 'Netto per maand',
        noContractLimit: 'geen contractlimiet gebruikt',
        noEval: 'Geen eval',
        notSimulated: 'Niet berekend. De melding boven de totalen zegt waarom.',
        passed: 'Gehaald',
        refused: 'Niet in de totalen, {label}: {issue}',
        remove: 'Verwijderen',
        removeDescription: 'De firm wordt uit de planner verwijderd.',
        removeTitle: '“{label}” verwijderen?',
        resetDiscounts: 'Kortingen wissen',
        roiInfo:
            'Verwacht netto per jaar als percentage van alle evalkosten. Boven 0% verdien je meer dan je uitgeeft.',
        save: 'Opslaan',
        sizingGlobal: '{sizing} (uit je invoer)',
        sizingStop: '{instrument}, stop {stop} punten',
        title: 'Je firms',
        totalAccounts: 'Totaal aantal accounts',
        totalAccountsInfo: 'Alle accounts die in de berekening zitten.',
        totalEvalCost: 'Totale evalkosten',
        totalEvalCostInfo:
            'Wat alle evals gemiddeld kosten tot je ze haalt, met activatie en resets.',
        totalFunding: 'Totale accountgrootte',
        totalFundingInfo: 'De grootte van alle accounts samen.',
    },
    savedScenarios: {
        accountHeading: 'Opgeslagen in je account',
        clearAll: 'Alle scenario’s verwijderen',
        clearAllTitle: 'Alle opgeslagen scenario’s verwijderen?',
        cleared:
            'In dit oudere scenario staat niet of er {parts} bij hoorde, dus dat is gewist.',
        clearedPart: {
            dp: 'een evalladder',
            ds: 'een stop voor de dag',
            pf: 'een portfolio',
        },
        clearFailed:
            'Je opgeslagen scenario’s konden niet worden verwijderd: {error}',
        clearLocalWarning:
            'Elk scenario in deze browser wordt definitief verwijderd, ook die van andere tools.',
        clearWarning:
            'Elk scenario in je account wordt definitief verwijderd, ook die van andere tools en wat je op een ander apparaat hebt opgeslagen.',
        deleteDescription:
            'Dit opgeslagen scenario wordt definitief verwijderd.',
        deleteTitle: '“{name}” verwijderen?',
        empty: 'Nog geen opgeslagen scenario’s',
        imported:
            '{count, plural, one {# opgeslagen scenario} other {# opgeslagen scenario’s}} van deze browser naar je account verplaatst.',
        importError:
            'De opgeslagen scenario’s uit deze browser konden niet worden geïmporteerd: {error}',
        importIncomplete:
            'Scenario’s naar je account verplaatst: {imported}. De rest is mislukt en wordt de volgende keer opnieuw geprobeerd: {error}',
        loadFailed:
            'De opgeslagen scenario’s konden niet worden geladen: {error}',
        loading: 'Opgeslagen scenario’s laden',
        localHeading: 'Opgeslagen',
        name: 'Naam',
        nameTaken: 'Een andere tool gebruikt deze naam al. Kies een andere.',
        refreshFailed:
            'De opgeslagen scenario’s konden niet worden vernieuwd: {error}',
        replace: 'Vervangen door de huidige invoer',
        replaceConfirm: 'Vervangen',
        replaceDescription:
            'De opgeslagen invoer wordt vervangen door de huidige.',
        replaceTitle: '“{name}” vervangen door de huidige invoer?',
        save: 'Opslaan',
        saveTitle: 'Scenario opslaan',
        signInUnknown:
            'Kon niet controleren of je bent ingelogd, dus opgeslagen scenario’s zijn niet beschikbaar.',
        skipped: 'Niet geïmporteerd, blijft in deze browser: {items}.',
        skippedItem: '{name} ({reason})',
        skipReason: {
            'account-limit': 'limiet van je account bereikt',
            'invalid-name': 'ongeldige naam',
            'invalid-query': 'ongeldige link',
            'name-taken': 'naam staat al in je account',
            'query-too-long': 'meer dan {limit} tekens',
        },
        title: 'Opgeslagen scenario’s',
    },
};
