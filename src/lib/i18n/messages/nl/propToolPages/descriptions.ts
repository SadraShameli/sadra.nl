import { type descriptionMessages } from '~/lib/i18n/messages/en/propToolPages/descriptions';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchDescriptionMessages: Translated<typeof descriptionMessages> =
    {
        inputHint: {
            maxEvalDays: 'Een eval die langer duurt, telt als mislukt.',
        },
        kpi: {
            avgDaysToPass:
                'Handelsdagen in de simulaties die de eval haalden. Het getal is het middelste: de helft slaagt sneller, de helft later.',
            breakEven:
                'De winst op een funded account waarmee je al je kosten terugverdient.',
            breakevenPassRate:
                'Hoe vaak je de eval moet halen om de kosten terug te verdienen. Daarboven verdien je geld.',
            daysToPass:
                'Hoe lang het duurt om de eval te halen. Een smalle grafiek betekent dat het elke keer ongeveer even lang duurt.',
            evalPass:
                'Hoeveel simulaties het winstdoel halen, binnen de regels en op tijd.',
            evPerAttempt:
                'Wat één poging gemiddeld oplevert, na alle kosten. Het telt niet mee hoelang de poging duurt.',
            expectancy:
                'Wat je gemiddeld per trade verdient. Boven 0 maak je winst.',
            expectedAttempts:
                'Hoeveel pogingen je gemiddeld nodig hebt tot je de eval haalt.',
            expectedSpend:
                'Wat je gemiddeld uitgeeft, inclusief resets. Het tweede bedrag is genoeg in 9 van de 10 gevallen.',
            finalBalance: 'Waar het saldo in alle simulaties uitkomt.',
            firstPayout:
                'De gemiddelde handelsdag van de eerste payout, geteld vanaf het begin van de eval.',
            fundedSurvival:
                'Hoeveel simulaties de eval halen en daarna het funded account houden.',
            maxDrawdown:
                'De grootste daling vanaf het hoogste saldo; payouts tellen niet mee. Die kan groter zijn dan de verlieslimiet, omdat die limiet op een gegeven moment stopt met stijgen of pas aan het einde van de dag meebeweegt.',
            maxLosingStreak:
                'De meeste verliestrades op rij. In 19 van de 20 simulaties is het het tweede getal of minder.',
            monthlyNet:
                'Wat je gemiddeld per maand verdient, na alle kosten en verloren pogingen. Een maand is {days} handelsdagen.',
            payoutProbabilityGivenFunded:
                'Hoeveel funded accounts minstens één payout krijgen.',
            payoutsPerFundedAccount:
                'Het gemiddelde aantal payouts van een funded account. Accounts zonder payout tellen als 0.',
            profitFactor:
                'Alles wat je wint gedeeld door alles wat je verliest. Boven 1,5 is gezond, onder 1 verlies je geld.',
            rewardToRisk:
                'Wat je op een winnende trade wint vergeleken met wat je op een verliezende verliest. Bij 2:1 win je twee keer zoveel.',
            risk5Losses:
                'Hoeveel simulaties minstens 5 verliestrades op rij hebben.',
            roiOnCost:
                'Nettowinst als percentage van de kosten die je betaalde.',
            totalCost:
                'Alle kosten van één cyclus gemiddeld: de eval, nieuwe pogingen en de activatie.',
            tradesPerPass:
                'Het gemiddelde aantal evaltrades tot je de eval haalt.',
        },
        panel: {
            cashFlow:
                'Je geld in de tijd: je koopt evals, begint opnieuw na verlies en ontvangt payouts. In de band liggen 8 van de 10 uitkomsten, de lijn is de middelste.',
            'days-to-pass-hist':
                'Hoeveel handelsdagen het duurt om de eval te halen. Een lange staart rechts betekent dat sommige pogingen heel lang duren.',
            drawdown:
                'Hoe ver elk gesimuleerd account onder zijn hoogste saldo staat; payouts tellen niet mee. Een funded account begint weer op $ 0. Als de tijd voor de eval op is, gaan alleen funded accounts door, dus de dikke lijn kan verspringen.',
            drawdownDuration:
                'Dagen onder de top, dagen tot een nieuwe top en de winst die je nodig hebt om terug te komen.',
            equity: 'Elke dunne lijn is één gesimuleerd account, de dikke lijn is de middelste. Als de tijd voor de eval op is, gaan alleen funded accounts door. Die begonnen weer op het startsaldo, dus de dikke lijn kan dalen zonder verlies.',
            'final-balance-hist':
                'Waar het saldo in alle simulaties uitkomt. Twee pieken betekenen dat accounts de eval halen of verloren gaan.',
            firmComparison:
                'Je invoer bij elke firm, met het plan dat het dichtst bij je accountgrootte ligt.',
            optimalRiskSweep:
                'Je invoer met 10 verschillende risico’s per trade. De ster staat bij het beste risico voor je doel; je eigen regels tellen daarin niet mee.',
            'pass-rate':
                'Hoeveel simulaties op elke dag de eval hebben gehaald.',
            'payout-count':
                'Hoeveel payouts een funded account krijgt. De balk bij 0 is de kans op geen payout.',
            planComparison:
                'Alle plannen van deze firm met jouw invoer. Winstdoel/drawdown toont hoeveel winst je nodig hebt vergeleken met wat je mag verliezen: {scale}.',
            portfolio:
                'Zet accounts van verschillende firms bij elkaar en zie wat ze samen kosten en opleveren.',
            resilience:
                'Hoeveel je account overleeft naast de slechtste reeks in de simulatie, en welk risico nog veilig is.',
            returnsBreakdown:
                'Wat je per jaar, maand en week verdient, en wat één gehaalde eval vraagt.',
            riskReturn:
                'Vergelijkt wat je verdient met hoeveel het saldo beweegt en daalt. Hoger is beter, behalve bij de Ulcer-index: daar is lager beter.',
            ruleStressTest:
                'Je netto per maand met lagere limieten, een hoger winstdoel en een kleiner deel van de payouts.',
            sensitivityFundedSurvival:
                'De kans om de eval te halen en funded te blijven, per winstpercentage en opbrengst/risico.',
            sensitivityNet:
                'Wat je per maand verdient, per winstpercentage en opbrengst/risico.',
            sensitivityPass:
                'De kans om de eval te halen, per winstpercentage en opbrengst/risico. Hoe sterker de tint, hoe groter de kans. Je eigen vak heeft een rand.',
            strategyAnalysis:
                'Hoeveel je per trade verdient, hoe zeker dat is en hoe het zich tot het risico verhoudt.',
            strategyDNA:
                'Wat je per trade verdient en hoe ver je winstpercentage boven break-even ligt. Kelly is het risico dat geld in theorie het snelst laat groeien; de meeste traders nemen de helft.',
            tailRisk:
                'Het verlies in de slechtste 5% en 1% van de simulaties, en de kans op een grote winst.',
        },
    };
