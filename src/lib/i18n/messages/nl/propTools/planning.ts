import { type propToolsPlanningMessages } from '~/lib/i18n/messages/en/propTools/planning';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropToolsPlanningMessages: Translated<
    typeof propToolsPlanningMessages
> = {
    cashFlow: {
        accounts: 'Accounts (hoogstens {max})',
        accountsAllowed:
            '{firm} staat op dit plan hoogstens {max, plural, one {# funded account} other {# funded accounts}} tegelijk toe',
        breakEvenDistribution: 'Maand waarin je break-even bent',
        cappedDetail: 'Zo blijft de pagina snel.',
        cappedTitle:
            'Berekend met {cap} trades per dag in plaats van {setting}',
        description: 'Gebruikt een eigen aantal simulaties en accounts',
        everBreakEven: 'Kans op break-even',
        everBreakEvenCaption: 'Binnen deze periode',
        footnote:
            '{trials} simulaties, {accounts, select, 1 {1 account} other {{accounts} accounts}}, {trades, select, 1 {1 trade} other {{trades} trades}} per dag. In de band liggen 8 van de 10 uitkomsten, de lijn is de middelste.',
        horizon: 'Periode',
        horizonOption: {
            'one-year': '1 jaar',
            'six-months': '6 maanden',
            'three-years': '3 jaar',
            'two-years': '2 jaar',
        },
        medianBreakEven: 'Break-even na',
        medianBreakEvenCaption: 'De helft van de simulaties is sneller',
        medianFinalNet: 'Netto aan het einde',
        months: '{months} maanden',
        netNegative: 'Kans op verlies',
        netNegativeCaption: 'Netto onder nul aan het einde',
        noBreakEven:
            'Geen enkele simulatie komt in deze periode op break-even.',
        options: 'Opties voor cashflow',
        p10: 'Slecht scenario',
        p10Caption: '1 op 10 eindigt lager',
        p90: 'Goed scenario',
        p90Caption: '1 op 10 eindigt hoger',
        roiOnSpend: 'Rendement op je uitgaven',
        roiOnSpendCaption: 'Netto aan het einde gedeeld door uitgaven',
        spendVsPayout: 'Uitgaven en payouts',
        through: 'Over {horizon}',
        title: 'Netto in de tijd',
        trials: 'Simulaties',
    },
    copySplit: {
        contracts: 'Contracten',
        contractsPlaced:
            '{contracts, plural, one {# contract} other {# contracten}} op de evallimiet: {perAccount} per account, {group} voor de groep',
        cycleNet: 'Netto per cyclus, groep',
        daysToPass: 'Dagen tot geslaagd',
        fallback:
            'Deze tabel is gesorteerd op netto per maand, omdat je doel hier geen invloed heeft.',
        fundedRisk: 'Funded risico ($)',
        fundedRiskInfo:
            'Risico per funded trade op elk account. Het wordt niet over de accounts verdeeld.',
        fundedRiskInvalid: 'Vul een bedrag boven 0 in.',
        info: 'Is het beter om hetzelfde totale risico op één account te nemen of het over meerdere gekopieerde accounts te verdelen?',
        monthlyNet: 'Netto per maand, groep',
        netPerFee: 'Netto per $ 1 kosten',
        noise: 'Marge',
        noiseNote:
            'Rijen met “ongeveer gelijk” zijn even goed als de beste rij.',
        refused: 'Niet mogelijk: {reason}',
        refusedWithoutReason: 'Niet mogelijk:',
        row: '{count, plural, one {# account} other {# accounts}} met {risk}',
        split: 'Verdeeld over',
        splits: 'Aantallen accounts',
        splitsInfo:
            'Aantallen om te vergelijken, met puntkomma’s ertussen, zoals 1; 2; 5; 10.',
        title: 'Eén account of meerdere',
        titleObjective: 'Eén account of meerdere, doel: {objective}',
        totalFees: 'Totale kosten',
        totalRisk: 'Totaal risico ($)',
        totalRiskInfo:
            'Risico per trade van alle accounts samen. Het wordt gelijk verdeeld.',
        trials: '{trials} simulaties per rij, met de payoutgrootte uit het regelboek als je er zelf geen hebt ingevuld.',
        withinNoise: 'Ongeveer gelijk',
        withStandardError: '{value} ± {error}',
    },
    funnel: {
        attemptCost: 'Kosten per poging ($)',
        attempts: 'Pogingen',
        averagePayout: 'Gemiddelde payout ($)',
        fees: 'Kosten',
        hint: 'Vul alle vijf velden in om het resultaat te zien.',
        invalid: 'Vul in alle vijf velden een getal in.',
        legend: 'Probeer je eigen cijfers',
        net: 'Netto',
        paid: 'Uitbetaald',
        passed: 'Geslaagd',
        passRate: 'Geslaagd (%)',
        payoutMultiple: 'Payouts per $ 1 kosten',
        payoutRate: 'Uitbetaald (%)',
        payoutRateInfo: 'Deel van de funded accounts dat een payout krijgt.',
        payouts: 'Payouts',
    },
    portfolio: {
        accountsCapped: 'Accounts (hoogstens {max} bij {firm})',
        add: 'Firm toevoegen',
        addSubmit: 'Firm toevoegen',
        addTitle: 'Firm toevoegen',
        clearAll: 'Alles verwijderen',
        combinedMonthlyNet: 'Samen netto per maand',
        combinedMonthlyNetInfo:
            'Wat alle accounts samen naar verwachting per maand opleveren, na kosten.',
        combinedNet: 'Samen netto',
        contractSizing: 'Grootte volgens de contractlimiet',
        costPerAccount: 'Kosten per account',
        coupon: 'Kortingscode',
        couponApplied: 'Toegepast',
        couponDiscounts: 'Kortingen van een kortingscode',
        couponNone: 'Geen',
        editTitle: 'Firm bewerken',
        emptyDescription: 'Voeg firms toe om te zien wat ze samen opleveren.',
        emptyTitle: 'Nog geen firms',
        globalSizing: 'Mijn invoer gebruiken',
        netPerAccount: 'Netto per account',
        notSimulated: 'Niet berekend. De melding boven de totalen zegt waarom.',
        refused: 'Niet in de totalen, {label}: {issue}',
        remove: 'Verwijderen',
        removeDescription: 'De firm wordt uit de planner verwijderd.',
        removeTitle: '{label} verwijderen?',
        resetDiscounts: 'Kortingen wissen',
        roiCaption: 'Netto per jaar gedeeld door de evalkosten',
        roiInfo:
            'Verwacht netto per jaar als percentage van alle evalkosten. Boven 0% verdien je meer dan je uitgeeft.',
        save: 'Opslaan',
        sizing: 'Positiegrootte',
        sizingGlobal: '{sizing} (uit je invoer)',
        sizingStop: '{instrument}, stop {stop} punten',
        title: 'Je firms',
        totalAccounts: 'Totaal aantal accounts',
        totalAccountsInfo: 'Alle accounts die in de berekening zitten.',
        totalEvalCost: 'Totale evalkosten',
        totalEvalCostInfo:
            'Wat alle evals gemiddeld kosten tot ze slagen, met activatie en resets.',
        totalFunding: 'Totale accountgrootte',
        totalFundingInfo: 'De grootte van alle accounts samen.',
    },
    savedScenarios: {
        accountHeading: 'Opgeslagen in je account',
        clearAll: 'Alles verwijderen',
        clearAllTitle: 'Alle opgeslagen scenario’s verwijderen?',
        clearFailed:
            'Je opgeslagen scenario’s konden niet worden verwijderd: {error}',
        clearWarning:
            'Elk scenario in je account wordt definitief verwijderd, ook wat je op een ander apparaat hebt opgeslagen.',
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
        refreshFailed:
            'De opgeslagen scenario’s konden niet worden vernieuwd: {error}',
        replace: 'Vervangen door de huidige invoer',
        replaceConfirm: 'Vervangen',
        replaceDescription:
            'De opgeslagen invoer wordt vervangen door de huidige.',
        replaceTitle: '“{name}” vervangen door de huidige invoer?',
        save: 'Scenario opslaan',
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
