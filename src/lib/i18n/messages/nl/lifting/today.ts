import { type liftingTodayMessages } from '~/lib/i18n/messages/en/lifting/today';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingTodayMessages: Translated<
    typeof liftingTodayMessages
> = {
    currentWorkout: 'Huidige training',
    fromRoutine: 'Vanuit een routine starten',
    lastWorkout: 'Laatste training',
    openSince: '{name}, open sinds {date}.',
    pickProgram: 'Een programma kiezen',
    prsEmptyDescription:
        'Je beste sets verschijnen hier zodra je een training logt.',
    resume: 'Training hervatten',
    sessionsThisWeek: 'Trainingen deze week',
    startAWorkout: 'Een training starten',
    startHint: 'Log je sets terwijl je traint, of volg een programma.',
};
