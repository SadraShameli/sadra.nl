import { type profileExercisesMessages } from '~/lib/i18n/messages/en/profile/exercises';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileExercisesMessages: Translated<
    typeof profileExercisesMessages
> = {
    allEquipment: 'Al het materiaal',
    allMuscles: 'Alle spieren',
    create: 'Oefening toevoegen',
    created: 'Oefening toegevoegd.',
    deleted: 'Oefening verwijderd.',
    deleteDescription:
        'Trainingen met deze oefening houden hun sets, maar je kunt de oefening niet meer kiezen.',
    deleteTitle: '“{name}” verwijderen?',
    editTitle: 'Oefening bewerken',
    emptyDescription: 'Voeg een oefening toe die in de bibliotheek ontbreekt.',
    equipment: 'Materiaal',
    exercise: 'Oefening',
    force: 'Beweging',
    forces: {
        carry: 'Dragen',
        hinge: 'Heupbuiging',
        pull: 'Trekken',
        push: 'Duwen',
        squat: 'Squat',
        static: 'Stilhouden',
    },
    loadedNoun: 'oefeningen',
    mechanic: 'Soort',
    mechanics: {
        compound: 'Samengesteld',
        isolation: 'Isolatie',
    },
    muscle: 'Spier',
    name: 'Naam',
    new: 'Oefening toevoegen',
    noun: 'eigen oefeningen',
    primaryMuscle: 'Belangrijkste spier',
    save: 'Opslaan',
    search: 'Oefeningen zoeken',
    updated: 'Oefening opgeslagen.',
};
