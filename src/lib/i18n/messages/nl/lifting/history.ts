import { type liftingHistoryMessages } from '~/lib/i18n/messages/en/lifting/history';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingHistoryMessages: Translated<
    typeof liftingHistoryMessages
> = {
    allStatuses: 'Alle statussen',
    anyDuration: 'Elke duur',
    emptyDescription: 'Trainingen die je logt, verschijnen hier.',
    emptyTitle: 'Nog geen trainingen',
    noun: 'trainingen',
    statusCells: {
        completed: 'Voltooid',
        inProgress: 'Bezig',
    },
    statuses: { completed: 'Voltooid', inProgress: 'Bezig' },
    workout: 'Training',
    workoutDate: 'Elke datum',
};
