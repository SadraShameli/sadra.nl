import { bankrollMessages, numberRuleMessages } from './bankroll';
import { chartMessages } from './charts';
import { descriptionMessages } from './descriptions';
import { economicsMessages } from './economics';
import { fundedOptimizerMessages } from './fundedOptimizer';
import { liveMessages } from './live';
import { payoutGateMessages, payoutPlannerMessages } from './payoutPlanner';
import { positionSizeMessages } from './positionSize';
import { rulesMessages } from './rules';
import {
    hubMessages,
    metadataMessages,
    sectionMessages,
    toolBlurbMessages,
} from './tools';
import {
    fundedValueMessages,
    valueChainMessages,
    valueMessages,
} from './value';

export const propToolPagesMessages = {
    bankroll: bankrollMessages,
    chart: chartMessages,
    ...descriptionMessages,
    economics: economicsMessages,
    fundedOptimizer: fundedOptimizerMessages,
    fundedValue: fundedValueMessages,
    hub: hubMessages,
    live: liveMessages,
    metadata: metadataMessages,
    numberRule: numberRuleMessages,
    payoutGate: payoutGateMessages,
    payoutPlanner: payoutPlannerMessages,
    positionSize: positionSizeMessages,
    rules: rulesMessages,
    section: sectionMessages,
    toolBlurbs: toolBlurbMessages,
    value: valueMessages,
    valueChain: valueChainMessages,
} as const;
