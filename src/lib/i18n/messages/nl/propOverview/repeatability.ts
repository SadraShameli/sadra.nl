import { type propOverviewRepeatabilityMessages } from '~/lib/i18n/messages/en/propOverview/repeatability';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewRepeatabilityMessages: Translated<
    typeof propOverviewRepeatabilityMessages
> = {
    basis: 'Gemiddelde, standaarddeviatie, slechtste, beste en aandeel positief zijn netto per maand. Het aandeel op of boven doel vergelijkt payouts per maand met je maandelijkse payoutdoel.',
    best: 'Beste (netto per maand)',
    deviation: 'Standaarddeviatie (netto per maand)',
    emptyTitle: 'Nog geen volledige maand',
    mean: 'Gemiddelde (netto per maand)',
    months: 'Maanden',
    overall: 'Over alle volledige maanden',
    perSlot: 'Per funded plek per maand (alleen gemeten accounts)',
    perSlotTarget:
        'Het doel per plek verdeelt het maanddoel van je hele portefeuille gelijk over de funded plekken die in die maand actief waren.',
    sharePositive: 'Aandeel positief (netto per maand)',
    shareTarget: 'Aandeel op of boven doel (payouts per maand)',
    worst: 'Slechtste (netto per maand)',
};
