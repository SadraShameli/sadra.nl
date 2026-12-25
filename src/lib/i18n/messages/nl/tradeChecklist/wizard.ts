import { type tradeChecklistWizardMessages } from '~/lib/i18n/messages/en/tradeChecklist/wizard';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistWizardMessages: Translated<
    typeof tradeChecklistWizardMessages
> = {
    accountCaption: '{account}-account',
    accountType: 'Soort account',
    back: 'Terug',
    bias: { bearish: 'Omlaag', bullish: 'Omhoog', unclear: 'Onduidelijk' },
    biasConviction: 'Hoe zeker je bent van de richting',
    biasLegend: 'Richting, {timeframe}',
    bothSided: 'Koersdoelen aan beide kanten?',
    bothSidedDescription: 'Zo ja, dan is er geen trade tot er één is geraakt.',
    clearAll: 'Keuze wissen',
    dayType: 'Soort dag',
    dayTypeHints: {
        balanced: 'Past bij een omkering',
        imbalanced: 'Past bij een voortzetting',
    },
    dayTypes: { balanced: 'Zijwaarts', imbalanced: 'Eén richting' },
    displacement: 'Laatste sterke beweging',
    displacementHints: {
        away: 'Tegen de trade in',
        none: 'Nog geen sterke beweging',
        toward: 'Ondersteunt de trade',
    },
    displacements: {
        away: 'Van het doel af',
        none: 'Nog geen',
        toward: 'Naar het doel toe',
    },
    dolDistance: 'Afstand tot het doel (R)',
    dolSingular: 'Eén duidelijk koersdoel',
    dolSingularDescription: 'Eén niveau boven of onder de prijs.',
    dolTaken: 'Koersdoel al geraakt',
    dolTakenDescription: 'Zo ja, dan is er geen trade.',
    dolType: 'Soort koersdoel',
    expectedSlippage: 'Verwachte slippage (R)',
    flag: 'Waarschuwing',
    gradeSetup: 'Deze setup beoordelen',
    knockoutFlag: 'Geen trade',
    macroWindow: 'Handelstijd nu',
    mental: {
        boredomHunt: 'Zoek ik een trade omdat ik wil traden?',
        distracted: 'Leidt iets me af?',
        hesitation: 'Ben ik bang terwijl de setup goed is?',
        revengeOrFomo: 'Heb ik net een trade gemist of verlies genomen?',
    },
    mentalRules: {
        boredomHunt: 'Als je ernaar moet zoeken, is hij er niet.',
        distracted: 'Neem geen trade zonder volle aandacht.',
        hesitation: 'Klopt de setup, neem hem dan. Wacht niet op meer bewijs.',
        revengeOrFomo:
            'Probeer het niet terug te verdienen. Wacht op de volgende sessie.',
    },
    narrativeCoherent: 'Dag en setup passen bij elkaar',
    narrativeCoherentDetail: 'Dit soort setup past bij dit soort dag.',
    narrativeMismatch: 'Dag en setup passen niet',
    narrativeMismatchDetail:
        'Een zijwaartse dag past bij een omkering, een dag met één richting bij een voortzetting.',
    next: 'Volgende',
    notesPlaceholder: 'Alles wat je over deze trade wilt onthouden.',
    opposingSweep: 'Stops aan de andere kant zijn geraakt',
    opposingSweepDescription:
        'Ging de prijs eerst door een top of bodem in de andere richting?',
    outsideWindow: 'Buiten handelstijden: geen trade',
    overExtended: 'De markt is al ver doorgelopen',
    overExtendedDescription: 'Laat instappen kost punten.',
    planMinimum: 'Minimum van je plan: {minimum, number}R',
    planMinimumBelow: 'Onder het minimum van je plan',
    planMinimumDetail: 'Doel min slippage. Je plan vraagt {minimum, number}R.',
    planMinimumMet: 'Haalt het minimum van je plan',
    quotaDescription:
        'Je plan staat {limit, plural, one {# trade} other {# trades}} per venster toe op elk account.',
    quotaUsed: 'Trades van dit venster al genomen?',
    riskHint: '{amount} risico',
    riskThisTrade: 'Risico van deze trade',
    selectAll: 'Alles selecteren',
    setupTypeHints: {
        continuation: 'Mee met de richting',
        reversal: 'Aan de rand van het prijsbereik',
    },
    softFlag: 'Kost punten',
    step: 'Stap {step, number} van {steps, number}',
    steps: {
        bias: {
            subtitle:
                'Kijk eerst naar de weekgrafiek, dan naar de dag en lager.',
            title: 'Richting',
        },
        context: {
            subtitle: 'De tijd, het account en de trades die je over hebt.',
            title: 'Sessie',
        },
        dol: {
            subtitle: 'Waar de prijs heen gaat: één niveau erboven of eronder.',
            title: 'Koersdoel',
        },
        entry: {
            subtitle:
                'Hoe meer redenen op dezelfde prijs, hoe hoger het cijfer.',
            title: 'Instap',
        },
        finals: {
            subtitle: 'Laatste waarschuwingen en je notities.',
            title: 'Laatste controles',
        },
        mental: {
            subtitle: 'Eén keer ja betekent hier: geen trade.',
            title: 'Gemoedstoestand',
        },
        rr: {
            subtitle:
                'Wat je na slippage wint, vergeleken met het minimum van je plan.',
            title: 'Opbrengst/risico',
        },
        sl: {
            subtitle:
                'De stop moet achter genoeg prijszones liggen, anders is er geen trade.',
            title: 'Bescherming van de stop',
        },
        state: {
            subtitle: 'De laatste bewegingen en wat voor dag het is.',
            title: 'Markt',
        },
    },
    stopExposed: 'Geen trade: de stop is niet beschermd',
    stopHints: {
        bb: 'De stop ligt achter een breaker block.',
        ob: 'De stop ligt achter een order block.',
        swing: 'De stop ligt achter een duidelijke top of bodem.',
    },
    stopProtected: 'De stop is beschermd',
    stopRequirement:
        'Je plan vraagt {required, plural, one {# prijszone} other {# prijszones}} achter de stop.',
    stops: {
        bb: 'Achter een breaker block',
        ob: 'Achter een order block',
        swing: 'Achter een duidelijke top of bodem',
    },
    targetR: 'Doel (R)',
    timeframes: {
        daily: 'Dag',
        fifteenMin: '15 minuten',
        fourHour: '4 uur',
        oneHour: '1 uur',
        weekly: 'Week',
    },
};
