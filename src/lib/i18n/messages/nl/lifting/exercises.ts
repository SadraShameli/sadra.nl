import { type liftingExercisesMessages } from '~/lib/i18n/messages/en/lifting/exercises';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingExercisesMessages: Translated<
    typeof liftingExercisesMessages
> = {
    add: 'Oefening toevoegen',
    added: 'Oefening toegevoegd.',
    allEquipment: 'Elk materiaal',
    allMuscles: 'Alle spieren',
    chooseEquipment: 'Kies materiaal',
    chooseForce: 'Kies een beweging',
    chooseMechanic: 'Kies een soort',
    chooseMuscle: 'Kies een spier',
    customOnly: 'Alleen eigen',
    deleted: 'Oefening verwijderd.',
    deleteDescription:
        'De oefening verdwijnt uit de bibliotheek. Dit kan alleen als geen enkele training de oefening gebruikt.',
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
    noOwnDescription: 'Voeg er een toe die niet in de bibliotheek staat.',
    noOwnTitle: 'Je hebt nog geen eigen oefeningen',
    noun: 'oefeningen',
    personalRecords: 'Persoonlijke records',
    prsEmptyDescription:
        'Records en je geschatte 1RM komen uit sets met een gewicht. Log bij een oefening op lichaamsgewicht het gewicht dat je toevoegt.',
    saved: 'Oefening opgeslagen.',
    search: 'Oefeningen zoeken',
    searchForOthers: 'Zoek om de andere te vinden.',
    trendEmptyDescription:
        'In deze periode zijn er geen sets. Kies een langere.',
    trendPeriod: 'Periode van de trend',
    trendTitle: 'Geschatte 1RM',
    watchDemo: 'Demo bekijken',
};
