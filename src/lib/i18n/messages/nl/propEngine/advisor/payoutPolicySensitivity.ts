import { type propEngineAdvisorPayoutPolicySensitivityMessages } from '~/lib/i18n/messages/en/propEngine/advisor/payoutPolicySensitivity';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorPayoutPolicySensitivityMessages: Translated<
    typeof propEngineAdvisorPayoutPolicySensitivityMessages
> = {
    optimumMissing:
        'Het optimum voor de payoutgrootte ontbreekt voor sommige plannen, dus de vergelijking van de twee volgordes wordt niet getoond.',
    sensitive:
        'Gevoelig voor payoutbeleid: de volgorde van de plannen verandert onder het optimum voor de payoutgrootte.',
};
