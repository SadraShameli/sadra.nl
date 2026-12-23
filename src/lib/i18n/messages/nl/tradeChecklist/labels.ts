import { type tradeChecklistLabelsMessages } from '~/lib/i18n/messages/en/tradeChecklist/labels';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistLabelsMessages: Translated<
    typeof tradeChecklistLabelsMessages
> = {
    accountTypes: { eval: 'Eval', funded: 'Funded' },
    assessment: 'Beoordeling {grade} van {date}',
    confluenceGroups: {
        entry: 'Confluences bij de entry',
        liquidity: 'Aanwezige DOL-confluences',
        liquidityHint:
            'Liquiditeitsniveaus die bij de entry samenvallen, naast de belangrijkste draw die je in stap 4 koos.',
    },
    deviations: {
        'chased-entry': 'Entry nagejaagd',
        'entered-late': 'Te laat ingestapt',
        'exited-before-target': 'Uitgestapt voor het target',
        'exited-past-target': 'Uitgestapt voorbij het target',
        'moved-stop-early': 'Stop te vroeg verplaatst',
        'moved-stop-to-be': 'Stop naar BE verplaatst',
        'no-fill': 'Geen fill',
        'sized-down': 'Kleinere positie',
        'sized-up': 'Grotere positie',
    },
    knockouts: {
        boredomHunt: 'Uit verveling setups zoeken',
        bothSidedLiquidity: 'Liquiditeit aan beide kanten',
        distracted: 'Afgeleid',
        dolAlreadyTaken: 'DOL al geraakt / ongeldig',
        outsideMacroWindow: 'Buiten macrovenster',
        revengeOrFomo: 'Impuls uit revenge / FOMO',
        slNotProtected: 'Stop loss onvoldoende beschermd',
    },
    liquidity: { none: 'Geen', trendline: 'Trendlijnliquiditeit' },
    mentalFlags: {
        boredomHunt: 'Verveling',
        distracted: 'Afgeleid',
        hesitation: 'Aarzeling',
        revengeOrFomo: 'Revenge/FOMO',
    },
    outcomes: {
        breakeven: 'Breakeven',
        loss: 'Verlies',
        'no-trade': 'Geen trade',
        win: 'Winst',
    },
    recommendations: {
        'hard-skip': 'Zeker overslaan',
        marginal: 'Twijfelachtig',
        skip: 'Overslaan',
        'strong-take': 'Zeker nemen',
        take: 'Nemen',
    },
    setupTypes: { continuation: 'Continuation', reversal: 'Reversal' },
    weightHints: {
        bias: 'Hogere timeframes op één lijn, van weekly tot LTF.',
        context:
            'Binnen een macrovenster, op het juiste account, met quotum over.',
        dol: 'Eén duidelijke DOL, zonder tegenstrijdige targets aan beide kanten.',
        entry: 'FVG-entry die samenvalt met PD arrays, liquiditeitstargets en opening gaps.',
        mental: 'Heldere uitvoering: geen aarzeling, verveling, revenge of afleiding.',
        rr: 'De target-R haalt na slippage minstens het minimum van je plan.',
        sl: 'Stop loss beschermd door het vereiste aantal PD arrays.',
        state: 'Sweep aan de andere kant + displacement passend bij de gekozen soort setup.',
    },
    weights: {
        bias: 'HTF-bias',
        context: 'Sessiecontext',
        dol: 'Draw on liquidity',
        entry: 'Kwaliteit van de entry',
        mental: 'Mentale staat',
        rr: 'Risk / reward',
        sl: 'Bescherming van de stop',
        state: 'Marktsituatie',
    },
};
