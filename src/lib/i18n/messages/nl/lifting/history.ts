import { type liftingHistoryMessages } from '~/lib/i18n/messages/en/lifting/history';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingHistoryMessages: Translated<
    typeof liftingHistoryMessages
> = {
    anyDuration: 'Elke duur',
    edit: {
        bodyweight: 'Lichaamsgewicht ({unit})',
        name: 'Naam',
        notes: 'Notities',
        saved: 'Training opgeslagen.',
        title: 'Training bewerken',
    },
    emptyDescription: 'Trainingen die je logt, verschijnen hier.',
    emptyTitle: 'Nog geen trainingen',
    inProgress: 'Bezig',
    noun: 'trainingen',
    search: 'Trainingen zoeken',
    workout: 'Training',
};
