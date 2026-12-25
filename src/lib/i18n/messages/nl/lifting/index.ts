import { type liftingMessages } from '~/lib/i18n/messages/en/lifting';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchLiftingAnalyticsMessages } from './analytics';
import { dutchLiftingBodyMessages } from './body';
import { dutchLiftingExerciseListMessages } from './exerciseList';
import { dutchLiftingExercisesMessages } from './exercises';
import { dutchLiftingGoalsMessages } from './goals';
import { dutchLiftingHistoryMessages } from './history';
import { dutchLiftingLabelsMessages } from './labels';
import { dutchLiftingLogMessages } from './log';
import { dutchLiftingNounsMessages } from './nouns';
import { dutchLiftingPagesMessages } from './pages';
import { dutchLiftingProgramsMessages } from './programs';
import { dutchLiftingRoutinesMessages } from './routines';
import { dutchLiftingSharedMessages } from './shared';
import { dutchLiftingTodayMessages } from './today';
import { dutchLiftingWorkoutMessages } from './workout';

export const dutchLiftingMessages: Translated<typeof liftingMessages> = {
    analytics: dutchLiftingAnalyticsMessages,
    body: dutchLiftingBodyMessages,
    exerciseList: dutchLiftingExerciseListMessages,
    exercises: dutchLiftingExercisesMessages,
    goals: dutchLiftingGoalsMessages,
    history: dutchLiftingHistoryMessages,
    labels: dutchLiftingLabelsMessages,
    log: dutchLiftingLogMessages,
    nouns: dutchLiftingNounsMessages,
    pages: dutchLiftingPagesMessages,
    programs: dutchLiftingProgramsMessages,
    routines: dutchLiftingRoutinesMessages,
    shared: dutchLiftingSharedMessages,
    today: dutchLiftingTodayMessages,
    workout: dutchLiftingWorkoutMessages,
};
