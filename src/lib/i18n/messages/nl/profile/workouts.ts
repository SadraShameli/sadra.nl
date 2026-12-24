import { type profileWorkoutsMessages } from '~/lib/i18n/messages/en/profile/workouts';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileWorkoutsMessages: Translated<
    typeof profileWorkoutsMessages
> = {
    allStatuses: 'Alle statussen',
    anyDuration: 'Elke duur',
    anyTime: 'Elke datum',
    bodyweight: 'Lichaamsgewicht (kg)',
    date: 'Datum',
    deleted: 'Training verwijderd',
    deleteDescription: 'De training en alle sets worden definitief verwijderd.',
    deleteTitle: '“{name}” verwijderen?',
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
        completed: 'Afgerond',
        'in-progress': 'Bezig',
    },
    stillOpen: 'Nog open',
    updated: 'Training bijgewerkt',
    workout: 'Training',
    workoutDate: 'Datum van de training',
};
