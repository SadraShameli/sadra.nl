import { type liftingSharedMessages } from '~/lib/i18n/messages/en/lifting/shared';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingSharedMessages: Translated<
    typeof liftingSharedMessages
> = {
    allExercises: 'Alle oefeningen',
    allKinds: 'Alle soorten',
    anyTime: 'Elke datum',
    currentStreak: 'Weken op rij',
    custom: 'Eigen',
    date: 'Datum',
    delete: 'Verwijderen',
    deleteWorkoutDescription:
        'De training en alle sets worden verwijderd. Dit kun je niet ongedaan maken.',
    deleteWorkoutTitle: '“{name}” van {date} verwijderen?',
    duration: 'Duur',
    exercise: 'Oefening',
    exercises: 'Oefeningen',
    kind: 'Soort',
    less: 'Minder',
    more: 'Meer',
    noDataYet: 'Nog geen gegevens',
    noPrsYet: 'Nog geen records',
    prKind: 'Soort record',
    prs: 'Records',
    recentPrs: 'Recente records',
    record: 'Record',
    repCount: '{count, plural, one {# herhaling} other {# herhalingen}}',
    reps: 'Herhalingen',
    save: 'Opslaan',
    searchPrs: 'Records zoeken',
    setNumber: 'Set {order, number}',
    starting: 'Starten…',
    startWorkout: 'Training starten',
    status: 'Status',
    unnamedWorkout: 'Training',
    volume: 'Getild gewicht',
    weeks: '{count, plural, one {# week} other {# weken}}',
    workoutDeleted: 'Training verwijderd.',
    workouts: 'Trainingen',
};
