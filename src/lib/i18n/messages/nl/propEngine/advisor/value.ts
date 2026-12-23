import { type propEngineAdvisorValueMessages } from '~/lib/i18n/messages/en/propEngine/advisor/value';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorValueMessages: Translated<
    typeof propEngineAdvisorValueMessages
> = {
    riskCandidates: 'vergelijking over één stap, daarna gedocumenteerde sizing',
    sampleRange: 'wat je eigen n accounts door toeval kunnen laten zien',
    step: {
        'eval-start': 'Start van de eval',
        'first-payout-eligible': 'Eerste payout toegestaan',
        'fresh-funded': 'Vers funded',
        'post-first-payout': 'Na de eerste payout',
    },
    tradeSwing:
        'gewaardeerd bij de start van de volgende sessie, alsof je na deze trade stopt',
};
