import { type tradeChecklistMessages } from '~/lib/i18n/messages/en/tradeChecklist';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchTradeChecklistAnalyticsMessages } from './analytics';
import { dutchTradeChecklistCalendarMessages } from './calendar';
import { dutchTradeChecklistHistoryMessages } from './history';
import { dutchTradeChecklistJournalMessages } from './journal';
import { dutchTradeChecklistLabelsMessages } from './labels';
import { dutchTradeChecklistOutcomeMessages } from './outcome';
import { dutchTradeChecklistPagesMessages } from './pages';
import { dutchTradeChecklistPlanMessages } from './plan';
import { dutchTradeChecklistPrepMessages } from './prep';
import { dutchTradeChecklistReasonsMessages } from './reasons';
import { dutchTradeChecklistReportMessages } from './report';
import { dutchTradeChecklistSharedMessages } from './shared';
import { dutchTradeChecklistWizardMessages } from './wizard';

export const dutchTradeChecklistMessages: Translated<
    typeof tradeChecklistMessages
> = {
    analytics: dutchTradeChecklistAnalyticsMessages,
    calendar: dutchTradeChecklistCalendarMessages,
    history: dutchTradeChecklistHistoryMessages,
    journal: dutchTradeChecklistJournalMessages,
    labels: dutchTradeChecklistLabelsMessages,
    outcome: dutchTradeChecklistOutcomeMessages,
    pages: dutchTradeChecklistPagesMessages,
    plan: dutchTradeChecklistPlanMessages,
    prep: dutchTradeChecklistPrepMessages,
    reasons: dutchTradeChecklistReasonsMessages,
    report: dutchTradeChecklistReportMessages,
    shared: dutchTradeChecklistSharedMessages,
    wizard: dutchTradeChecklistWizardMessages,
};
