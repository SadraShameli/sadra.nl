import { type propOverviewAttemptsMessages } from '~/lib/i18n/messages/en/propOverview/attempts';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewAttemptsMessages: Translated<
    typeof propOverviewAttemptsMessages
> = {
    averagePayout: 'Gemiddelde payout',
    breakevenPassRate: 'Slagingspercentage voor break-even',
    countingNote:
        'Het aantal pogingen telt alles wat je begon, de kosten alleen beëindigde pogingen.',
    durationNote: 'Hoelang een poging duurt, telt niet mee.',
    endedNote:
        'Het aantal pogingen telt alleen wat je haalde of verloor, niet de evals die nog lopen. Een account zonder plan uit de lijst telt altijd als één.',
    finished: 'Beëindigde pogingen',
    finishedNote:
        'Een beëindigde poging is een mislukte eval, of een funded account dat meetelt.',
    fundedValue: 'Payouts per funded account',
    fundedValueToCost: 'Payouts zodra je funded bent',
    info: 'Wat één poging gemiddeld oplevert, payouts min kosten: die van jou naast de simulatie. Boven $ 0 is goed.',
    margin: {
        above: 'Boven break-even',
        notAbove: 'Niet boven break-even',
    },
    marginHeader: 'Vergeleken met break-even',
    modeledEv: 'Verwacht per poging, één account',
    modeledFundedValue: 'Verwachte payouts per funded account',
    modeledPayoutRate: 'Verwacht deel met een payout',
    modeledPayoutsPerPaidFunded: 'Verwacht aantal payouts',
    payoutsPerPaidFunded: 'Payouts per account dat uitbetaalt',
    perAttempt: '{amount} per poging',
    realizedEv: 'Eigen resultaat per poging',
    realizedHorizon: {
        approximated:
            'Een funded account telt mee zodra het is beëindigd of {days} dagen oud is.',
        engine: 'Een funded account telt mee zodra het is beëindigd of {calendarDays} dagen oud is ({tradingDays} handelsdagen), dezelfde periode als in de simulatie.',
    },
    throughput: {
        emptyTitle: 'Nog geen pogingen',
        meanPerMonth: 'Gemiddeld per maand',
        total: 'Alle firms',
    },
};
