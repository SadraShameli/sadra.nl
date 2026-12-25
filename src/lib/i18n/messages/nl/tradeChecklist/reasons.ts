import { type tradeChecklistReasonsMessages } from '~/lib/i18n/messages/en/tradeChecklist/reasons';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistReasonsMessages: Translated<
    typeof tradeChecklistReasonsMessages
> = {
    balancedCoherent:
        'Een zijwaartse dag met een omkering aan de rand: dat past.',
    biasAligned: 'De richting per week en per dag is gelijk: {direction}.',
    biasAlignedNote: 'Week en dag zijn gelijk',
    biasPartialNote: 'Deels dezelfde richting',
    biasUnclear: 'De richting op de hogere grafieken is onduidelijk.',
    bothSided: 'Koersdoelen aan beide kanten: wacht tot er één is geraakt.',
    confluencesMissing:
        'Zoek nog {count, plural, one {# reden} other {# redenen}} bij de instap voor een A.',
    confluencesNone: 'Geen andere redenen bij de instap.',
    confluencesNote: '{count, plural, one {# reden} other {# redenen}}',
    confluencesStacked:
        '{count, number} redenen bij de instap ({confluences}).',
    displacementAway: 'De laatste sterke beweging gaat van je doel af.',
    displacementToward: 'De laatste sterke beweging gaat naar je doel toe.',
    distracted: 'Je bent afgeleid: neem geen trade.',
    dolClear: 'Duidelijk koersdoel ({liquidity}).',
    dolFar: 'Het doel ligt op {distance, number}R afstand: de prijs kan eerder omkeren.',
    dolMissing: 'Geen koersdoel gekozen.',
    dolNear:
        'Het doel ligt op maar {distance, number}R afstand: weinig ruimte.',
    dolNotSingular: 'Er is niet één duidelijk koersdoel.',
    dolRoom: 'Het doel ligt op {distance, number}R afstand: genoeg ruimte.',
    dolTaken: 'Het koersdoel is al geraakt.',
    flags: {
        boredomHunt: 'verveling',
        distracted: 'afleiding',
        hesitation: 'aarzeling',
        revengeOrFomo: 'wraak of angst om iets te missen',
    },
    fvgEntry: 'De instap ligt in een prijsgat (fair value gap).',
    fvgMissing: 'De instap ligt niet in een prijsgat (fair value gap).',
    hesitation: 'Je aarzelt: je volgt het plan misschien niet.',
    imbalancedCoherent:
        'Een dag met één richting en een trade die meegaat: dat past.',
    incoherent: 'De setup past niet bij het soort dag.',
    insideWindow: 'Binnen je handelstijden.',
    inventedSetup: 'Je zoekt uit verveling een trade. Laat het gaan.',
    knockoutImprovement:
        'Wacht op het volgende venster, met een helder hoofd en een beschermde stop.',
    knockoutViolation: 'Een van je eigen regels sluit deze trade uit.',
    lowerTimeframesConfirm: 'De lagere grafieken wijzen dezelfde kant op.',
    mentalClear: 'Helder hoofd: alle vier de controles zijn goed.',
    mentalClearNote: 'Helder hoofd',
    mentalFlagged: 'Gemoedstoestand: {flags}.',
    mentalFlagsNote:
        '{count, plural, one {# waarschuwing} other {# waarschuwingen}}',
    outsideWindow: 'Buiten je handelstijden.',
    outsideWindows: 'Buiten je handelstijden.',
    overExtended:
        'De markt is al te ver doorgelopen: je bent misschien te laat.',
    quotaUsed: 'Je hebt de trades van dit venster op dit account al genomen.',
    revengeOrFomo:
        'Je wilt verlies terugverdienen of bent bang iets te missen. Neem geen trade.',
    rrBelowMinimum:
        'De verwachte {expected, number, ::.0}R ligt onder het minimum van je plan, {minimum, number}R.',
    rrExceptional:
        'De verwachte {expected, number, ::.0}R na slippage is heel goed.',
    rrLiftTarget:
        'Leg het doel verder weg of de stop dichterbij om minstens {minimum, number}R te halen.',
    rrMeetsMinimum:
        'De verwachte {expected, number, ::.0}R haalt het minimum van je plan, {minimum, number}R.',
    rrNote: '{expected, number, ::.0}R netto',
    rrZero: 'Na slippage valt er niets meer te winnen.',
    stopExposed: 'Geen enkele prijszone beschermt de stop.',
    stopMissingArrays:
        'Zoek nog {count, plural, one {# prijszone} other {# prijszones}} om de stop te beschermen.',
    stopNote: '{count, number} van {required, number}',
    stopProtected:
        '{count, number} prijszones beschermen de stop ({required, number} nodig).',
    stopUnderProtected:
        'Maar {count, number} van de {required, number} prijszones beschermen de stop.',
    sweepMissing:
        'De prijs heeft niet eerst de stops aan de andere kant geraakt.',
    sweepPresent: 'De prijs heeft eerst de stops aan de andere kant geraakt.',
    weeklyMissing: 'Wacht voor een A tot de richting per week ook klopt.',
};
