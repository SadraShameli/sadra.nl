import { type errorsMessages } from '~/lib/i18n/messages/en/errors';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchAccountingErrorMessages } from './accounting';
import { dutchAuthErrorMessages } from './auth';
import { dutchContactErrorMessages } from './contact';
import { dutchLiftingErrorMessages } from './lifting';
import { dutchPropAccountsErrorMessages } from './propAccounts';
import { dutchPropEngineErrorMessages } from './propEngine';
import { dutchPropToolsErrorMessages } from './propTools';
import { dutchResumeErrorMessages } from './resume';
import { dutchSensorHubErrorMessages } from './sensorHub';
import { dutchTradingErrorMessages } from './trading';
import { dutchTrpcErrorMessages } from './trpc';
import { dutchValidationErrorMessages } from './validation';

export const dutchErrorsMessages: Translated<typeof errorsMessages> = {
    accounting: dutchAccountingErrorMessages,
    auth: dutchAuthErrorMessages,
    contact: dutchContactErrorMessages,
    lifting: dutchLiftingErrorMessages,
    propAccounts: dutchPropAccountsErrorMessages,
    propEngine: dutchPropEngineErrorMessages,
    propTools: dutchPropToolsErrorMessages,
    resume: dutchResumeErrorMessages,
    sensorHub: dutchSensorHubErrorMessages,
    trading: dutchTradingErrorMessages,
    trpc: dutchTrpcErrorMessages,
    validation: dutchValidationErrorMessages,
};
