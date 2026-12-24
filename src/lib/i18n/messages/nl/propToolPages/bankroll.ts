import { type bankrollMessages } from '~/lib/i18n/messages/en/propToolPages/bankroll';
import { type Translated } from '~/lib/i18n/messages/Translated';

const HORIZON_INFO = 'Hoeveel handelsdagen je wilt simuleren.';
const REINVEST_INFO =
    'Het deel van elke payout dat teruggaat in de bankroll, van 0 tot 1. Leeg betekent 0: elke payout wordt opgenomen.';

export const dutchBankrollMessages: Translated<typeof bankrollMessages> = {
    batch: {
        attempts: 'Pogingen',
        attemptsInfo: 'Hoeveel pogingen de batch koopt, als heel getal.',
        attemptsPlaceholder: 'bijv. 40',
        compoundDistribution: 'samengestelde verdeling',
        crossCheck: 'Binomiale controle met één waarde',
        crossCheckCaption: 'alleen ter controle, niet het hoofdcijfer',
        empty: 'Vul een aantal pogingen in om de batch door te rekenen.',
        fundedValueRatio: 'Funded waarde / kosten per poging',
        info: 'Rekent een vast aantal pogingen door: het verwachte netto en de kans dat de hele batch geld verliest.',
        lossProbability: 'P(netto < 0)',
        meanNet: 'EV (gemiddeld netto)',
        title: 'Batch',
    },
    curve: {
        attempts: 'Pogingen',
        budget: 'Budget',
        budgets: 'Budgetten',
        budgetsInfo:
            'Maximaal {max} budgetten om te vergelijken, in dollars, gescheiden door puntkomma’s.',
        budgetsPlaceholder: 'bijv. 5000; 10000; 20000',
        empty: 'Vul budgetten in om te zien wat elk budget koopt.',
        expectedNet: 'Verwacht netto',
        expectedPayouts: 'Verwachte payouts',
        expectedSpend: 'Verwachte uitgaven',
        info: 'Wat elk budget koopt: hele pogingen tegen de kosten per poging van het plan, doorgerekend met dezelfde variant en seed als de kaarten hierboven, waarbij elke simulatie één poging is.',
        lossProbability: 'P(netto < 0)',
        netP10: 'Netto P10',
        netP90: 'Netto P90',
        notPriced: 'Dit budget is niet doorgerekend.',
        table: 'Uitgaven en payouts per budget',
        title: 'Uitgaven tegenover payouts',
        tooMany: 'Vul hoogstens {max} budgetten in.',
    },
    cycle: {
        days: 'Cycluslengte',
        daysInfo: 'Optioneel. Handelsdagen per cyclus.',
        description: '{multiple}x per {days} handelsdagen',
        heading: 'Illustratie van de cyclus',
        illustration:
            'deterministische illustratie, geen voorspelling ({cycle}): <figure></figure>',
        info: 'Optioneel. Een deterministisch cijfer, geen voorspelling: de startbankroll, één keer per cyclus over de horizon vermenigvuldigd met de cyclusfactor. Verschijnt naast de banden zodra beide zijn ingevuld.',
        multiple: 'Cyclusfactor',
        multipleInfo:
            'Optioneel. Hoeveel keer zo groot de bankroll per cyclus wordt.',
    },
    emptyTitle: 'Nog geen resultaat',
    growth: {
        measuredCycleDays: 'Gemeten cyclusdagen',
        multiple: 'Factor (P50 cash / start)',
    },
    levers: {
        bankroll: 'Bankroll',
        bankrollInfo:
            'De bankroll waarbij het verliesrisico wordt gemeten, in dollars.',
        bankrollPlaceholder: 'Vul je bankroll in',
        deltaEvPerAttempt: 'Δ EV/poging',
        deltaLossRisk: 'Δ Verliesrisico',
        deltaMonthlyNet: 'Δ Netto per maand',
        deltaPass: 'Δ P(geslaagd)',
        deltaPays: 'Δ P(betaalt uit)',
        empty: 'Vul een bankroll in en minstens één lijst met kandidaten om te proberen.',
        info: 'Probeert elk kandidaat-risico, aantal trades per dag en elke payout-aanvraag tegen je huidige opzet, en laat zien hoeveel elk de resultaten verschuift.',
        kind: {
            base: 'Basis',
            'request-size': 'Payout-aanvraag',
            risk: 'Risico',
            'trades-per-day': 'Trades per dag',
        },
        label: {
            conflictsWithEvalSizing:
                'wat als: wijkt af van de gedocumenteerde eval-sizing, die het meeste riskeert dat de limieten van het plan toelaten',
            requestUnchanged: 'wat als: gedocumenteerde aanvraag ongewijzigd',
        },
        lever: 'Variabele',
        lossRisk: 'Verliesrisico',
        note: 'Opmerking',
        requestSizes: 'Payout-aanvraag',
        requestSizesInfo:
            'Payout-aanvragen om te proberen, in dollars, gescheiden door puntkomma’s.',
        requestSizesPlaceholder: 'bijv. 500; 1000',
        risks: 'Risico per trade',
        risksInfo:
            'Waarden voor risico per trade om te proberen, in dollars, gescheiden door puntkomma’s.',
        risksPlaceholder: 'bijv. 200; 300',
        title: 'Variabelen',
        tradesPerDay: 'Trades per dag',
        tradesPerDayInfo:
            'Aantallen trades per dag om te proberen, gescheiden door puntkomma’s.',
        tradesPerDayPlaceholder: 'bijv. 1; 2',
        value: 'Waarde',
    },
    listIssue: {
        numbers: 'Vul getallen boven 0 in, gescheiden door puntkomma’s.',
        'whole-numbers':
            'Vul hele getallen boven 0 in, gescheiden door puntkomma’s.',
    },
    notSet: 'Niet ingesteld',
    projection: {
        bankrollP10: 'Bankroll P10',
        bankrollP50: 'Bankroll P50',
        bankrollP90: 'Bankroll P90',
        capacity: 'Capaciteit',
        capacityInfo:
            'Optioneel. Het hoogste aantal accounts dat je tegelijk hebt, evaluaties meegerekend. Leeg betekent het aantal funded accounts dat het plan toestaat. Een hoger aantal koopt evaluaties die misschien op een funded plek moeten wachten.',
        cardsBought: 'Gekochte kaarten (mediaan)',
        empty: 'Vul een startbankroll en een horizon in voor de projectie.',
        finalNetNegative: 'P(eindnetto < 0)',
        horizon: 'Horizon',
        horizonInfo: HORIZON_INFO,
        info: 'Simuleert het herinvesteren van payouts in nieuwe pogingen over een horizon, met banden van P10 tot P90 en de kans dat de bankroll opraakt.',
        month: 'Maand',
        monthDay: '{month} (dag {day})',
        monthEnds: 'Bankroll aan het eind van elke maand (P10 tot P90)',
        monthEndTable: 'Projectie per maandeinde',
        monthlyBudget: 'Maandbudget',
        monthlyBudgetInfo:
            'Optioneel. Het meeste dat je in één maand aan nieuwe pogingen uitgeeft, in dollars.',
        pathRuin: 'Kans dat de bankroll opraakt',
        payoutLag: 'Payoutvertraging',
        payoutLagInfo:
            'Handelsdagen tussen een payout en het moment dat het geld in de bankroll zit. Leeg betekent 0.',
        payoutsP50: 'Payouts (P50)',
        reinvest: 'Deel herinvesteren',
        reinvestInfo: REINVEST_INFO,
        roundBudget: 'Rondebudget',
        roundBudgetInfo:
            'Optioneel. Het meeste dat je over de hele horizon aan pogingen uitgeeft, in dollars.',
        spendP50: 'Uitgaven (P50)',
        start: 'Startbankroll',
        startInfo: 'Het geld waarmee je begint, in dollars.',
        title: 'Projectie',
    },
    rulebook: {
        notice: {
            'default-failed':
                'Je regelboek kon niet worden geladen, dus hier wordt het standaardregelboek gebruikt.',
            'default-loading':
                'Je regelboek wordt geladen: tot dan wordt het standaardregelboek gebruikt.',
            'default-session-failed':
                'Niet te controleren of je bent ingelogd, dus hier wordt het standaardregelboek gebruikt.',
            'default-session-pending':
                'Er wordt gecontroleerd of je bent ingelogd: tot dan wordt het standaardregelboek gebruikt.',
            'user-outdated':
                'Je regelboek kon niet worden vernieuwd, dus hier wordt de eerder geladen versie gebruikt.',
        },
        owner: { default: 'het standaardregelboek', user: 'je regelboek' },
    },
    sameEv: {
        bankroll: 'Bankroll',
        bankrollInfo:
            'De bankroll waaruit beide strategieën uitgeven, in dollars. Het verliesrisico wordt bij dit budget gemeten.',
        bankrollPlaceholder: 'Vul je bankroll in',
        empty: 'Vul een bankroll en een risico voor strategie B in om te vergelijken.',
        evPerAttempt: 'EV per poging',
        info: 'Twee risicogroottes kunnen per poging ongeveer dezelfde verwachte waarde opleveren en toch een heel andere kans geven dat je de bankroll verliest. Vergelijk ze bij één bankroll.',
        lossRisk: 'Verliesrisico bij dit budget',
        noPayout: 'P(geen payout)',
        title: 'Zelfde EV, ander risico',
    },
    setup: {
        attemptCost: 'Kosten per poging',
        attemptPays: 'P(poging betaalt uit)',
        attemptsAffordable: 'Betaalbare pogingen',
        batchNetNegative: 'P(batch netto < 0)',
        budget: 'Budget',
        budgetInfo: 'Wat je aan pogingen kunt uitgeven, in dollars.',
        budgetPlaceholder: 'Vul je budget in',
        budgetShort:
            'je hebt bij dit plan minstens {budget} ({attemptsText} {attempts, plural, one {poging} other {pogingen}}) nodig voor je drempel',
        budgetWithAttempts: '{budget} (pogingen: {attempts})',
        empty: 'Vul een budget in om de batch door te rekenen die je ermee koopt.',
        headline: 'hoofdcijfer',
        ignoresPayoutSize: 'houdt geen rekening met de payoutgrootte',
        info: 'Vul in wat je aan pogingen kunt uitgeven. De kaarten berekenen hoe waarschijnlijk die batch netto negatief eindigt en welk budget je drempel voor verliesrisico nodig heeft.',
        lossThreshold: 'Drempel voor verliesrisico',
        lossThresholdInfo:
            'Optioneel. De hoogste kans die je accepteert dat de batch netto negatief eindigt, van 0 tot 0,5. Leeg gebruikt de drempel uit je regelboek, als die er is.',
        lossThresholdPlaceholder: 'bijv. 0,1',
        maxAttempts:
            'Het maximale aantal pogingen in de calculator is {attempts}, maar de cijfers hieronder tellen elke simulatie als één poging. Zet het op 1 voor cijfers per poging.',
        minimumBudget: 'Minimaal budget voor je drempel',
        noPayout: 'P(geen payout uit {attempts} pogingen)',
        noPositiveEdge:
            'Geen positieve edge: geen enkel budget maakt dit veilig.',
        perAttempt: 'Per poging',
        thresholdNotSet: 'Drempel niet ingesteld',
        title: 'Opzet',
        useAvailable: 'Je beschikbare bankroll gebruiken ({amount})',
        yourBudget: 'Jouw budget',
    },
    setupRealized: {
        attemptPays: 'Gerealiseerde P(poging betaalt uit)',
        batchNetNegative: 'Gerealiseerde P(batch netto < 0)',
        emptyLead:
            'Gerealiseerde cijfers verschijnen zodra je kasboek een beëindigde poging bevat.',
        emptyTitle: 'Nog geen beëindigde pogingen',
        failure: 'Je gerealiseerde cijfers konden niet worden geladen.',
        heading: 'Gerealiseerd, uit je kasboek',
        label: 'Gerealiseerd',
        minimumBudget: 'Gerealiseerd minimaal budget',
        noPayout: 'Gerealiseerde P(geen payout uit {attempts} pogingen)',
        noPositiveEdge:
            'Gerealiseerd: geen positieve edge in je beëindigde pogingen, dus geen enkel budget maakt dit veilig.',
        sampleNote: '{note}. Er wordt geen kans of budget getoond.',
        sampleSize: 'n = {count}',
        source: 'Op basis van je beëindigde pogingen (n = {count}, gekopieerde accounts tellen één keer), doorgerekend met de kosten per poging van dit plan.',
    },
    strategy: {
        conflict: 'Strategie B: {warning}',
        heading: 'Strategie {label}',
        risk: 'Risico van strategie B',
        riskInfo:
            'Risico per trade voor strategie B, in dollars. Strategie A houdt het risico dat in de calculator staat.',
        riskPlaceholder: 'bijv. 500',
    },
    twoStrategies: {
        cycleDays: 'Cycluslengte {label}',
        cycleDaysInfo:
            'Optioneel. Handelsdagen per cyclus van strategie {label}.',
        cycleInfo:
            'Optioneel. Een deterministisch cijfer, geen voorspelling: de bankroll, één keer per cyclus over de horizon vermenigvuldigd met de cyclusfactor. Verschijnt zodra beide strategieën een factor en een lengte hebben.',
        cycleMultiple: 'Cyclusfactor {label}',
        cycleMultipleInfo:
            'Optioneel. Hoeveel keer zo groot de bankroll van strategie {label} per cyclus wordt.',
        empty: 'Vul een startbankroll, een horizon en een risico voor strategie B in om te vergelijken.',
        finalBankroll: 'Eindbankroll (P10 / P50 / P90)',
        horizon: 'Horizon',
        horizonInfo: HORIZON_INFO,
        illustration:
            'deterministische illustratie, geen voorspelling, strategie {label} ({cycle}): <figure></figure>',
        illustrationLabel: 'Illustratie van de cyclus in gesloten vorm',
        info: 'Vergelijkt strategie A (je huidige risico) met strategie B (een ander risico), met dezelfde seed en hetzelfde bankrollbeleid. Capaciteit, maandbudget, payoutvertraging en rondebudget komen uit Projectie.',
        reinvest: 'Deel herinvesteren',
        reinvestInfo: REINVEST_INFO,
        start: 'Startbankroll',
        startInfo: 'Het geld waarmee beide strategieën beginnen, in dollars.',
        title: 'Twee strategieën',
    },
};
