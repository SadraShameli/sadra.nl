import { type liftingErrorMessages } from '~/lib/i18n/messages/en/errors/lifting';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingErrorMessages: Translated<
    typeof liftingErrorMessages
> = {
    chooseAim: 'Kies een doel',
    chooseEquipment: 'Kies het materiaal',
    chooseExercise: 'Kies een oefening',
    chooseForce: 'Kies een beweging',
    chooseKind: 'Kies een soort',
    chooseMuscle: 'Kies een spier',
    dateFormat: 'Vul een datum in, bijvoorbeeld 24 dec 2026',
    durationFormat: 'Schrijf minuten en seconden, zoals 12:30',
    enrollFailed: 'Het programma kon niet worden gestart. Probeer het opnieuw.',
    enrollmentNotFound: 'Dit programma is niet meer bezig. Herlaad de pagina.',
    exerciseInUse:
        'Deze oefening wordt gebruikt in een training en blijft dus staan.',
    exerciseNotAdded:
        'De oefening kon niet worden toegevoegd. Probeer het opnieuw.',
    exerciseNotCreated:
        'De oefening kon niet worden toegevoegd. Probeer het opnieuw.',
    exerciseNotFound: 'Deze oefening is niet gevonden. Herlaad de pagina.',
    goalNotCreated: 'Het doel kon niet worden toegevoegd. Probeer het opnieuw.',
    measurementNotSaved:
        'De meting kon niet worden opgeslagen. Probeer het opnieuw.',
    percentBetween: 'Vul een percentage in van 1 tot {max, number}',
    programDaysIncomplete: 'Geef elke dag minstens één oefening',
    programNotCloned:
        'Het programma kon niet worden gedupliceerd. Probeer het opnieuw.',
    programNotCreated:
        'Het programma kon niet worden toegevoegd. Probeer het opnieuw.',
    programNotFound: 'Dit programma is niet gevonden. Herlaad de pagina.',
    programWeekInvalid:
        'Het programma heeft deze week niet. Kies een andere week.',
    repsFormat: 'Vul een getal in, of een bereik zoals 8-12',
    rirRange: 'Vul een getal van 0 tot 10 in',
    routineNotCreated:
        'De routine kon niet worden toegevoegd. Probeer het opnieuw.',
    routineUnreadable: 'De oefeningen van deze routine zijn niet te lezen',
    rpeRange: 'Vul een getal van 1 tot 10 in',
    scheduleDays:
        'Een week in het schema heeft meer dan de {days, number} dagen per week die het programma traint.',
    scheduleWeeks:
        'Het schema heeft {scheduled, number} weken, maar het programma duurt {weeks, number} weken.',
    setNotCreated: 'De set kon niet worden toegevoegd. Probeer het opnieuw.',
    setNotFound: 'Deze set is niet gevonden. Herlaad de pagina.',
    setNotYours: 'Deze set is niet van jou.',
    setsBetween: 'Vul 1 tot {max, number} sets in',
    slugFormat: 'Gebruik alleen kleine letters, cijfers en koppeltekens.',
    tempoFormat: 'Vul 4 cijfers met koppeltekens in, zoals 4-0-1-0.',
    workoutEndInvalid:
        'Het einde moet na de start van de training liggen en niet in de toekomst',
    workoutExerciseNotFound:
        'Deze oefening staat niet meer in de training. Herlaad de pagina.',
    workoutExerciseNotYours:
        'Deze oefening hoort niet bij een training van jou.',
    workoutNotDiscarded:
        'Deze training is veranderd en is dus niet verwijderd.',
    workoutNotDuplicated:
        'De training kon niet worden gedupliceerd. Probeer het opnieuw.',
    workoutNotFound: 'Deze training is niet gevonden. Herlaad de pagina.',
    workoutNotStarted:
        'De training kon niet worden gestart. Probeer het opnieuw.',
};
