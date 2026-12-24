import { propEngineAdvisorAssumptionMessages } from './assumption';
import { propEngineAdvisorCopySplitMessages } from './copySplit';
import { propEngineAdvisorDifferenceReasonMessages } from './differenceReason';
import { propEngineAdvisorDpAdviceMessages } from './dpAdvice';
import { propEngineAdvisorEngineMessages } from './engine';
import { propEngineAdvisorLiveTriggerMessages } from './liveTrigger';
import { propEngineAdvisorNextPayoutMessages } from './nextPayout';
import { propEngineAdvisorObjectiveMessages } from './objective';
import { propEngineAdvisorPayoutPolicySensitivityMessages } from './payoutPolicySensitivity';
import { propEngineAdvisorPolicyMessages } from './policy';
import { propEngineAdvisorRulebookMessages } from './rulebook';
import { propEngineAdvisorSizingMessages } from './sizing';
import { propEngineAdvisorValueMessages } from './value';
import { propEngineAdvisorValueAssumptionMessages } from './valueAssumption';

export const propEngineAdvisorMessages = {
    assumption: propEngineAdvisorAssumptionMessages,
    copySplit: propEngineAdvisorCopySplitMessages,
    differenceReason: propEngineAdvisorDifferenceReasonMessages,
    dpAdvice: propEngineAdvisorDpAdviceMessages,
    engine: propEngineAdvisorEngineMessages,
    liveTrigger: propEngineAdvisorLiveTriggerMessages,
    nextPayout: propEngineAdvisorNextPayoutMessages,
    objective: propEngineAdvisorObjectiveMessages,
    payoutPolicySensitivity: propEngineAdvisorPayoutPolicySensitivityMessages,
    policy: propEngineAdvisorPolicyMessages,
    rulebook: propEngineAdvisorRulebookMessages,
    sizing: propEngineAdvisorSizingMessages,
    value: propEngineAdvisorValueMessages,
    valueAssumption: propEngineAdvisorValueAssumptionMessages,
} as const;
