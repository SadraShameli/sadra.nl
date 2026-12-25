import { type tradeChecklistReportMessages } from '~/lib/i18n/messages/en/tradeChecklist/report';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistReportMessages: Translated<
    typeof tradeChecklistReportMessages
> = {
    changeAnswers: 'Antwoorden wijzigen',
    comparable:
        '{count, plural, one {# trade} other {# trades}} met deze beoordeling, waarvan {withR, number} met een resultaat in R.',
    comparableAll:
        '{count, plural, one {# trade} other {# trades}} met deze beoordeling.',
    headlines: {
        hardSkip: 'Neem deze trade niet.',
        marginal: 'Twijfelachtige setup: riskeer {sized} in plaats van {base}.',
        marginalSitOut: 'Sla deze over.',
        skip: 'Sla deze setup over.',
        strongTake: 'Neem deze trade met volledig risico ({sized}).',
        take: 'Neem deze trade ({sized}).',
    },
    hindsight: 'Je resultaten met beoordeling {grade}',
    hindsightMissing:
        '{count, plural, =0 {Geen trade heeft} one {Maar # trade heeft} other {Maar # trades hebben}} een resultaat bij deze beoordeling. Vanaf {needed, number} zie je hoe ze afliepen.',
    improvements: 'Zo maak je deze setup beter',
    normalRisk: 'Normaal risico: {risk}',
    notScored: 'Geen score',
    notScoredDescription:
        'Een van je eigen regels sloot deze trade uit, dus de onderdelen hebben geen score.',
    notWeighted: 'Telt niet mee',
    plan: 'Plan: {plan}',
    recordOutcome: 'Resultaat vastleggen',
    restart: 'Opnieuw beginnen',
    save: 'Opslaan',
    saveAndRecord: 'Opslaan met resultaat',
    saved: 'Opgeslagen',
    saveFailed: 'De trade kon niet worden opgeslagen.',
    scorecard: 'Score per onderdeel',
    unsaved: 'Nog niet opgeslagen',
    whatNow: 'Wat je nu doet',
    whySkip: 'Waarom overslaan',
    whyTake: 'Waarom nemen',
};
