import { type profileExercisesMessages } from '~/lib/i18n/messages/en/profile/exercises';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileExercisesMessages: Translated<
    typeof profileExercisesMessages
> = {
    allEquipment: 'Al het materiaal',
    allMuscles: 'Alle spieren',
    create: 'Aanmaken',
    created: 'Oefening aangemaakt',
    deleted: 'Oefening verwijderd',
    deleteDescription:
        'Trainingen met deze oefening houden hun gelogde sets, maar je kunt de oefening niet meer kiezen.',
    deleteTitle: '“{name}” verwijderen?',
    editTitle: 'Oefening bewerken',
    emptyDescription:
        'Voeg een oefening toe die in de ingebouwde bibliotheek ontbreekt.',
    equipment: 'Materiaal',
    exercise: 'Oefening',
    force: 'Kracht',
    forces: {
        carry: 'dragen',
        hinge: 'heupscharnier',
        pull: 'trekken',
        push: 'duwen',
        squat: 'squat',
        static: 'statisch',
    },
    loadedNoun: 'oefeningen',
    mechanic: 'Type beweging',
    mechanics: {
        compound: 'samengesteld',
        isolation: 'isolatie',
    },
    muscle: 'Spier',
    name: 'Naam',
    new: 'Nieuwe oefening',
    noun: 'eigen oefeningen',
    primaryMuscle: 'Primaire spier',
    save: 'Opslaan',
    search: 'Oefeningen zoeken…',
    updated: 'Oefening bijgewerkt',
};
