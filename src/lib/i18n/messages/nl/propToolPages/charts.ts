import { type chartMessages } from '~/lib/i18n/messages/en/propToolPages/charts';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchChartMessages: Translated<typeof chartMessages> = {
    axis: {
        breakEvenMonth: 'Break-even-maand',
        budget: 'Budget',
        daysToFunded: 'Verwachte dagen tot funded',
        daysToPass: 'Dagen tot geslaagd',
        finalBalance: 'Eindsaldo',
        monthlyNet: 'Netto per maand',
        months: 'Maanden',
        monthTick: '{months} mnd',
        tradingDay: 'Handelsdag',
        trials: 'Simulaties',
    },
    empty: {
        noBreakEven:
            'Geen enkele simulatie kreeg binnen deze horizon een positieve cashflow',
        noData: 'Nog geen simulatiegegevens',
        noFrontier: 'Geen punten op de frontier',
        noPassingTrials: 'Nog geen geslaagde simulaties',
    },
    line: {
        breakEven: 'Break-even',
        bustLimit: 'Drawdownlimiet',
        drawdown: 'Drawdown',
        start: 'Start',
        target: 'Doel',
    },
    series: {
        bankrollBand: 'P10 tot P90',
        cumulativePassRate: 'Cumulatief % geslaagd',
        cumulativePayout: 'Cumulatieve payouts',
        cumulativeSpend: 'Cumulatieve uitgaven',
        expectedMonthlyNet: 'Verwacht netto per maand',
        expectedNet: 'Verwacht netto',
        expectedPayouts: 'Verwachte payouts',
        expectedSpend: 'Verwachte uitgaven',
        frontier: 'Efficiënte frontier',
        medianBankroll: 'Mediaan van de bankroll',
        medianDrawdown: 'Mediaan van de drawdown',
        medianNet: 'Mediaan van het netto',
        medianPath: 'Mediaan van het verloop',
        netBand: 'P10–P90',
        netRange: 'Netto P10 tot P90',
        passingTrials: 'Geslaagde simulaties',
        sampleDrawdown: 'Drawdown van één simulatie',
        samplePath: 'Verloop van één simulatie',
        trials: 'Simulaties',
    },
};
