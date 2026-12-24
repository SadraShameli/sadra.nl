import { type propEngineAdvisorLiveTriggerMessages } from '~/lib/i18n/messages/en/propEngine/advisor/liveTrigger';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorLiveTriggerMessages: Translated<
    typeof propEngineAdvisorLiveTriggerMessages
> = {
    account: '{taken} van {limit} payouts opgenomen op dit account',
    firm: '{taken} van {limit} payouts opgenomen over de accounts bij de firm sinds het laatste live account',
    withSource: '{count} (bron: {url}, opgehaald {fetchedOn}: "{quote}")',
};
