import { type profileMessages } from '~/lib/i18n/messages/en/profile';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchProfileAccountMessages } from './account';
import { dutchProfileExercisesMessages } from './exercises';
import { dutchProfileFooterMessages } from './footer';
import { dutchProfileLiftingSettingsMessages } from './liftingSettings';
import { dutchProfileNavigationMessages } from './navigation';
import { dutchProfileOverviewMessages } from './overview';
import { dutchProfilePagesMessages } from './pages';
import { dutchProfilePlanEditorMessages } from './planEditor';
import { dutchProfilePlansMessages } from './plans';
import { dutchProfileProgramsMessages } from './programs';
import { dutchProfileSearchMessages } from './search';
import { dutchProfileSessionsMessages } from './sessions';
import { dutchProfileShellMessages } from './shell';
import { dutchProfileTableMessages } from './table';
import { dutchProfileUsersMessages } from './users';
import { dutchProfileWorkoutsMessages } from './workouts';

export const dutchProfileMessages: Translated<typeof profileMessages> = {
    account: dutchProfileAccountMessages,
    exercises: dutchProfileExercisesMessages,
    footer: dutchProfileFooterMessages,
    liftingSettings: dutchProfileLiftingSettingsMessages,
    navigation: dutchProfileNavigationMessages,
    overview: dutchProfileOverviewMessages,
    pages: dutchProfilePagesMessages,
    planEditor: dutchProfilePlanEditorMessages,
    plans: dutchProfilePlansMessages,
    programs: dutchProfileProgramsMessages,
    search: dutchProfileSearchMessages,
    sessions: dutchProfileSessionsMessages,
    shell: dutchProfileShellMessages,
    table: dutchProfileTableMessages,
    users: dutchProfileUsersMessages,
    workouts: dutchProfileWorkoutsMessages,
};
