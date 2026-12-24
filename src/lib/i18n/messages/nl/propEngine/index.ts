import { type propEngineMessages } from '~/lib/i18n/messages/en/propEngine';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchPropEngineAdvisorMessages } from './advisor';
import { dutchPropEngineCoreMessages } from './core';
import { dutchPropEngineDescribeMessages } from './describe';
import { dutchPropEngineEconomicsMessages } from './economics';
import { dutchPropEngineOptimizeMessages } from './optimize';
import { dutchPropEngineSimulatorMessages } from './simulator';

export const dutchPropEngineMessages: Translated<typeof propEngineMessages> = {
    advisor: dutchPropEngineAdvisorMessages,
    core: dutchPropEngineCoreMessages,
    describe: dutchPropEngineDescribeMessages,
    economics: dutchPropEngineEconomicsMessages,
    optimize: dutchPropEngineOptimizeMessages,
    simulator: dutchPropEngineSimulatorMessages,
};
