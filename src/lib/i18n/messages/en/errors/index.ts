import { accountingErrorMessages } from './accounting';
import { authErrorMessages } from './auth';
import { contactErrorMessages } from './contact';
import { liftingErrorMessages } from './lifting';
import { propAccountsErrorMessages } from './propAccounts';
import { propEngineErrorMessages } from './propEngine';
import { propToolsErrorMessages } from './propTools';
import { resumeErrorMessages } from './resume';
import { sensorHubErrorMessages } from './sensorHub';
import { tradingErrorMessages } from './trading';
import { trpcErrorMessages } from './trpc';
import { validationErrorMessages } from './validation';

export const errorsMessages = {
    accounting: accountingErrorMessages,
    auth: authErrorMessages,
    contact: contactErrorMessages,
    lifting: liftingErrorMessages,
    propAccounts: propAccountsErrorMessages,
    propEngine: propEngineErrorMessages,
    propTools: propToolsErrorMessages,
    resume: resumeErrorMessages,
    sensorHub: sensorHubErrorMessages,
    trading: tradingErrorMessages,
    trpc: trpcErrorMessages,
    validation: validationErrorMessages,
} as const;
