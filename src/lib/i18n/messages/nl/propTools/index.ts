import { type propToolsMessages } from '~/lib/i18n/messages/en/propTools';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchPropToolsAnalysisMessages } from './analysis';
import { dutchPropToolsInputsMessages } from './inputs';
import { dutchPropToolsLabMessages } from './lab';
import { dutchPropToolsPlanningMessages } from './planning';
import { dutchPropToolsResultsMessages } from './results';
import { dutchPropToolsSharedMessages } from './shared';

export const dutchPropToolsMessages: Translated<typeof propToolsMessages> = {
    ...dutchPropToolsAnalysisMessages,
    ...dutchPropToolsInputsMessages,
    ...dutchPropToolsLabMessages,
    ...dutchPropToolsPlanningMessages,
    ...dutchPropToolsResultsMessages,
    ...dutchPropToolsSharedMessages,
};
