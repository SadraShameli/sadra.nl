import { type liftingTodayMessages } from '~/lib/i18n/messages/en/lifting/today';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingTodayMessages: Translated<
    typeof liftingTodayMessages
> = {
    fromRoutine: 'Vanuit een routine starten',
    getStarted: 'Aan de slag',
    pickProgram: 'Een programma kiezen',
    prsEmptyDescription: 'Log een training om je eerste record neer te zetten.',
    resumeNamed: '{name} hervatten',
    resumeUnnamed: 'Training hervatten',
    sessionsThisWeek: 'Trainingen deze week',
};
