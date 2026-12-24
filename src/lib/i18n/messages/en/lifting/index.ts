import { liftingAnalyticsMessages } from './analytics';
import { liftingBodyMessages } from './body';
import { liftingExercisesMessages } from './exercises';
import { liftingGoalsMessages } from './goals';
import { liftingHistoryMessages } from './history';
import { liftingLabelsMessages } from './labels';
import { liftingLogMessages } from './log';
import { liftingPagesMessages } from './pages';
import { liftingProgramsMessages } from './programs';
import { liftingRoutinesMessages } from './routines';
import { liftingSharedMessages } from './shared';
import { liftingTodayMessages } from './today';
import { liftingWorkoutMessages } from './workout';

export const liftingMessages = {
    analytics: liftingAnalyticsMessages,
    body: liftingBodyMessages,
    exercises: liftingExercisesMessages,
    goals: liftingGoalsMessages,
    history: liftingHistoryMessages,
    labels: liftingLabelsMessages,
    log: liftingLogMessages,
    pages: liftingPagesMessages,
    programs: liftingProgramsMessages,
    routines: liftingRoutinesMessages,
    shared: liftingSharedMessages,
    today: liftingTodayMessages,
    workout: liftingWorkoutMessages,
} as const;
