import { accountingMessages } from './accounting';
import { authMessages } from './auth';
import { commonMessages } from './common';
import { emailMessages } from './email';
import { errorsMessages } from './errors';
import { liftingMessages } from './lifting';
import { navigationMessages } from './navigation';
import { profileMessages } from './profile';
import { propAccountsMessages } from './propAccounts';
import { propEngineMessages } from './propEngine';
import { resumeMessages } from './resume';
import { sensorHubMessages } from './sensorHub';
import { siteMessages } from './site';
import { tradeChecklistMessages } from './tradeChecklist';

export const englishMessages = {
    accounting: accountingMessages,
    auth: authMessages,
    common: commonMessages,
    email: emailMessages,
    errors: errorsMessages,
    lifting: liftingMessages,
    navigation: navigationMessages,
    profile: profileMessages,
    propAccounts: propAccountsMessages,
    propEngine: propEngineMessages,
    resume: resumeMessages,
    sensorHub: sensorHubMessages,
    site: siteMessages,
    tradeChecklist: tradeChecklistMessages,
} as const;
