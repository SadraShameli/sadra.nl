import { type liftingExerciseListMessages } from '~/lib/i18n/messages/en/lifting/exerciseList';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingExerciseListMessages: Translated<
    typeof liftingExerciseListMessages
> = {
    drag: '{name} verslepen',
    empty: 'Nog geen oefeningen.',
    missing: 'Voeg minstens één oefening toe.',
    percent: '% van 1RM',
    remove: '{name} weghalen',
    reps: 'Herhalingen',
    sets: 'Sets',
};
