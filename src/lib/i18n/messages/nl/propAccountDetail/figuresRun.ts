import { type accountDetailFiguresRunMessages } from '~/lib/i18n/messages/en/propAccountDetail/figuresRun';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailFiguresRunMessages: Translated<
    typeof accountDetailFiguresRunMessages
> = {
    again: 'Wordt opnieuw berekend; vorige keer duurde dat {minutes, plural, one {een minuut} other {{minutes, number} minuten}}. Je ziet nog de cijfers van {date}.',
    first: 'Wordt berekend. Dit kan een paar minuten duren.',
    from: 'Van {date}, wordt opnieuw berekend',
    wait: 'Kan een paar minuten duren',
};
