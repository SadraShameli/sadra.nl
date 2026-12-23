import { profileAccountMessages } from './account';
import { profileExercisesMessages } from './exercises';
import { profileFooterMessages } from './footer';
import { profileLiftingSettingsMessages } from './liftingSettings';
import { profileLiftingTabsMessages } from './liftingTabs';
import { profilePageMessages } from './page';
import { profilePlanEditorMessages } from './planEditor';
import { profilePlansMessages } from './plans';
import { profileProgramsMessages } from './programs';
import { profileSessionsMessages } from './sessions';
import { profileTableMessages } from './table';
import { profileUsersMessages } from './users';
import { profileWorkoutsMessages } from './workouts';

export const profileMessages = {
    account: profileAccountMessages,
    exercises: profileExercisesMessages,
    footer: profileFooterMessages,
    liftingSettings: profileLiftingSettingsMessages,
    liftingTabs: profileLiftingTabsMessages,
    page: profilePageMessages,
    planEditor: profilePlanEditorMessages,
    plans: profilePlansMessages,
    programs: profileProgramsMessages,
    sessions: profileSessionsMessages,
    table: profileTableMessages,
    users: profileUsersMessages,
    workouts: profileWorkoutsMessages,
} as const;
