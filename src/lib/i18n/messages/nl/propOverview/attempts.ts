import { type propOverviewAttemptsMessages } from '~/lib/i18n/messages/en/propOverview/attempts';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewAttemptsMessages: Translated<
    typeof propOverviewAttemptsMessages
> = {
    averagePayout: 'Gemiddelde payout',
    breakevenPassRate: 'Slagingspercentage voor break-even',
    countingNote:
        'Het aantal pogingen telt alles wat je begon, de kosten alleen pogingen die zijn afgelopen.',
    finished: 'Afgeronde pogingen',
    finishedNote:
        'Een afgeronde poging is een mislukte evaluatie, of een funded account dat is beëindigd of al minstens {days, number} dagen funded is. De kosten per poging tellen elke geslaagde of mislukte evaluatie mee, dus die kunnen er al zijn voordat een poging is afgerond.',
    formulasLabel: 'Je resultaat per plan',
    fundedValue: 'Payouts per funded account',
    fundedValueToCost: 'Payouts per $ 1 kosten',
    margin: {
        above: 'Boven break-even',
        notAbove: 'Niet boven break-even',
    },
    marginHeader: 'Vergeleken met break-even',
    modeledEv: 'Verwacht per poging',
    modeledEvNote:
        'Verwacht per poging komt uit de simulatie. Het telt niet mee hoelang een poging duurt.',
    modeledFundedValue: 'Verwachte payouts per funded account',
    modeledPayoutRate: 'Verwacht deel met een payout',
    modeledPayoutsPerPaidFunded: 'Verwacht aantal payouts',
    payoutsPerPaidFunded: 'Payouts per account dat uitbetaalt',
    perAttempt: '{amount} per poging',
    realizedEv: 'Eigen resultaat per poging',
    realizedEvNote:
        'Eigen resultaat per poging komt uit je accounts. Het telt niet mee hoelang een poging duurt.',
    realizedHorizon: {
        approximated:
            'Een funded account telt mee zodra het is afgelopen of {days} dagen oud is.',
        engine: 'Een funded account telt mee zodra het is afgelopen of {calendarDays} dagen oud is ({tradingDays} handelsdagen), dezelfde periode als in de simulatie.',
    },
    throughput: {
        byFirm: 'Pogingen per maand per firm',
        emptyTitle: 'Nog geen pogingen',
        mean: 'Gemiddeld {mean} pogingen per maand{perFirm, select, none {} other {, {perFirm} per firm}}.',
        meanByFirm: 'Gemiddeld aantal pogingen per maand per firm',
        meanPerMonth: 'Gemiddeld per maand',
        perMonth: 'Pogingen per maand',
    },
};
