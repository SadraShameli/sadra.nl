import { type propOverviewFundedPayoutsMessages } from '~/lib/i18n/messages/en/propOverview/fundedPayouts';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewFundedPayoutsMessages: Translated<
    typeof propOverviewFundedPayoutsMessages
> = {
    chartModeled: 'Payouts per funded account, verwacht',
    chartRealized: 'Payouts per funded account, eigen',
    differs: 'Echt anders dan verwacht: {realized} in plaats van {modeled}.',
    distributionTitle: '{plan}: aantal payouts',
    emptyTitle: 'Nog geen funded account',
    modeledPending: 'Het verwachte aantal payouts wordt berekend.',
    modeledReady: 'Het verwachte aantal payouts komt uit de simulatie.',
    modeledShare: '{plan} (verwacht)',
    modeledUnavailable: 'Verwacht:',
    modeledValue: 'Verwachte payouts',
    noModeled: 'Verwacht: niet beschikbaar voor dit plan.',
    noRealized: 'Eigen: nog geen funded account is oud genoeg.',
    realizedValue: 'Eigen payouts',
    tooYoung: 'Niet oud genoeg',
};
