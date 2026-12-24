import { type tradeChecklistReportMessages } from '~/lib/i18n/messages/en/tradeChecklist/report';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistReportMessages: Translated<
    typeof tradeChecklistReportMessages
> = {
    doNotTrade: 'Trade deze setup niet.',
    headlines: {
        hardSkip: 'Zeker overslaan: niet traden.',
        marginal:
            'Twijfelachtige setup: overweeg een kleinere positie ({sized} in plaats van {base} standaard).',
        marginalSitOut: 'Sla deze over.',
        skip: 'Sla deze setup over.',
        strongTake: 'Neem deze trade met volledig risico ({sized}).',
        take: 'Neem deze trade ({sized}).',
    },
    hindsight: 'Achteraf bij cijfer {grade}',
    hindsightMissing:
        'Nog niet genoeg geschiedenis bij dit cijfer ({outcomes} vastgelegd).',
    hindsightMissingDetail:
        'Sla beoordelingen op en leg resultaten vast om de steekproef op te bouwen.',
    improvements: 'Zo maak je deze setup beter',
    notScored: 'Geen score',
    notScoredDescription:
        'Een knockout beëindigde de beoordeling voordat er een onderdeel een score kreeg.',
    notWeighted: 'Telt niet mee',
    planRisk: 'Plan: {plan} · Risico op dit account: {risk}',
    recommendedRisk: 'Aanbevolen risico',
    recordOutcome: 'Resultaat vastleggen',
    restart: 'Opnieuw beginnen',
    sample: 'Steekproef',
    save: 'Beoordeling opslaan',
    saveAndRecord: 'Opslaan en resultaat vastleggen',
    saved: 'Opgeslagen',
    saveFailed: 'De beoordeling kon niet worden opgeslagen.',
    scorecard: 'Scorekaart',
    shareOfRisk: '{share} van het standaardrisico in je plan.',
    strengthsEmpty: 'Geen duidelijke sterke punten gevonden.',
    weaknessesEmpty: 'Geen belangrijke zwakke punten gevonden.',
    whySkip: 'Waarom overslaan',
    whyTake: 'Waarom nemen',
    withR: '{count, number} met R',
};
