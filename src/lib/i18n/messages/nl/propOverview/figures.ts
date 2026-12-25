import { type propOverviewFiguresMessages } from '~/lib/i18n/messages/en/propOverview/figures';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewFiguresMessages: Translated<
    typeof propOverviewFiguresMessages
> = {
    again: 'Vernieuwt de cijfers van {date}.',
    duration:
        'De vorige keer duurde dat {minutes, plural, one {een minuut} other {{minutes, number} minuten}}.',
    first: 'Wordt berekend, een paar minuten.',
    ready: 'Uit je laatste saldo’s en je regelboek.',
};
