import { type liftingRoutinesMessages } from '~/lib/i18n/messages/en/lifting/routines';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingRoutinesMessages: Translated<
    typeof liftingRoutinesMessages
> = {
    deleteDescription:
        '“{name}” wordt definitief verwijderd. Eerdere trainingen die je met deze routine hebt gemaakt, blijven bewaard.',
    deleteTitle: 'Routine verwijderen?',
    emptyDescription:
        'Open een eerdere training en kies Opslaan als routine om met één tik te starten.',
    emptyTitle: 'Nog geen routines',
    exerciseCount: '{count, plural, one {# oefening} other {# oefeningen}}',
    openHistory: 'Geschiedenis openen',
    start: 'Starten',
    unreadable: 'De oefeningen van deze routine zijn niet te lezen',
};
