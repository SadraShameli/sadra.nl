import { type propOverviewExposureMessages } from '~/lib/i18n/messages/en/propOverview/exposure';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewExposureMessages: Translated<
    typeof propOverviewExposureMessages
> = {
    basis: {
        'documented-dollars': 'Gedocumenteerde dollars',
    },
    basisHeader: 'Basis',
    combinedCushion: 'Gezamenlijke cushion',
    copyGroup: 'Copy group',
    emptyDescription:
        'Blootstelling vergelijkt het risico van elk account met zijn cushion.',
    emptyTitle: 'Vul saldo’s in om je blootstelling te zien',
    firstTradeRisk: 'Risico van de eerste trade',
    groupNote:
        'Telt als één gecorreleerde positie: {accounts} accounts kopiëren dezelfde trades, dus op één dag kan tot {loss} van de gezamenlijke cushion van {cushion} verloren gaan.{leftOut, plural, =0 {} one { {leftOut, number} lid telt niet mee: {members}.} other { {leftOut, number} leden tellen niet mee: {members}.}}',
    groupsLabel: 'Blootstelling per copy group',
    maxLossBasis:
        'Het maximale dagverlies is de som van de gedocumenteerde rungs van die dag (een funded account riskeert per trade zijn gedocumenteerde risico, een eval-account de rungs van zijn ladder), met de cushion als bovengrens; het risico van de eerste trade is de eerste rung. Beide zijn in dollars, niet in contracten.',
    notComputed:
        'Live accounts en accounts zonder bruikbare snapshot van het saldo worden niet berekend en staan hieronder met de reden.',
    shareBasis:
        'Het deel van de cushion dat op het spel staat, is het maximale dagverlies gedeeld door de cushion; een copy group deelt het gezamenlijke verlies door de gezamenlijke cushion.',
};
