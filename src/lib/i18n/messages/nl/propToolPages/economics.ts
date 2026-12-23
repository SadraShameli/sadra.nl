import { type economicsMessages } from '~/lib/i18n/messages/en/propToolPages/economics';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchEconomicsMessages: Translated<typeof economicsMessages> = {
    attemptPrice: 'Prijs per poging',
    averagePayout: 'Gemiddelde payout',
    breakevenPassRate:
        'Break-even slagingspercentage{hasLiveTransfer, select, yes { (incl. cash uit live-overgang)} other {}}',
    evPerAttempt: 'EV per poging = {formula}',
    fundedTrials: '(n = {count} funded simulaties)',
    fundedValue: {
        'credit-free':
            'Funded waarde (horizon van {days} dagen, netto zonder credit)',
    },
    fundedValueToCost:
        'Funded waarde / kosten per poging{hasLiveTransfer, select, yes { (incl. cash uit live-overgang)} other {}}',
    payoutGivenFunded: 'P(payout | funded)',
    payoutsPerPaidFunded: 'Payouts per uitbetalend funded account',
    perAttemptPass: 'Geslaagd per poging',
    ratio: '{ratio}, netto {net}',
    title: 'Economie van een poging',
    trials: '(n = {count} simulaties)',
};
