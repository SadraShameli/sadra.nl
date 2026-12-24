import { type propEngineAdvisorNextPayoutMessages } from '~/lib/i18n/messages/en/propEngine/advisor/nextPayout';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorNextPayoutMessages: Translated<
    typeof propEngineAdvisorNextPayoutMessages
> = {
    amongPaying: 'onder de simulaties die uitbetaalden',
    eligibilityCheck:
        'uit de payoutcontrole van de engine, er zijn geen simulaties gedraaid; de live-trigger en de limieten op het aantal payouts van de firm zijn niet toegepast, zie de payoutgereedheid in het adviespaneel',
    eligibleNow: 'Nu toegestaan',
    eligibleNowCaveat:
        'de live-trigger en de limieten op het aantal payouts van de firm zijn niet toegepast, zie de payoutgereedheid in het adviespaneel',
    noTrialPaid: 'Geen simulatie bereikte een payout binnen de horizon',
    notSimulated:
        'niet gesimuleerd, omdat de kwalificerende dagen en het aantal payouts van voor de payout zijn',
    payingTrials:
        '{paying} van {trials} simulaties bereikten een payout ({share})',
    payoutAfterSnapshot:
        'Een payout is nieuwer dan de laatste snapshot. Voer een nieuwe snapshot in om te zien of je weer kunt aanvragen',
};
