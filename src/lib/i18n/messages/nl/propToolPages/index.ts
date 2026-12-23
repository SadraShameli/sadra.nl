import { type propToolPagesMessages } from '~/lib/i18n/messages/en/propToolPages';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchBankrollMessages } from './bankroll';
import { dutchChartMessages } from './charts';
import { dutchDescriptionMessages } from './descriptions';
import { dutchEconomicsMessages } from './economics';
import { dutchFundedOptimizerMessages } from './fundedOptimizer';
import { dutchLiveMessages } from './live';
import {
    dutchPayoutGateMessages,
    dutchPayoutPlannerMessages,
} from './payoutPlanner';
import { dutchPositionSizeMessages } from './positionSize';
import {
    dutchHubMessages,
    dutchMetadataMessages,
    dutchSectionMessages,
    dutchToolBlurbMessages,
} from './tools';
import {
    dutchFundedValueMessages,
    dutchValueChainMessages,
    dutchValueMessages,
} from './value';

export const dutchPropToolPagesMessages: Translated<
    typeof propToolPagesMessages
> = {
    bankroll: dutchBankrollMessages,
    chart: dutchChartMessages,
    ...dutchDescriptionMessages,
    economics: dutchEconomicsMessages,
    fundedOptimizer: dutchFundedOptimizerMessages,
    fundedValue: dutchFundedValueMessages,
    hub: dutchHubMessages,
    live: dutchLiveMessages,
    metadata: dutchMetadataMessages,
    payoutGate: dutchPayoutGateMessages,
    payoutPlanner: dutchPayoutPlannerMessages,
    positionSize: dutchPositionSizeMessages,
    section: dutchSectionMessages,
    toolBlurbs: dutchToolBlurbMessages,
    value: dutchValueMessages,
    valueChain: dutchValueChainMessages,
};
