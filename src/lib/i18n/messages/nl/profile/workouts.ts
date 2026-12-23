import { type profileWorkoutsMessages } from '~/lib/i18n/messages/en/profile/workouts';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileWorkoutsMessages: Translated<
    typeof profileWorkoutsMessages
> = {
    allStatuses: 'Alle statussen',
    anyDuration: 'Elke duur',
    anyTime: 'Alle data',
    bodyweight: 'Lichaamsgewicht (kg)',
    date: 'Datum',
    deleted: 'Training verwijderd',
    deleteDescription: 'De training en alle sets worden definitief verwijderd.',
    deleteTitle: '“{name}” verwijderen?',
    description:
        'Elke training die je hebt gelogd. Bewerk hier de gegevens of open een training om de sets te beheren.',
    duration: 'Duur',
    editTitle: 'Training bewerken',
    emptyDescription: 'Trainingen die je logt, verschijnen hier.',
    name: 'Naam',
    notes: 'Notities',
    noun: 'trainingen',
    open: 'Openen',
    save: 'Opslaan',
    search: 'Trainingen zoeken…',
    start: 'Training starten',
    status: 'Status',
    statuses: {
        completed: 'Voltooid',
        'in-progress': 'Bezig',
    },
    title: 'Trainingen',
    updated: 'Training bijgewerkt',
    workout: 'Training',
    workoutDate: 'Datum van de training',
};
