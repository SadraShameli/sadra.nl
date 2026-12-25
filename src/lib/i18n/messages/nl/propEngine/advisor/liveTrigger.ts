import { type propEngineAdvisorLiveTriggerMessages } from '~/lib/i18n/messages/en/propEngine/advisor/liveTrigger';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorLiveTriggerMessages: Translated<
    typeof propEngineAdvisorLiveTriggerMessages
> = {
    account: '{taken} van {limit} payouts op dit account',
    firm: '{taken} van {limit} payouts bij deze firm sinds je laatst live ging',
    withSource: '{count} ({url}, {fetchedOn}: “{quote}”)',
};
