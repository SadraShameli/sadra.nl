import { type propEngineAdvisorNextPayoutMessages } from '~/lib/i18n/messages/en/propEngine/advisor/nextPayout';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorNextPayoutMessages: Translated<
    typeof propEngineAdvisorNextPayoutMessages
> = {
    amongPaying: 'onder de pogingen die uitbetaalden',
    eligibilityCheck:
        'uit de payoutcontrole van de engine, er zijn geen pogingen gesimuleerd; de live-trigger en de limieten op het aantal payouts van de firm zijn niet toegepast, zie de payoutgereedheid in het adviespaneel',
    eligibleNow: 'Nu toegestaan',
    eligibleNowCaveat:
        'de live-trigger en de limieten op het aantal payouts van de firm zijn niet toegepast, zie de payoutgereedheid in het adviespaneel',
    noTrialPaid:
        'Geen gesimuleerde poging bereikte een payout binnen de horizon',
    payingTrials:
        '{paying} van {trials} pogingen bereikten een payout ({share})',
};
