import { type propOverviewRepeatabilityMessages } from '~/lib/i18n/messages/en/propOverview/repeatability';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewRepeatabilityMessages: Translated<
    typeof propOverviewRepeatabilityMessages
> = {
    basis: 'Netto per maand, alleen volle maanden. Elke maand telt even zwaar; het cijfer op Vandaag deelt al het geld door alle maanden van funded accounts. Alleen het doel vergelijkt je payouts.',
    best: 'Beste maand',
    deviation: 'Verschil tussen maanden',
    emptyTitle: 'Nog geen volle maand',
    figure: 'Cijfer',
    mean: 'Gemiddelde van de volle maanden',
    months: 'Maanden',
    overall: 'Alle volle maanden',
    perSlot: 'Per funded account',
    sharePositive: 'Maanden met winst',
    shareTarget: 'Maanden die het doel haalden',
    worst: 'Slechtste maand',
};
