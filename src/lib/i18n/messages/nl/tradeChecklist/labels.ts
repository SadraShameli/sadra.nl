import { type tradeChecklistLabelsMessages } from '~/lib/i18n/messages/en/tradeChecklist/labels';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistLabelsMessages: Translated<
    typeof tradeChecklistLabelsMessages
> = {
    accountTypes: { eval: 'Eval', funded: 'Funded' },
    assessment: 'Beoordeling {grade} van {date}',
    confluenceGroups: {
        entry: 'Redenen bij de instap',
        liquidity: 'Extra koersdoelen',
        liquidityHint: 'Extra niveaus naast je doel uit stap 4.',
    },
    deviations: {
        'chased-entry': 'Achter de koers aan gegaan',
        'entered-late': 'Te laat ingestapt',
        'exited-before-target': 'Gesloten voor het doel',
        'exited-past-target': 'Gesloten voorbij het doel',
        'moved-stop-early': 'Stop te vroeg verplaatst',
        'moved-stop-to-be': 'Stop naar break-even verplaatst',
        'no-fill': 'Order niet uitgevoerd',
        'sized-down': 'Kleinere positie',
        'sized-up': 'Grotere positie',
    },
    knockouts: {
        boredomHunt: 'Uit verveling een trade zoeken',
        bothSidedLiquidity: 'Koersdoelen aan beide kanten',
        distracted: 'Afgeleid',
        dolAlreadyTaken: 'Koersdoel al geraakt',
        outsideMacroWindow: 'Buiten handelstijden',
        revengeOrFomo: 'Wraak of angst om iets te missen',
        slNotProtected: 'Stop niet genoeg beschermd',
    },
    liquidity: { none: 'Geen', trendline: 'Trendlijn' },
    mentalFlags: {
        boredomHunt: 'Verveling',
        distracted: 'Afgeleid',
        hesitation: 'Aarzeling',
        revengeOrFomo: 'Wraak of angst om iets te missen',
    },
    outcomes: {
        breakeven: 'Break-even',
        loss: 'Verlies',
        'no-trade': 'Geen trade',
        win: 'Winst',
    },
    recommendations: {
        'hard-skip': 'Niet traden',
        marginal: 'Twijfelachtig',
        skip: 'Overslaan',
        'strong-take': 'Nemen met volledig risico',
        take: 'Nemen',
    },
    setupTypes: { continuation: 'Voortzetting', reversal: 'Omkering' },
    terms: {
        BB: 'Breaker block',
        IFVG: 'Inverse fair value gap',
        NDOG: 'New day opening gap',
        NWOG: 'New week opening gap',
        OB: 'Order block',
        ORG: 'Opening range gap',
        OTE: 'Optimal trade entry',
        POC: 'Point of control',
        'REH/REL': 'Relative equal highs or lows',
        VAH: 'Value area high',
        VAL: 'Value area low',
    },
    weightHints: {
        bias: 'De week-, dag- en lagere grafieken wijzen dezelfde kant op.',
        context:
            'Binnen je handelstijden, op het juiste account, met nog trades over.',
        dol: 'Eén duidelijk koersdoel, zonder doel aan de andere kant.',
        entry: 'Meerdere redenen om op dezelfde prijs in te stappen.',
        mental: 'Rustig: geen aarzeling, verveling, wraak of afleiding.',
        rr: 'Het doel levert minstens het minimum van je plan op.',
        sl: 'De stop ligt achter genoeg prijszones.',
        state: 'De laatste sterke beweging past bij de setup die je koos.',
    },
    weights: {
        bias: 'Richting op hogere grafieken',
        context: 'Sessie',
        dol: 'Koersdoel',
        entry: 'Instap',
        mental: 'Gemoedstoestand',
        rr: 'Opbrengst/risico',
        sl: 'Bescherming van de stop',
        state: 'Markt',
    },
};
