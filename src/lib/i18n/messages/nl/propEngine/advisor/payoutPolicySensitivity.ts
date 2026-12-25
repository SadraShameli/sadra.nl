import { type propEngineAdvisorPayoutPolicySensitivityMessages } from '~/lib/i18n/messages/en/propEngine/advisor/payoutPolicySensitivity';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorPayoutPolicySensitivityMessages: Translated<
    typeof propEngineAdvisorPayoutPolicySensitivityMessages
> = {
    optimumMissing:
        'Niet alle plannen zijn berekend, dus het is niet bekend of een ander payoutbedrag de volgorde verandert.',
    sensitive: 'Met het beste payoutbedrag is de volgorde anders.',
};
