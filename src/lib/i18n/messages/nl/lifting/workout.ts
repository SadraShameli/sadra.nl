import { type liftingWorkoutMessages } from '~/lib/i18n/messages/en/lifting/workout';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingWorkoutMessages: Translated<
    typeof liftingWorkoutMessages
> = {
    bodyweight: '{weight} lichaamsgewicht',
    exercisesEmptyDescription: 'In deze training zijn geen oefeningen gelogd.',
    exercisesEmptyTitle: 'Geen oefeningen',
    noSets: 'Geen sets gelogd',
    notDone: 'Niet gedaan',
    pr: 'Record',
    result: 'Resultaat',
    routineDescription:
        'Start wanneer je wilt een training met deze oefeningen.',
    routineName: 'Naam van de routine',
    routineSaved: 'Routine opgeslagen.',
    saveAsRoutine: 'Opslaan als routine',
    saveRoutine: 'Routine opslaan',
    set: 'Set',
    sets: 'Sets',
    tempo: 'Tempo',
    volumeMissing: 'Telt sets met zowel een gewicht als herhalingen.',
};
