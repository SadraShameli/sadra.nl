import { type bankrollMessages } from '~/lib/i18n/messages/en/propToolPages/bankroll';
import { type Translated } from '~/lib/i18n/messages/Translated';

const HORIZON_INFO = 'Hoe ver je vooruit kijkt.';
const REINVEST_INFO =
    'Het deel van elke payout voor nieuwe pogingen, van 0 tot 1. Leeg betekent dat je alles houdt.';

export const dutchBankrollMessages: Translated<typeof bankrollMessages> = {
    batch: {
        attempts: 'Pogingen',
        attemptsInfo: 'Hoeveel pogingen je wilt kopen.',
        attemptsPlaceholder: 'Bijvoorbeeld 40',
        compoundDistribution: 'Uit de simulatie',
        crossCheck: 'Snelle schatting',
        crossCheckCaption: 'Alleen om mee te vergelijken',
        empty: 'Vul een aantal pogingen in om het resultaat te zien.',
        fundedValueRatio: 'Payouts per $ 1 kosten',
        info: 'Wat een vast aantal pogingen oplevert en de kans dat ze samen geld verliezen.',
        lossProbability: 'Kans op verlies',
        meanNet: 'Verwacht netto',
        title: 'Een aantal pogingen',
    },
    curve: {
        attempts: 'Pogingen',
        budget: 'Budget',
        budgets: 'Budgetten',
        budgetsInfo: 'Tot {max} bedragen in dollars, met puntkomma’s ertussen.',
        budgetsPlaceholder: 'Bijvoorbeeld 5000; 10000; 20000',
        empty: 'Vul budgetten in om te zien wat elk budget oplevert.',
        expectedNet: 'Verwacht netto',
        expectedPayouts: 'Verwachte payouts',
        expectedSpend: 'Verwachte uitgaven',
        info: 'Hoeveel pogingen je met elk budget koopt en wat ze opleveren.',
        lossProbability: 'Kans op verlies',
        netP10: 'Netto, slecht scenario',
        netP90: 'Netto, goed scenario',
        notPriced: 'Dit budget is niet berekend.',
        table: 'Uitgaven en payouts per budget',
        title: 'Uitgaven en payouts',
        tooMany: 'Vul hoogstens {max} budgetten in.',
    },
    cycle: {
        days: 'Dagen per cyclus',
        daysInfo: 'Optioneel. Handelsdagen in één cyclus.',
        description: '× {multiple} per {days} handelsdagen',
        heading: 'Je eigen groei',
        illustration:
            'Voorbeeld met je eigen groei, geen voorspelling ({cycle}): <figure></figure>',
        info: 'Optioneel. Vul in hoeveel je bankroll volgens jou per cyclus groeit en zie waar dat uitkomt.',
        multiple: 'Groei per cyclus',
        multipleInfo: 'Optioneel. 2 betekent dat de bankroll verdubbelt.',
    },
    emptyTitle: 'Nog geen resultaat',
    growth: {
        measuredCycleDays: 'Dagen per cyclus',
        multiple: 'Groei van de bankroll',
    },
    levers: {
        bankroll: 'Bankroll',
        bankrollInfo: 'Het bedrag dat je kunt verliezen, in dollars.',
        bankrollPlaceholder: 'Vul je bankroll in',
        deltaEvPerAttempt: 'Verwacht per poging',
        deltaLossRisk: 'Verschil in kans op verlies',
        deltaMonthlyNet: 'Verschil in netto per maand',
        deltaPass: 'Verschil in kans om te slagen',
        deltaPays: 'Verschil in kans op een payout',
        empty: 'Vul je bankroll in en minstens één lijst met waarden om te proberen.',
        info: 'Verander steeds één ding en zie wat het met je resultaten doet.',
        kind: {
            base: 'Zoals het nu is',
            'request-size': 'Bedrag per payout',
            risk: 'Risico',
            'trades-per-day': 'Trades per dag',
        },
        label: {
            conflictsWithEvalSizing: 'Niet volgens je regels voor evals',
            requestUnchanged: 'Je payoutbedrag blijft gelijk',
        },
        lever: 'Wat verandert',
        lossRisk: 'Kans op verlies',
        note: 'Opmerking',
        requestSizes: 'Bedrag per payout',
        requestSizesInfo:
            'Bedragen om te proberen in dollars, met puntkomma’s ertussen.',
        requestSizesPlaceholder: 'Bijvoorbeeld 500; 1000',
        risks: 'Risico per trade',
        risksInfo:
            'Bedragen om te proberen in dollars, met puntkomma’s ertussen.',
        risksPlaceholder: 'Bijvoorbeeld 200; 300',
        title: 'Wat als je één ding verandert',
        tradesPerDay: 'Trades per dag',
        tradesPerDayInfo: 'Aantallen om te proberen, met puntkomma’s ertussen.',
        tradesPerDayPlaceholder: 'Bijvoorbeeld 1; 2',
        value: 'Waarde',
    },
    listIssue: {
        numbers: 'Vul getallen boven 0 in, met puntkomma’s ertussen.',
        'whole-numbers':
            'Vul hele getallen boven 0 in, met puntkomma’s ertussen.',
    },
    notSet: 'Niet ingesteld',
    projection: {
        bankrollP10: 'Slecht scenario',
        bankrollP50: 'Midden',
        bankrollP90: 'Goed scenario',
        capacity: 'Accounts tegelijk',
        capacityInfo:
            'Optioneel. Het hoogste aantal accounts tegelijk, evals meegerekend. Leeg betekent wat het plan toestaat.',
        cardsBought: 'Gekochte pogingen',
        empty: 'Vul een startbankroll en een periode in.',
        finalNetNegative: 'Kans op verlies aan het einde',
        horizon: 'Handelsdagen',
        horizonInfo: HORIZON_INFO,
        info: 'Wat er gebeurt als je payouts gebruikt om nieuwe pogingen te kopen.',
        month: 'Maand',
        monthDay: '{month} (dag {day})',
        monthEnds: 'Bankroll aan het eind van elke maand',
        monthEndTable: 'Bankroll per maand',
        monthlyBudget: 'Maandbudget',
        monthlyBudgetInfo:
            'Optioneel. Het meeste dat je in één maand aan nieuwe pogingen uitgeeft.',
        pathRuin: 'Kans dat de bankroll opraakt',
        payoutLag: 'Dagen tot een payout binnen is',
        payoutLagInfo:
            'Handelsdagen tussen een payout en het geld op je rekening. Leeg betekent 0.',
        payoutsP50: 'Payouts',
        reinvest: 'Deel dat je opnieuw gebruikt',
        reinvestInfo: REINVEST_INFO,
        roundBudget: 'Totaal budget',
        roundBudgetInfo:
            'Optioneel. Het meeste dat je in de hele periode aan pogingen uitgeeft.',
        spendP50: 'Uitgaven',
        start: 'Startbankroll',
        startInfo: 'Het geld waarmee je begint, in dollars.',
        title: 'Vooruitkijken',
    },
    rulebook: {
        notice: {
            'default-failed':
                'Je regelboek kon niet worden geladen, dus de standaardregels worden gebruikt.',
            'default-loading':
                'Je regelboek wordt geladen. Tot dan gelden de standaardregels.',
            'default-session-failed':
                'Niet te controleren of je bent ingelogd, dus de standaardregels worden gebruikt.',
            'default-session-pending':
                'We controleren of je bent ingelogd. Tot dan gelden de standaardregels.',
            'user-outdated':
                'Je regelboek kon niet worden vernieuwd, dus een eerdere versie wordt gebruikt.',
        },
        owner: { default: 'de standaardregels', user: 'je regelboek' },
    },
    sameEv: {
        bankroll: 'Bankroll',
        bankrollInfo:
            'Het bedrag waaruit beide strategieën uitgeven, in dollars.',
        bankrollPlaceholder: 'Vul je bankroll in',
        empty: 'Vul je bankroll en een risico voor strategie B in.',
        evPerAttempt: 'Verwacht per poging',
        info: 'Twee risico’s kunnen per poging evenveel opleveren, terwijl je bij één ervan veel vaker je bankroll verliest.',
        lossRisk: 'Kans op verlies',
        noPayout: 'Kans op geen payout',
        title: 'Zelfde resultaat, ander risico',
    },
    setup: {
        attemptCost: 'Kosten per poging',
        attemptPays: 'Kans dat een poging uitbetaalt',
        attemptsAffordable: 'Pogingen die je kunt kopen',
        batchNetNegative: 'Kans op verlies',
        budget: 'Budget',
        budgetInfo: 'Wat je aan pogingen kunt uitgeven, in dollars.',
        budgetPlaceholder: 'Vul je budget in',
        budgetShort:
            'Je hebt minstens {budget} ({attemptsText} {attempts, plural, one {poging} other {pogingen}}) nodig voor de kans op verlies die je accepteert',
        budgetWithAttempts:
            '{budget} ({attempts, select, 1 {1 poging} other {{attempts} pogingen}})',
        empty: 'Vul een budget in om te zien wat je ermee kunt.',
        headline: 'Belangrijkste cijfer',
        ignoresPayoutSize: 'Kijkt niet naar de grootte van payouts',
        info: 'Hoe groot de kans is dat je met dit budget geld verliest en hoeveel je nodig hebt om veiliger te zijn.',
        lossThreshold: 'Geaccepteerde kans op verlies',
        lossThresholdInfo:
            'Optioneel. Van 0 tot 0,5, dus 0,1 is 10%. Leeg gebruikt je regelboek.',
        lossThresholdPlaceholder: 'Bijvoorbeeld 0,1',
        maxAttempts:
            'Je invoer staat {attempts, select, 1 {1 poging} other {{attempts} pogingen}} toe, maar deze cijfers tellen één poging tegelijk.',
        minimumBudget: 'Budget dat je nodig hebt',
        noPayout:
            'Kans op geen payout in {attempts, select, 1 {1 poging} other {{attempts} pogingen}}',
        noPositiveEdge:
            'Je verliest gemiddeld geld, dus geen enkel budget maakt dit veilig.',
        perAttempt: 'Per poging',
        thresholdNotSet: 'Niet ingevuld',
        title: 'Je budget',
        useAvailable: 'Je beschikbare bankroll gebruiken ({amount})',
        yourBudget: 'Je budget',
    },
    setupRealized: {
        attemptPays: 'Pogingen die uitbetaalden',
        batchNetNegative: 'Kans op verlies',
        emptyLead:
            'Je eigen cijfers verschijnen zodra een poging is afgelopen.',
        emptyTitle: 'Nog geen afgelopen pogingen',
        failure: 'Je eigen cijfers konden niet worden geladen.',
        heading: 'Uit je eigen accounts',
        label: 'Eigen',
        minimumBudget: 'Budget dat je nodig hebt',
        noPayout:
            'Kans op geen payout in {attempts, select, 1 {1 poging} other {{attempts} pogingen}}',
        noPositiveEdge:
            'Je afgelopen pogingen verloren gemiddeld geld, dus geen enkel budget maakt dit veilig.',
        sampleNote: '{note}.',
        sampleSize: '{count, select, 1 {1 poging} other {{count} pogingen}}',
        source: 'Op basis van {count} afgelopen pogingen; gekopieerde accounts tellen één keer.',
    },
    strategy: {
        conflict: 'Strategie B: {warning}',
        heading: 'Strategie {label}',
        risk: 'Risico van strategie B',
        riskInfo:
            'Risico per trade in dollars. Strategie A gebruikt het risico uit je invoer.',
        riskPlaceholder: 'Bijvoorbeeld 500',
    },
    twoStrategies: {
        cycleDays: 'Dagen per cyclus {label}',
        cycleDaysInfo:
            'Optioneel. Handelsdagen in één cyclus van strategie {label}.',
        cycleInfo:
            'Optioneel. Vul voor beide strategieën je eigen groei per cyclus in om ze te vergelijken.',
        cycleMultiple: 'Groei per cyclus {label}',
        cycleMultipleInfo:
            'Optioneel. 2 betekent dat de bankroll van strategie {label} verdubbelt.',
        empty: 'Vul een startbankroll, een periode en een risico voor strategie B in.',
        finalBankroll: 'Bankroll aan het einde (slecht, midden, goed)',
        horizon: 'Handelsdagen',
        horizonInfo: HORIZON_INFO,
        illustration:
            'Voorbeeld met je eigen groei, strategie {label} ({cycle}): <figure></figure>',
        illustrationLabel: 'Voorbeeld met je eigen groei',
        info: 'Vergelijkt je huidige risico (A) met een ander risico (B). De andere instellingen komen uit “Vooruitkijken”.',
        reinvest: 'Deel dat je opnieuw gebruikt',
        reinvestInfo: REINVEST_INFO,
        start: 'Startbankroll',
        startInfo: 'Het geld waarmee beide strategieën beginnen, in dollars.',
        title: 'Twee strategieën',
    },
};
