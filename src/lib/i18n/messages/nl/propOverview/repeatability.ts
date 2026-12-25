import { type propOverviewRepeatabilityMessages } from '~/lib/i18n/messages/en/propOverview/repeatability';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewRepeatabilityMessages: Translated<
    typeof propOverviewRepeatabilityMessages
> = {
    basis: 'Alle cijfers zijn netto per maand, alleen het doel vergelijkt je payouts.',
    best: 'Beste maand',
    deviation: 'Verschil tussen maanden',
    emptyTitle: 'Nog geen volle maand',
    figure: 'Cijfer',
    mean: 'Gemiddelde maand',
    months: 'Maanden',
    overall: 'Alle volle maanden',
    perSlot: 'Per funded account',
    sharePositive: 'Maanden met winst',
    shareTarget: 'Maanden die het doel haalden',
    worst: 'Slechtste maand',
};
