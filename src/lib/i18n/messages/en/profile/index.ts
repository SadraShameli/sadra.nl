import { profileAccountMessages } from './account';
import { profileFooterMessages } from './footer';
import { profileLiftingSettingsMessages } from './liftingSettings';
import { profileNavigationMessages } from './navigation';
import { profileOverviewMessages } from './overview';
import { profilePagesMessages } from './pages';
import { profilePlanEditorMessages } from './planEditor';
import { profilePlansMessages } from './plans';
import { profileSearchMessages } from './search';
import { profileSessionsMessages } from './sessions';
import { profileShellMessages } from './shell';
import { profileTableMessages } from './table';
import { profileUsersMessages } from './users';

export const profileMessages = {
    account: profileAccountMessages,
    footer: profileFooterMessages,
    liftingSettings: profileLiftingSettingsMessages,
    navigation: profileNavigationMessages,
    overview: profileOverviewMessages,
    pages: profilePagesMessages,
    planEditor: profilePlanEditorMessages,
    plans: profilePlansMessages,
    search: profileSearchMessages,
    sessions: profileSessionsMessages,
    shell: profileShellMessages,
    table: profileTableMessages,
    users: profileUsersMessages,
} as const;
