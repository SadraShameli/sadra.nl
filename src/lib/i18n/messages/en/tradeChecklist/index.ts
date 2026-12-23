import { tradeChecklistAnalyticsMessages } from './analytics';
import { tradeChecklistCalendarMessages } from './calendar';
import { tradeChecklistHistoryMessages } from './history';
import { tradeChecklistJournalMessages } from './journal';
import { tradeChecklistLabelsMessages } from './labels';
import { tradeChecklistOutcomeMessages } from './outcome';
import { tradeChecklistPagesMessages } from './pages';
import { tradeChecklistPlanMessages } from './plan';
import { tradeChecklistPrepMessages } from './prep';
import { tradeChecklistReasonsMessages } from './reasons';
import { tradeChecklistReportMessages } from './report';
import { tradeChecklistSharedMessages } from './shared';
import { tradeChecklistWizardMessages } from './wizard';

export const tradeChecklistMessages = {
    analytics: tradeChecklistAnalyticsMessages,
    calendar: tradeChecklistCalendarMessages,
    history: tradeChecklistHistoryMessages,
    journal: tradeChecklistJournalMessages,
    labels: tradeChecklistLabelsMessages,
    outcome: tradeChecklistOutcomeMessages,
    pages: tradeChecklistPagesMessages,
    plan: tradeChecklistPlanMessages,
    prep: tradeChecklistPrepMessages,
    reasons: tradeChecklistReasonsMessages,
    report: tradeChecklistReportMessages,
    shared: tradeChecklistSharedMessages,
    wizard: tradeChecklistWizardMessages,
} as const;
