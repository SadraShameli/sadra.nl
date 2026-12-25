import { type economicsMessages } from '~/lib/i18n/messages/en/propToolPages/economics';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchEconomicsMessages: Translated<typeof economicsMessages> = {
    attemptPrice: 'Kosten per poging',
    averagePayout: 'Gemiddelde payout',
    breakevenPassRate:
        'Slagingspercentage voor break-even{hasLiveTransfer, select, yes { (met geld uit live)} other {}}',
    evPerAttempt: 'Verwacht per poging = {formula}',
    fundedTrials: '({count} funded accounts)',
    fundedValue: {
        'credit-free': 'Payouts van een funded account in {days} dagen',
    },
    fundedValueToCost:
        'Payouts per $ 1 kosten{hasLiveTransfer, select, yes { (met geld uit live)} other {}}',
    payoutGivenFunded: 'Kans op een payout als je funded bent',
    payoutsPerPaidFunded: 'Payouts per account dat uitbetaalt',
    perAttemptPass: 'Kans om te slagen',
    ratio: '{ratio}, na kosten {net}',
    title: 'Kosten en opbrengst per poging',
    trials: '({count} simulaties)',
};
