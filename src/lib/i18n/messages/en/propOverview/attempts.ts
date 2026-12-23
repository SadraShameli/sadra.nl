export const propOverviewAttemptsMessages = {
    averagePayout: 'Average payout',
    breakevenPassRate: 'Breakeven pass rate',
    countingNote:
        'Attempt throughput counts started attempts; cost per attempt counts decided attempts only, so the two rates do not cover the same attempts.',
    formulasLabel: 'Realized formula by plan',
    fundedValue: 'Funded value',
    fundedValueToCost: 'Funded value / attempt cost',
    margin: {
        above: 'Above breakeven',
        notAbove: 'Not above breakeven',
    },
    marginHeader: 'Margin above breakeven',
    modeledEv: 'Modeled EV per attempt',
    modeledEvNote:
        "Modeled EV per attempt: the engine's credit-free net per attempt; it ignores time and is not the ranking objective.",
    modeledFundedValue: 'Modeled funded value',
    modeledPayoutRate: 'Modeled payout rate',
    modeledPayoutsPerPaidFunded: 'Modeled payouts per paid funded',
    payoutsPerPaidFunded: 'Payouts per paid funded',
    perAttempt: '{amount} per attempt',
    realizedEv: 'Realized EV per attempt',
    realizedEvNote: 'Realized EV per attempt: ignores time.',
    realizedHorizon: {
        approximated:
            "No engine run is being compared, so this counts a funded account as decided once it has ended or is at least {days} calendar days past funding (an approximation of the simulator's default funded horizon of roughly one trading year); a younger funded account that is still open is listed open and left out of the payout counts, the realized funded value, the payouts per paid funded account and the average payout, while the payout rate counts an account that has already been paid as decided at once.",
        engine: "Realized figures use the engine's funded horizon of {tradingDays} trading days (about {calendarDays} calendar days), so each funded account is compared over the same window as the modeled run; a younger funded account that is still open is listed open and left out of the payout counts, the realized funded value, the payouts per paid funded account and the average payout, while the payout rate counts an account that has already been paid as decided at once.",
    },
    throughput: {
        byFirm: 'Attempts per month by firm',
        emptyTitle: 'No purchase or retry recorded yet',
        mean: 'Mean {mean} attempts per month{perFirm, select, none {} other {, {perFirm} per active firm per month}}.',
        meanByFirm: 'Mean attempts per month by firm',
        meanPerMonth: 'Mean per month',
        perMonth: 'Attempts per month',
    },
} as const;
