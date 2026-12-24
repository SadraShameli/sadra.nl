import { type propOverviewAttemptsMessages } from '~/lib/i18n/messages/en/propOverview/attempts';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewAttemptsMessages: Translated<
    typeof propOverviewAttemptsMessages
> = {
    averagePayout: 'Gemiddelde payout',
    breakevenPassRate: 'Break-even-slagingspercentage',
    countingNote:
        'Het aantal pogingen telt gestarte pogingen; de kosten per poging tellen alleen afgeronde pogingen, dus de twee cijfers gaan niet over dezelfde pogingen.',
    formulasLabel: 'Gerealiseerde formule per plan',
    fundedValue: 'Funded waarde',
    fundedValueToCost: 'Funded waarde / kosten per poging',
    margin: {
        above: 'Boven break-even',
        notAbove: 'Niet boven break-even',
    },
    marginHeader: 'Marge boven break-even',
    modeledEv: 'Gemodelleerde EV per poging',
    modeledEvNote:
        'Gemodelleerde EV per poging: het netto per poging zonder credit volgens de engine; het houdt geen rekening met tijd en is niet het doel waarop wordt gerangschikt.',
    modeledFundedValue: 'Gemodelleerde funded waarde',
    modeledPayoutRate: 'Gemodelleerd payoutpercentage',
    modeledPayoutsPerPaidFunded:
        'Gemodelleerde payouts per uitbetalend funded account',
    payoutsPerPaidFunded: 'Payouts per uitbetalend funded account',
    perAttempt: '{amount} per poging',
    realizedEv: 'Gerealiseerde EV per poging',
    realizedEvNote:
        'Gerealiseerde EV per poging: houdt geen rekening met tijd.',
    realizedHorizon: {
        approximated:
            'Er wordt geen enginerun vergeleken, dus een funded account telt hier als afgerond zodra het is geëindigd of minstens {days} kalenderdagen funded is (een benadering van de standaard funded horizon van de simulator, ongeveer één handelsjaar); een jonger funded account dat nog open is staat als open in de lijst en telt niet mee in de aantallen payouts, de gerealiseerde funded waarde, de payouts per uitbetalend funded account en de gemiddelde payout, terwijl het payoutpercentage een account dat al is uitbetaald meteen als afgerond telt.',
        engine: 'Gerealiseerde cijfers gebruiken de funded horizon van de engine van {tradingDays} handelsdagen (ongeveer {calendarDays} kalenderdagen), dus elk funded account wordt over dezelfde periode vergeleken als de gemodelleerde run; een jonger funded account dat nog open is staat als open in de lijst en telt niet mee in de aantallen payouts, de gerealiseerde funded waarde, de payouts per uitbetalend funded account en de gemiddelde payout, terwijl het payoutpercentage een account dat al is uitbetaald meteen als afgerond telt.',
    },
    throughput: {
        byFirm: 'Pogingen per maand per firm',
        emptyTitle: 'Nog geen aankoop of nieuwe poging vastgelegd',
        mean: 'Gemiddeld {mean} pogingen per maand{perFirm, select, none {} other {, {perFirm} per actieve firm per maand}}.',
        meanByFirm: 'Gemiddeld aantal pogingen per maand per firm',
        meanPerMonth: 'Gemiddeld per maand',
        perMonth: 'Pogingen per maand',
    },
};
