import { type liftingWorkoutMessages } from '~/lib/i18n/messages/en/lifting/workout';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingWorkoutMessages: Translated<
    typeof liftingWorkoutMessages
> = {
    bodyweight: '{weight} lichaamsgewicht',
    deleteWorkout: 'Training verwijderen',
    distance: 'Afstand',
    exercisesEmptyFiltered: 'Probeer andere filters.',
    exercisesEmptyTitle: 'Geen oefeningen',
    exercisesEmptyUnfiltered: 'In deze training zijn geen oefeningen gelogd.',
    pr: 'Record',
    prsOnly: 'Alleen records',
    routineDescription:
        'Start wanneer je wilt een training met deze oefeningen.',
    routineName: 'Naam van de routine',
    routineSaved: 'Routine opgeslagen.',
    saveAsRoutine: 'Opslaan als routine',
    saveRoutine: 'Routine opslaan',
    searchExercise: 'Oefeningen zoeken',
    searchExercisePlaceholder: 'Oefeningen zoeken',
    set: 'Set',
    sets: 'Sets',
    setsEmptyDescription: 'Voor deze oefening zijn geen sets gelogd.',
    setsEmptyTitle: 'Geen sets gelogd',
    tempo: 'Tempo',
    volume: 'Getild gewicht',
    volumeMissing: 'Telt sets met zowel een gewicht als herhalingen.',
};
