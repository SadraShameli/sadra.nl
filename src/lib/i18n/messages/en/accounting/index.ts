import { bookingMessages } from './bookings';
import { browserMessages } from './browsers';
import { connectionMessages } from './connections';
import { labelMessages } from './labels';
import { ruleMessages } from './rules';
import { runMessages } from './runs';
import { visualizationMessages } from './visualizations';

export const accountingMessages = {
    bookings: bookingMessages,
    browsers: browserMessages,
    connections: connectionMessages,
    labels: labelMessages,
    rules: ruleMessages,
    runs: runMessages,
    visualizations: visualizationMessages,
} as const;
