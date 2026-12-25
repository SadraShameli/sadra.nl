import { type propOverviewFiguresMessages } from '~/lib/i18n/messages/en/propOverview/figures';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewFiguresMessages: Translated<
    typeof propOverviewFiguresMessages
> = {
    again: 'Wordt opnieuw berekend; de vorige keer duurde dat {minutes, plural, one {een minuut} other {{minutes, number} minuten}}. Je ziet nog de cijfers van {date}.',
    first: 'Wordt berekend; dit kan een paar minuten duren.',
    ready: 'Berekend met je laatste saldo’s en je regelboek.',
};
