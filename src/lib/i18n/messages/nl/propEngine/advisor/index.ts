import { type propEngineAdvisorMessages } from '~/lib/i18n/messages/en/propEngine/advisor';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchPropEngineAdvisorAssumptionMessages } from './assumption';
import { dutchPropEngineAdvisorCopySplitMessages } from './copySplit';
import { dutchPropEngineAdvisorDifferenceReasonMessages } from './differenceReason';
import { dutchPropEngineAdvisorDpAdviceMessages } from './dpAdvice';
import { dutchPropEngineAdvisorEngineMessages } from './engine';
import { dutchPropEngineAdvisorLiveTriggerMessages } from './liveTrigger';
import { dutchPropEngineAdvisorNextPayoutMessages } from './nextPayout';
import { dutchPropEngineAdvisorObjectiveMessages } from './objective';
import { dutchPropEngineAdvisorPayoutPolicySensitivityMessages } from './payoutPolicySensitivity';
import { dutchPropEngineAdvisorPolicyMessages } from './policy';
import { dutchPropEngineAdvisorRulebookMessages } from './rulebook';
import { dutchPropEngineAdvisorSizingMessages } from './sizing';
import { dutchPropEngineAdvisorValueMessages } from './value';
import { dutchPropEngineAdvisorValueAssumptionMessages } from './valueAssumption';

export const dutchPropEngineAdvisorMessages: Translated<
    typeof propEngineAdvisorMessages
> = {
    assumption: dutchPropEngineAdvisorAssumptionMessages,
    copySplit: dutchPropEngineAdvisorCopySplitMessages,
    differenceReason: dutchPropEngineAdvisorDifferenceReasonMessages,
    dpAdvice: dutchPropEngineAdvisorDpAdviceMessages,
    engine: dutchPropEngineAdvisorEngineMessages,
    liveTrigger: dutchPropEngineAdvisorLiveTriggerMessages,
    nextPayout: dutchPropEngineAdvisorNextPayoutMessages,
    objective: dutchPropEngineAdvisorObjectiveMessages,
    payoutPolicySensitivity:
        dutchPropEngineAdvisorPayoutPolicySensitivityMessages,
    policy: dutchPropEngineAdvisorPolicyMessages,
    rulebook: dutchPropEngineAdvisorRulebookMessages,
    sizing: dutchPropEngineAdvisorSizingMessages,
    value: dutchPropEngineAdvisorValueMessages,
    valueAssumption: dutchPropEngineAdvisorValueAssumptionMessages,
};
