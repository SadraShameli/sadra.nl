import { propEngineAdvisorMessages } from './advisor';
import { propEngineCoreMessages } from './core';
import { propEngineDescribeMessages } from './describe';
import { propEngineEconomicsMessages } from './economics';
import { propEngineOptimizeMessages } from './optimize';
import { propEngineSimulatorMessages } from './simulator';

export const propEngineMessages = {
    advisor: propEngineAdvisorMessages,
    core: propEngineCoreMessages,
    describe: propEngineDescribeMessages,
    economics: propEngineEconomicsMessages,
    optimize: propEngineOptimizeMessages,
    simulator: propEngineSimulatorMessages,
} as const;
