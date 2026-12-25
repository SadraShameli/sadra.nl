import { type liftingErrorMessages } from '~/lib/i18n/messages/en/errors/lifting';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingErrorMessages: Translated<
    typeof liftingErrorMessages
> = {
    dateFormat: 'Vul een datum in, bijvoorbeeld 24 dec 2026',
    enrollFailed: 'Inschrijven is niet gelukt',
    enrollmentNotFound: 'Inschrijving niet gevonden',
    exerciseInUse:
        'Deze oefening wordt gebruikt in een training en blijft dus staan.',
    exerciseNotAdded: 'Oefening toevoegen is niet gelukt',
    exerciseNotCreated: 'Oefening aanmaken is niet gelukt',
    exerciseNotFound: 'Oefening niet gevonden',
    goalNotCreated: 'Doel aanmaken is niet gelukt',
    measurementNotSaved: 'Meting opslaan is niet gelukt',
    programNotCloned: 'Programma kopiëren is niet gelukt',
    programNotCreated: 'Programma aanmaken is niet gelukt',
    programNotFound: 'Programma niet gevonden',
    programWeekInvalid: 'Ongeldige programmaweek',
    routineNotCreated: 'Routine aanmaken is niet gelukt',
    routineUnreadable: 'De oefeningen van deze routine zijn niet te lezen',
    scheduleDays:
        'Een week in het schema heeft meer dan de {days, number} dagen per week die het programma traint.',
    scheduleWeeks:
        'Het schema heeft {scheduled, number} weken, maar het programma duurt {weeks, number} weken.',
    setNotCreated: 'Set aanmaken is niet gelukt',
    setNotFound: 'Set niet gevonden',
    setNotYours: 'Deze set is niet van jou',
    slugFormat: 'Alleen kleine letters, cijfers en koppeltekens.',
    tempoFormat: 'Gebruik de notatie 4-0-1-0.',
    workoutExerciseNotFound: 'Oefening niet gevonden in deze training',
    workoutExerciseNotYours:
        'Deze oefening hoort niet bij een training van jou',
    workoutNotDuplicated: 'Training dupliceren is niet gelukt',
    workoutNotFound: 'Training niet gevonden',
    workoutNotStarted: 'Training starten is niet gelukt',
};
