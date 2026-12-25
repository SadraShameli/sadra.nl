import { type tradeChecklistReportMessages } from '~/lib/i18n/messages/en/tradeChecklist/report';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistReportMessages: Translated<
    typeof tradeChecklistReportMessages
> = {
    doNotTrade: 'Neem deze trade niet.',
    headlines: {
        hardSkip: 'Neem deze trade niet.',
        marginal: 'Twijfelachtige setup: riskeer {sized} in plaats van {base}.',
        marginalSitOut: 'Sla deze over.',
        skip: 'Sla deze setup over.',
        strongTake: 'Neem deze trade met volledig risico ({sized}).',
        take: 'Neem deze trade ({sized}).',
    },
    hindsight: 'Je resultaten met cijfer {grade}',
    hindsightMissing: 'Nog te weinig resultaten met dit cijfer: {outcomes}.',
    hindsightMissingDetail:
        'Sla je beoordelingen op en leg vast hoe de trades afliepen.',
    improvements: 'Zo maak je deze setup beter',
    notScored: 'Geen score',
    notScoredDescription:
        'Een van je eigen regels sloot deze trade uit, dus de onderdelen hebben geen score.',
    notWeighted: 'Telt niet mee',
    planRisk: 'Plan: {plan} · Risico op dit account: {risk}',
    recommendedRisk: 'Aanbevolen risico',
    recordOutcome: 'Resultaat vastleggen',
    restart: 'Opnieuw beginnen',
    sample: 'Trades',
    save: 'Beoordeling opslaan',
    saveAndRecord: 'Opslaan en resultaat vastleggen',
    saved: 'Opgeslagen',
    saveFailed: 'De beoordeling kon niet worden opgeslagen.',
    scorecard: 'Score per onderdeel',
    shareOfRisk: '{share} van het normale risico in je plan.',
    strengthsEmpty: 'Geen duidelijke sterke punten.',
    weaknessesEmpty: 'Geen duidelijke zwakke punten.',
    whySkip: 'Waarom overslaan',
    whyTake: 'Waarom nemen',
    withR: '{count, number} met R',
};
