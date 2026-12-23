import { type englishMessages } from '~/lib/i18n/messages/en';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchAccountingMessages } from './accounting';
import { dutchAuthMessages } from './auth';
import { dutchCommonMessages } from './common';
import { dutchEmailMessages } from './email';
import { dutchErrorsMessages } from './errors';
import { dutchLiftingMessages } from './lifting';
import { dutchNavigationMessages } from './navigation';
import { dutchProfileMessages } from './profile';
import { dutchPropAccountDetailMessages } from './propAccountDetail';
import { dutchPropAccountPagesMessages } from './propAccountPages';
import { dutchPropAccountsMessages } from './propAccounts';
import { dutchPropEngineMessages } from './propEngine';
import { dutchPropOverviewMessages } from './propOverview';
import { dutchPropToolPagesMessages } from './propToolPages';
import { dutchPropToolsMessages } from './propTools';
import { dutchResumeMessages } from './resume';
import { dutchSensorHubMessages } from './sensorHub';
import { dutchSiteMessages } from './site';
import { dutchTradeChecklistMessages } from './tradeChecklist';

export const dutchMessages: Translated<typeof englishMessages> = {
    accounting: dutchAccountingMessages,
    auth: dutchAuthMessages,
    common: dutchCommonMessages,
    email: dutchEmailMessages,
    errors: dutchErrorsMessages,
    lifting: dutchLiftingMessages,
    navigation: dutchNavigationMessages,
    profile: dutchProfileMessages,
    propAccountDetail: dutchPropAccountDetailMessages,
    propAccountPages: dutchPropAccountPagesMessages,
    propAccounts: dutchPropAccountsMessages,
    propEngine: dutchPropEngineMessages,
    propOverview: dutchPropOverviewMessages,
    propToolPages: dutchPropToolPagesMessages,
    propTools: dutchPropToolsMessages,
    resume: dutchResumeMessages,
    sensorHub: dutchSensorHubMessages,
    site: dutchSiteMessages,
    tradeChecklist: dutchTradeChecklistMessages,
};
