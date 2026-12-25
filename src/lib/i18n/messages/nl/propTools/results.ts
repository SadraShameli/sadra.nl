import { type propToolsResultsMessages } from '~/lib/i18n/messages/en/propTools/results';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropToolsResultsMessages: Translated<
    typeof propToolsResultsMessages
> = {
    chart: {
        heading: 'Grafieken',
        label: 'Soort grafiek',
        nothing: 'Met deze invoer is er niets om te tonen.',
        selector: {
            'days-to-pass-hist': 'Dagen tot gehaald',
            drawdown: 'Drawdown',
            equity: 'Saldo',
            'final-balance-hist': 'Saldo aan het einde',
            'pass-rate': 'Gehaald per dag',
            'payout-count': 'Aantal payouts',
        },
        startingBalance: 'Startsaldo',
        subtitle: {
            'days-to-pass-hist': 'De {count} simulaties die de eval haalden',
            drawdown:
                '{count} gesimuleerde accounts, onder hun hoogste saldo; de dikke lijn is de middelste van wat nog open is',
            equity: '{count} gesimuleerde accounts, de dikke lijn is de middelste van wat nog open is',
            'final-balance-hist': '{count} simulaties',
            'pass-rate': '{count} simulaties die de eval haalden, opgeteld',
            'payout-count': 'De {count} funded accounts',
        },
    },
    percentileBar: {
        hint: 'De balk bevat de middelste helft van de resultaten. P5 en P95: 1 op 20 eindigt eronder of erboven.',
    },
    results: {
        activation: 'Activatie',
        attempts: 'Verwacht aantal pogingen',
        breakEven: 'Break-even',
        breakEvenSub: 'Funded winst om de kosten terug te verdienen',
        cycleEconomics: 'Cijfers per cyclus',
        daysToPass: 'Dagen tot gehaald (midden)',
        daysToPassInfo:
            'Gemiddeld <average></average>. Een kwart slaagt binnen <quick></quick>, een kwart heeft meer dan <slow></slow> nodig.',
        delta: '{delta} vergeleken met vastgezet{verdict, select, better {, beter} other {, slechter}}',
        evalFee: 'Evalkosten',
        evPerAttempt: 'Verwacht per poging',
        firstPayout: 'Eerste payout',
        firstPayoutDay: 'Dag {day}',
        fixedCost: 'Elke keer hetzelfde',
        fundedResetFees: 'Kosten van funded resets',
        fundedSurviveInfo:
            '{survived} blijven funded · {busted} gaan later verloren',
        fundedSurviveSub: '{busted} gaan later verloren',
        grossSpend: 'Totale uitgaven',
        maxDrawdown: 'Grootste drawdown',
        maxLosingStreak: 'Meeste verliezen op rij',
        maxLosingStreakSub: 'Midden / slechtste 5%',
        meanP90: 'Gemiddeld {mean} · 9 op 10 heeft {p90} of minder nodig',
        minDays: 'Minstens {days} nodig',
        monthlyNet: 'Netto per maand',
        monthlyNetCaption: 'Na alle kosten en verloren pogingen',
        monthlyNetInfo:
            'Eén cyclus{hasCopies, select, yes { van alle {accounts} accounts} other {}}: payouts {gross}{hasLive, select, yes { + live {live}} other {}} − kosten {cost} = netto {net}. {hasCredit, select, yes {Met {credit} die aan het einde nog openstaat en} other {Met}} {days} handelsdagen per cyclus is dat {month} per maand.',
        monthlyNetSub: 'Payouts per cyclus {amount}',
        noMinDays: 'Geen minimum aantal dagen',
        outcome: 'Uitkomst',
        outcomeInfo:
            '{pass} halen de eval · {survive} blijven funded · {bustedFunded} gaan funded verloren · {bust} gaan in de eval verloren · {timeout} hebben te weinig tijd',
        outcomeSub: '{bust} verloren · {timeout} te weinig tijd',
        outdated:
            'Dit zijn de resultaten van je laatste geldige invoer. Verbeter het gemarkeerde veld om ze bij te werken.',
        outdatedShort: 'Resultaten van je laatste geldige invoer',
        p50: 'Bij de helft is dat {value} of minder',
        p50p95: 'Midden {p50} · slechtste 5% {p95}',
        p90: '9 op 10 heeft {value} of minder nodig',
        p90Budget: '9 op 10 betaalt {amount} of minder',
        pin: 'Resultaat vastzetten',
        pinHint:
            'Zet een resultaat vast om het volgende ermee te vergelijken. Het blijft staan tot je de calculator verlaat.',
        pinned: 'Vastgezet: {plan}, vergeleken met je huidige invoer',
        resetFees: 'Resetkosten',
        risk5Losses: 'Kans op 5 verliezen op rij',
        risk5LossesRare: '10 op rij: zelden',
        risk5LossesSub: '10 op rij: {percent}',
        riskAndReturn: 'Risico en rendement',
        roiOnCost: 'Rendement op kosten',
        roiOnCostSub: 'Netto {amount} per cyclus',
        subscription: 'Abonnement',
        subscriptionPerFunded: 'Maandkosten per funded account',
        title: 'Resultaten',
        totalAvg: 'Gemiddeld totaal',
        tradesPerPass: 'Trades om de eval te halen',
        tradesPerPassSub: 'Als je de eval haalt',
        unchanged: 'Gelijk aan vastgezet',
        unpin: 'Losmaken',
    },
};
