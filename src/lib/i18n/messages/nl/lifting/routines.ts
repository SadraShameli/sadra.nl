import { type liftingRoutinesMessages } from '~/lib/i18n/messages/en/lifting/routines';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingRoutinesMessages: Translated<
    typeof liftingRoutinesMessages
> = {
    add: 'Routine toevoegen',
    added: 'Routine toegevoegd.',
    deleted: 'Routine verwijderd.',
    deleteDescription:
        'Trainingen die je met deze routine deed, blijven staan.',
    deleteTitle: '“{name}” verwijderen?',
    edit: 'Routine bewerken',
    emptyDescription:
        'Voeg er zelf een toe, of rond een training af en kies daar “Opslaan als routine”.',
    emptyTitle: 'Nog geen routines',
    lastDone: 'Laatst gedaan op {date}',
    name: 'Naam',
    namePlaceholder: 'Bovenlichaam A',
    neverDone: 'Nog niet gedaan',
    saved: 'Routine opgeslagen.',
    start: 'Training starten',
    unreadable: 'De oefeningen van deze routine zijn niet te lezen.',
};
