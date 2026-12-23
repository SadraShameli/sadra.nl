import { type tradeChecklistPlanMessages } from '~/lib/i18n/messages/en/tradeChecklist/plan';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistPlanMessages: Translated<
    typeof tradeChecklistPlanMessages
> = {
    copyName: '{name} (kopie)',
    defaultName: 'Mijn tradingplan',
    windows: {
        w1: 'Ochtend, eerste',
        w2: 'Ochtend, tweede',
        w3: 'Middag, eerste',
        w4: 'Middag, tweede',
    },
};
