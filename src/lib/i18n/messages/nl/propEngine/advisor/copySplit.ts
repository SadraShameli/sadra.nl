import { type propEngineAdvisorCopySplitMessages } from '~/lib/i18n/messages/en/propEngine/advisor/copySplit';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorCopySplitMessages: Translated<
    typeof propEngineAdvisorCopySplitMessages
> = {
    afterTargetDayCap:
        'de after-target-dagstop van {amount} is een groepstotaal, dus elk account krijgt er samen met het risico zijn deel van in de eval; {fundedStop}, niet de over de accounts verdeelde dagstop',
    cushionAtMinimum: 'behouden cushion op het gedocumenteerde minimum',
    cushionRequest: 'gevraagde behouden cushion {amount}',
    dayStop: {
        afterLosses: 'na {count} verliezen',
        afterTarget: 'after-target {amount}',
        dayGreen: 'dag groen',
        firstWin: 'eerste winst',
        none: 'geen',
    },
    evalStop: 'de evalfase gebruikt de ingevulde dagstop ({stop})',
    fundedRiskFixed:
        'funded risico {amount} per account, het vaste funded bedrag, niet gedeeld door de splitsing',
    fundedRiskGiven:
        'funded risico {amount} per account zoals opgegeven, niet gedeeld door de splitsing',
    fundedStopDefault:
        'de funded fase gebruikt per account de funded stop van het standaardregelboek ({stop})',
    fundedStopOwn:
        'de funded fase gebruikt per account de funded stop van je regelboek ({stop})',
    fundedStrategy:
        'funded trades per dag {trades} en reward multiple 1:{rr} volgen de ingevulde strategie, niet de funded trades per dag van het regelboek',
    lifetimeCapNotChecked:
        'triggers op de limiet van payouts in totaal zijn niet gecontroleerd in het live helpcentrum',
    noPositionSizing:
        'geen instrument en stop, dus het risico is niet afgerond op hele contracten',
    payout: '{request}, {cushion}',
    payoutRequest: 'payout-aanvraag {amount}',
    payoutRequestNotSet: 'payout-aanvraag niet ingesteld',
    rebuyLagMeasured: 'wachttijd bij opnieuw kopen {days} dagen, gemeten',
    rebuyLagZero:
        'de wachttijd bij opnieuw kopen is aangenomen op nul, wat optimistisch is',
    sameTrades:
        'de kopieën zijn enginekopieën die identieke trades nemen, dus ze winnen en verliezen samen: splitsen spreidt de groep niet, het verandert alleen de grootte van elk account',
    strategy: 'winstpercentage {winrate}% bij 1:{rr}, {days} funded dagen',
};
