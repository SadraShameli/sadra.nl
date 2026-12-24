import { type accountingMessages } from '~/lib/i18n/messages/en/accounting';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchBookingMessages } from './bookings';
import { dutchBrowserMessages } from './browsers';
import { dutchConnectionMessages } from './connections';
import { dutchLabelMessages } from './labels';
import { dutchRuleMessages } from './rules';
import { dutchRunMessages } from './runs';
import { dutchVisualizationMessages } from './visualizations';

export const dutchAccountingMessages: Translated<typeof accountingMessages> = {
    bookings: dutchBookingMessages,
    browsers: dutchBrowserMessages,
    connections: dutchConnectionMessages,
    labels: dutchLabelMessages,
    rules: dutchRuleMessages,
    runs: dutchRunMessages,
    visualizations: dutchVisualizationMessages,
};
