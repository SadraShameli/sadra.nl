import { type propOverviewFundedPayoutsMessages } from '~/lib/i18n/messages/en/propOverview/fundedPayouts';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewFundedPayoutsMessages: Translated<
    typeof propOverviewFundedPayoutsMessages
> = {
    chartModeled: '# payouts per funded account, gemodelleerd',
    chartRealized: '# payouts per funded account, gerealiseerd',
    differs:
        'Wijkt buiten de ruis af van de engine: gerealiseerd {realized} tegenover engine {modeled}.',
    distributionTitle: '{plan}: verdeling van het aantal payouts',
    emptyTitle: 'Nog geen funded account',
    modeledPending:
        'De gemodelleerde verdeling van het aantal payouts uit de simulator wacht op de enginekaarten.',
    modeledReady:
        'De gemodelleerde verdeling van het aantal payouts is het aandeel funded accounts per aantal payouts binnen de funded horizon van de engine.',
    modeledShare: '{plan} (gemodelleerd aandeel)',
    modeledUnavailable: 'Gemodelleerde verdeling:',
    modeledValue: 'Gemodelleerde funded waarde',
    noModeled:
        'Gemodelleerde verdeling: de engine heeft er geen voor dit plan.',
    noRealized:
        'Gerealiseerde verdeling: nog geen funded account dat de hele periode is gevolgd.',
    realizedValue: 'Gerealiseerde funded waarde',
    tooYoung: 'Te jong',
};
