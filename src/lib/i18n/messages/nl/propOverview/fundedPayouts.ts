import { type propOverviewFundedPayoutsMessages } from '~/lib/i18n/messages/en/propOverview/fundedPayouts';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewFundedPayoutsMessages: Translated<
    typeof propOverviewFundedPayoutsMessages
> = {
    chartModeled: 'Payouts per funded account, verwacht',
    chartRealized: 'Payouts per funded account, eigen',
    differs: 'Echt anders dan verwacht: {realized} in plaats van {modeled}.',
    distributionTitle: 'Hoeveel payouts je kunt verwachten',
    emptyTitle: 'Nog geen funded account',
    modeledPending: 'Het verwachte aantal payouts wordt berekend.',
    modeledReady: 'Het verwachte aantal payouts komt uit de simulatie.',
    modeledValue: 'Verwachte payouts',
    noRealized: 'Eigen: nog geen funded account is oud genoeg.',
    ownCount:
        '{accounts, number} met {payouts, plural, =0 {geen} one {1 payout} other {{payouts, number}{isLast, select, yes {+} other {}} payouts}}',
    realizedCounts: 'Je eigen accounts',
    realizedValue: 'Eigen payouts',
    tooYoung: 'Accounts nog te nieuw',
    withoutPayout: 'Kans op geen payout',
};
