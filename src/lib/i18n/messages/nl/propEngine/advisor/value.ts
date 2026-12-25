import { type propEngineAdvisorValueMessages } from '~/lib/i18n/messages/en/propEngine/advisor/value';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorValueMessages: Translated<
    typeof propEngineAdvisorValueMessages
> = {
    riskCandidates: 'vergeleken voor één trade',
    sampleRange: 'Wat je met zoveel accounts kunt zien',
    step: {
        'eval-start': 'Nieuwe eval',
        'first-payout-eligible': 'Eerste payout klaar',
        'fresh-funded': 'Nieuw funded account',
        'post-first-payout': 'Na de eerste payout',
    },
    tradeSwing: 'Alsof je na deze trade voor de dag stopt',
};
