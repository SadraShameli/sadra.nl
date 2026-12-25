import { type liftingExercisesMessages } from '~/lib/i18n/messages/en/lifting/exercises';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingExercisesMessages: Translated<
    typeof liftingExercisesMessages
> = {
    add: 'Oefening toevoegen',
    added: 'Oefening toegevoegd.',
    allEquipment: 'Al het materiaal',
    allMuscles: 'Alle spieren',
    chooseEquipment: 'Kies materiaal',
    chooseForce: 'Kies een beweging',
    chooseMechanic: 'Kies een soort',
    chooseMuscle: 'Kies een spier',
    customOnly: 'Alleen eigen',
    deleted: 'Oefening verwijderd.',
    deleteDescription:
        'De oefening verdwijnt uit de bibliotheek. Dit kan alleen zolang geen training haar gebruikt.',
    deleteTitle: '“{name}” verwijderen?',
    edit: 'Oefening bewerken',
    equipment: 'Materiaal',
    estimatedOneRepMax: 'Geschatte 1RM',
    force: 'Beweging',
    forces: {
        carry: 'Dragen',
        hinge: 'Heupbuiging',
        pull: 'Trekken',
        push: 'Duwen',
        squat: 'Squat',
        static: 'Stilhouden',
    },
    instructions: 'Beschrijving',
    instructionsPlaceholder: 'Zo doe je deze oefening',
    library: 'Bibliotheek',
    mechanic: 'Soort',
    mechanics: {
        compound: 'Samengesteld: meer gewrichten',
        isolation: 'Isolatie: één gewricht',
    },
    muscle: 'Belangrijkste spier',
    name: 'Naam',
    namePlaceholder: 'Chest-supported row',
    noOwn: 'Je hebt nog geen eigen oefeningen. Voeg er een toe die niet in de bibliotheek staat.',
    noun: 'oefeningen',
    personalRecords: 'Persoonlijke records',
    prsEmptyDescription:
        'Log een paar sets van deze oefening en je records verschijnen hier.',
    saved: 'Oefening opgeslagen.',
    search: 'Oefeningen zoeken',
    searchForOthers: 'Zoek om de andere te vinden.',
    trendEmptyDescription:
        'Log een paar sets van deze oefening om je geschatte 1RM te zien.',
    trendPeriod: 'Periode van de trend',
    trendTitle: 'Geschatte 1RM',
    watchDemo: 'Demo bekijken',
};
