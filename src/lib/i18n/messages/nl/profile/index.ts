import { type profileMessages } from '~/lib/i18n/messages/en/profile';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchProfileAccountMessages } from './account';
import { dutchProfileExercisesMessages } from './exercises';
import { dutchProfileFooterMessages } from './footer';
import { dutchProfileLiftingSettingsMessages } from './liftingSettings';
import { dutchProfileLiftingTabsMessages } from './liftingTabs';
import { dutchProfilePageMessages } from './page';
import { dutchProfilePlanEditorMessages } from './planEditor';
import { dutchProfilePlansMessages } from './plans';
import { dutchProfileProgramsMessages } from './programs';
import { dutchProfileSessionsMessages } from './sessions';
import { dutchProfileTableMessages } from './table';
import { dutchProfileUsersMessages } from './users';
import { dutchProfileWorkoutsMessages } from './workouts';

export const dutchProfileMessages: Translated<typeof profileMessages> = {
    account: dutchProfileAccountMessages,
    exercises: dutchProfileExercisesMessages,
    footer: dutchProfileFooterMessages,
    liftingSettings: dutchProfileLiftingSettingsMessages,
    liftingTabs: dutchProfileLiftingTabsMessages,
    page: dutchProfilePageMessages,
    planEditor: dutchProfilePlanEditorMessages,
    plans: dutchProfilePlansMessages,
    programs: dutchProfileProgramsMessages,
    sessions: dutchProfileSessionsMessages,
    table: dutchProfileTableMessages,
    users: dutchProfileUsersMessages,
    workouts: dutchProfileWorkoutsMessages,
};
