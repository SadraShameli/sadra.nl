import { type propToolsPlanningMessages } from '~/lib/i18n/messages/en/propTools/planning';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropToolsPlanningMessages: Translated<
    typeof propToolsPlanningMessages
> = {
    cashFlow: {
        accounts: 'Accounts (max. {max})',
        accountsAllowed:
            '{firm} staat op dit plan hoogstens {max, plural, one {# funded account} other {# funded accounts}} tegelijk toe',
        breakEvenDistribution: 'Verdeling van de break-evenmaand',
        cappedDetail:
            'Deze simulatie draait volledig op de main thread, dus het zwaarste geval moet begrensd blijven, los van de schuifregelaar hierboven.',
        cappedTitle:
            'Begrensd op {cap} effectieve trades/dag voor dit paneel (de algemene instelling is {setting})',
        description:
            'los van de algemene instellingen voor simulaties en accounts hierboven',
        everBreakEven: 'P(ooit break-even)',
        everBreakEvenCaption: 'binnen de horizon',
        footnote:
            '{trials} simulaties × {accounts} accounts · {trades} trades/dag · gekleurde band: P10–P90 · dikke lijn: mediaan netto',
        horizon: 'Horizon',
        horizonOption: {
            'one-year': '1 jaar',
            'six-months': '6 maanden',
            'three-years': '3 jaar',
            'two-years': '2 jaar',
        },
        medianBreakEven: 'Mediaan break-even',
        medianBreakEvenCaption: 'maand waarin netto positief wordt',
        medianFinalNet: 'Mediaan netto eindresultaat',
        months: '{months} mnd',
        netNegative: 'P(eindigt netto negatief)',
        netNegativeCaption:
            'aandeel simulaties met een negatief netto eindresultaat',
        noBreakEven:
            'Geen enkele simulatie kwam binnen de horizon op break-even.',
        options: 'Opties voor cashflow',
        p10: 'P10 netto eindresultaat',
        p10Caption: 'uitkomst op het 10e percentiel',
        p90: 'P90 netto eindresultaat',
        p90Caption: 'uitkomst op het 90e percentiel',
        roiOnSpend: 'ROI op uitgaven',
        roiOnSpendCaption: 'mediaan netto eindresultaat ÷ mediaan uitgaven',
        spendVsPayout: 'Uitgaven en payouts (mediaan)',
        through: 'over {horizon}',
        title: 'Netto in de tijd',
        trials: 'Simulaties',
    },
    copySplit: {
        contracts: 'Contracten',
        contractsPlaced:
            '{contracts, plural, one {# contract} other {# contracten}} op de evallimiet, {perAccount} geplaatst per account, {group} voor de groep',
        cycleNet: 'Netto per cyclus (groep)',
        daysToPass: 'Dagen tot geslaagd P50',
        fallback:
            '{reason} De splits zijn daarom gesorteerd op {objective}, dus dit valt terug op netto per maand.',
        fundedRisk: 'Funded risico ($)',
        fundedRiskInfo:
            'Funded risico per trade op elk account, in dollars. Het is het vaste funded bedrag, niet gedeeld door de split.',
        fundedRiskInvalid:
            'het funded risico moet een positief dollarbedrag zijn',
        info: 'Hetzelfde totale risico per trade over N gekopieerde accounts tegenover één geconcentreerd account, onder je eigen enginebeleid. De vergelijking gaat over de hele groep accounts. De splits worden gesorteerd op het doel dat bovenaan deze pagina is gekozen.',
        monthlyNet: 'Netto per maand (groep)',
        netPerFee: 'Netto per $ kosten',
        noise: 'Ruis',
        noiseNote:
            'Rijen met "binnen de ruis" verschillen minder dan {sigmas} gecombineerde standaardfouten van de beste rij: lees hun volgorde niet als rangorde.',
        refused: 'Geweigerd: {reason}',
        refusedWithoutReason: 'Geweigerd:',
        row: '{count, plural, one {# account} other {# accounts}} met {risk}',
        split: 'Split',
        splits: 'Splits',
        splitsInfo:
            'Aantallen accounts om te vergelijken, gescheiden door puntkomma’s, zoals 1; 2; 5; 10.',
        title: 'Splitsen of concentreren',
        titleObjective: 'Splitsen of concentreren, doel: {objective}',
        totalFees: 'Totale kosten',
        totalRisk: 'Totaal risico ($)',
        totalRiskInfo:
            'Totaal risico per trade over de hele groep, in dollars. Elke split zet dit totaal, gedeeld door het aantal accounts, op elk account.',
        trials: '{trials} simulaties per split, met dezelfde seed voor elke split; de eenheid is de hele groep accounts',
        withinNoise: 'binnen de ruis',
        withStandardError: '{value} (SE {error})',
    },
    funnel: {
        attemptCost: 'Kosten per poging ($)',
        attempts: 'Pogingen',
        averagePayout: 'Gemiddelde payout ($)',
        fees: 'Kosten',
        hint: 'Vul alle vijf velden in om te zien hoeveel pogingen slagen en worden uitbetaald, en wat er na kosten netto overblijft.',
        invalid:
            'vul een geldig slagingspercentage, payoutpercentage, aantal pogingen, gemiddelde payout en kosten per poging in',
        legend: 'Wat-als-funnel (pogingen, slagingspercentage, payoutpercentage, payout, kosten)',
        net: 'Netto',
        paid: 'Uitbetaald',
        passed: 'Geslaagd',
        passRate: 'Slagingspercentage (%)',
        payoutMultiple: 'Payoutfactor',
        payoutRate: 'Payoutpercentage (%)',
        payoutRateInfo:
            'Aandeel funded accounts dat een payout haalt, in procenten.',
        payouts: 'Payouts',
    },
    portfolio: {
        accountsCapped: 'Accounts (maximum bij {firm} is {max})',
        add: '+ Firm toevoegen',
        addSubmit: 'Toevoegen',
        addTitle: 'Firm toevoegen',
        clearAll: 'Alles wissen',
        combinedMonthlyNet: 'Gezamenlijk netto per maand',
        combinedMonthlyNetInfo:
            'Verwachte winst in $ per maand over alle accounts in het portfolio na kosten. Per rij het verwachte netto per maand × het aantal accounts, bij elkaar opgeteld. Gemiddeld over geslaagde en verloren uitkomsten.',
        combinedNet: 'Gezamenlijk netto',
        contractSizing: 'Sizing op contractlimiet',
        costPerAccount: 'Kosten/account',
        coupon: 'Kortingscode',
        couponApplied: 'Toegepast',
        couponDiscounts: 'Kortingen van een kortingscode',
        couponNone: 'Geen',
        editTitle: 'Rij in portfolio bewerken',
        emptyDescription:
            'Voeg firms toe om een portfolio over meerdere firms op te bouwen en het verwachte gezamenlijke inkomen per maand te zien.',
        emptyTitle: 'Nog geen firms in de planner',
        globalSizing: 'Algemene instelling gebruiken',
        netPerAccount: 'Netto/account',
        notSimulated:
            'Deze rij is niet gesimuleerd; de melding boven de totalen zegt waarom.',
        refused:
            'Niet gesimuleerd en niet meegeteld in de totalen, {label}: {issue}',
        remove: 'Verwijderen',
        removeDescription: 'De rij verdwijnt uit de planner en de totalen.',
        removeTitle: '{label} verwijderen?',
        resetDiscounts: 'Kortingen resetten',
        roiCaption: 'netto per maand × 12 ÷ totale evalkosten',
        roiInfo:
            'Nettowinst op jaarbasis gedeeld door de totale evalkosten, als percentage. = (gezamenlijk netto per maand × 12) ÷ totale evalkosten. Boven 0 % betekent dat het portfolio over het jaar naar verwachting nettowinst maakt, na kosten. Toont een streepje als de totale evalkosten $\u{A0}0 zijn, omdat een rendement zonder uitgaven niet te berekenen is.',
        save: 'Opslaan',
        sizing: 'Sizing',
        sizingGlobal: '{sizing} (algemeen)',
        sizingStop: '{instrument} @ {stop}pt',
        title: 'Mandje',
        totalAccounts: 'Totaal aantal accounts',
        totalAccountsInfo:
            'Som van het aantal accounts over de gesimuleerde rijen in het portfolio, dezelfde rijen als in de totalen voor netto en kosten: een rij die niet is gesimuleerd telt niet mee. Het aantal per rij is hoeveel funded accounts van die firm en dat plan je naast elkaar hebt lopen.',
        totalEvalCost: 'Totale evalkosten',
        totalEvalCostInfo:
            'Gemiddelde totale evaluatiekosten die je per cyclus betaalt over alle accounts (eval, activatie, maandabonnementen en resets), gewogen naar het aantal accounts. Dit is wat je naar verwachting uitgeeft voordat er een payout komt.',
        totalFunding: 'Totale funding',
        totalFundingInfo:
            'Gezamenlijk accountkapitaal over alle rijen in het portfolio. = som van (accountgrootte × aantal accounts) per rij. Dit is je totale nominale blootstelling over alle firms.',
    },
    savedScenarios: {
        accountHeading: 'Opgeslagen in je account',
        clearAll: 'Alles wissen',
        clearAllTitle: 'Alle opgeslagen scenario’s wissen?',
        clearFailed:
            'Je opgeslagen scenario’s konden niet worden gewist: {error}. Gebruik Alles wissen opnieuw als er nog scenario’s in de lijst staan.',
        clearWarning:
            'Dit verwijdert definitief elk scenario dat in je account is opgeslagen, ook scenario’s van een ander apparaat die hier nog niet in de lijst staan.',
        deleteDescription:
            'Dit opgeslagen scenario wordt definitief verwijderd.',
        deleteTitle: '“{name}” verwijderen?',
        empty: 'Nog geen opgeslagen scenario’s',
        imported:
            '{count, plural, one {# opgeslagen scenario} other {# opgeslagen scenario’s}} uit deze browser geïmporteerd naar je account.',
        importError:
            'De opgeslagen scenario’s uit deze browser konden niet worden geïmporteerd: {error}',
        importIncomplete:
            'Niet elk opgeslagen scenario uit deze browser kon worden geïmporteerd: {error}. Tot nu toe {imported} geïmporteerd; de rest wordt opnieuw geprobeerd als je de volgende keer je opgeslagen scenario’s opent.',
        loadFailed:
            'De opgeslagen scenario’s konden niet worden geladen: {error}',
        loading: 'Opgeslagen scenario’s laden',
        localHeading: 'Opgeslagen',
        name: 'Naam',
        refreshFailed:
            'De opgeslagen scenario’s konden niet worden vernieuwd: {error}',
        replace: 'Vervangen door huidige instellingen',
        replaceConfirm: 'Vervangen',
        replaceDescription:
            'De opgeslagen invoer wordt overschreven met de huidige instellingen.',
        replaceTitle: '“{name}” vervangen door de huidige instellingen?',
        save: 'Opslaan',
        saveTitle: 'Huidig scenario opslaan',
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
