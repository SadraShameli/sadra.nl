import { propToolsAnalysisMessages } from './analysis';
import { propToolsInputsMessages } from './inputs';
import { propToolsLabMessages } from './lab';
import { propToolsPlanningMessages } from './planning';
import { propToolsResultsMessages } from './results';
import { propToolsSharedMessages } from './shared';

export const propToolsMessages = {
    ...propToolsAnalysisMessages,
    ...propToolsInputsMessages,
    ...propToolsLabMessages,
    ...propToolsPlanningMessages,
    ...propToolsResultsMessages,
    ...propToolsSharedMessages,
} as const;
