import { type propEngineAdvisorNextPayoutMessages } from '~/lib/i18n/messages/en/propEngine/advisor/nextPayout';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorNextPayoutMessages: Translated<
    typeof propEngineAdvisorNextPayoutMessages
> = {
    amongPaying: 'in de simulaties met een payout',
    eligibilityCheck:
        'gecontroleerd met de regels van het plan; live gaan is niet gecontroleerd',
    eligibleNow: 'Nu klaar',
    eligibleNowCaveat: 'live gaan is niet gecontroleerd',
    noTrialPaid: 'Geen enkele simulatie kreeg in deze periode een payout',
    notSimulated: 'niet berekend, omdat je saldo van voor de payout is',
    payingTrials:
        '{paying} van {trials} simulaties kregen een payout ({share})',
    payoutAfterSnapshot:
        'Vul een nieuw saldo in om te zien of je weer kunt aanvragen',
};
