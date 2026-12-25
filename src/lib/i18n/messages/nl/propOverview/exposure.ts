import { type propOverviewExposureMessages } from '~/lib/i18n/messages/en/propOverview/exposure';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewExposureMessages: Translated<
    typeof propOverviewExposureMessages
> = {
    basis: {
        'documented-dollars': 'Jouw regels, in dollars',
    },
    basisHeader: 'Op basis van',
    combinedCushion: 'Buffer samen',
    copyGroup: 'Copy group',
    emptyDescription: 'Je ziet hier hoeveel je op één dag kunt verliezen.',
    emptyTitle: 'Vul eerst saldo’s in',
    firstTradeRisk: 'Eerste trade',
    groupNote:
        'Deze {accounts} accounts winnen en verliezen samen, dus je kunt op één dag {loss} van de buffer van {cushion} verliezen.{leftOut, plural, =0 {} one { {leftOut, number} account telt niet mee: {members}.} other { {leftOut, number} accounts tellen niet mee: {members}.}}',
    groupsLabel: 'Per copy group',
    maxLossBasis:
        'Het meeste dat je op een dag kunt verliezen als je je regelboek volgt en elke trade verliest.',
    notComputed: 'Live accounts en accounts zonder saldo staan hieronder.',
    shareBasis:
        'Het deel van de buffer toont hoe dicht zo’n dag je bij verlies van het account brengt.',
};
