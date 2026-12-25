import { type propEngineAdvisorEngineMessages } from '~/lib/i18n/messages/en/propEngine/advisor/engine';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorEngineMessages: Translated<
    typeof propEngineAdvisorEngineMessages
> = {
    belowOneContract: 'is te klein voor één contract bij deze stop',
    ladderRefused: 'Niet berekend: te veel ladders ({size}, hoogstens {limit})',
};
