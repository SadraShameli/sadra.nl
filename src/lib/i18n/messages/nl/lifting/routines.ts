import { type liftingRoutinesMessages } from '~/lib/i18n/messages/en/lifting/routines';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingRoutinesMessages: Translated<
    typeof liftingRoutinesMessages
> = {
    deleteDescription:
        '“{name}” wordt verwijderd. Trainingen die je ermee hebt gedaan, blijven staan.',
    deleteTitle: 'Routine verwijderen?',
    emptyDescription:
        'Open een eerdere training en kies “Opslaan als routine”.',
    emptyTitle: 'Nog geen routines',
    exerciseCount: '{count, plural, one {# oefening} other {# oefeningen}}',
    openHistory: 'Geschiedenis openen',
    start: 'Training starten',
    unreadable: 'De oefeningen van deze routine zijn niet te lezen.',
};
