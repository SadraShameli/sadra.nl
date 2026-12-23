import { type liftingWorkoutMessages } from '~/lib/i18n/messages/en/lifting/workout';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingWorkoutMessages: Translated<
    typeof liftingWorkoutMessages
> = {
    bodyweight: '{weight} lichaamsgewicht',
    deleteWorkout: 'Training verwijderen',
    distance: 'Afstand',
    exercisesEmptyFiltered: 'Probeer ruimere filters.',
    exercisesEmptyTitle: 'Geen oefeningen',
    exercisesEmptyUnfiltered: 'In deze training zijn geen oefeningen gelogd.',
    pr: 'PR',
    prsOnly: "Alleen PR's",
    routineDescription:
        'Start volgende trainingen met deze oefeningen in één tik.',
    routineName: 'Naam van de routine',
    routineSaved: 'Routine opgeslagen',
    saveAsRoutine: 'Opslaan als routine',
    saveRoutine: 'Routine opslaan',
    searchExercise: 'Zoeken op naam van de oefening',
    searchExercisePlaceholder: 'Zoeken op naam van de oefening…',
    set: 'Set',
    sets: 'Sets',
    setsEmptyDescription: 'Voor deze oefening zijn geen sets vastgelegd.',
    setsEmptyTitle: 'Geen sets gelogd',
    tempo: 'Tempo',
    volume: 'Volume',
    volumeMissing: 'Volume telt sets die zowel een gewicht als reps hebben.',
};
