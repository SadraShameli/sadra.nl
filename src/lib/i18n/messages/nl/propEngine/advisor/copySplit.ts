import { type propEngineAdvisorCopySplitMessages } from '~/lib/i18n/messages/en/propEngine/advisor/copySplit';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorCopySplitMessages: Translated<
    typeof propEngineAdvisorCopySplitMessages
> = {
    afterTargetDayCap:
        'je stopt voor de dag bij {amount} voor alle accounts samen in de eval; {fundedStop}',
    cushionAtMinimum: 'de standaardbuffer blijft in het account',
    cushionRequest: '{amount} blijft in het account',
    dayStop: {
        afterLosses:
            'na {count, select, 1 {1 verlies} other {{count} verliezen}}',
        afterTarget: 'bij {amount} winst',
        dayGreen: 'zodra de dag winst heeft',
        firstWin: 'na de eerste winst',
        none: 'nooit',
    },
    evalStop: 'in de eval stop je voor de dag: {stop}',
    fundedRiskFixed: 'in een funded account riskeer je {amount} per account',
    fundedRiskGiven: 'in een funded account riskeer je {amount} per account',
    fundedStopDefault: 'funded stop je voor de dag: {stop} (standaardregels)',
    fundedStopOwn: 'funded stop je voor de dag: {stop} (je regelboek)',
    fundedStrategy:
        'funded {trades, select, 1 {1 trade} other {{trades} trades}} per dag met {rr}:1',
    lifetimeCapNotChecked:
        'de limiet op payouts in totaal is niet gecontroleerd',
    noPositionSizing: 'risico’s worden niet op hele contracten afgerond',
    payout: '{request}, {cushion}',
    payoutRequest: 'payouts van {amount}',
    payoutRequestNotSet: 'geen payoutbedrag gekozen',
    rebuyLagMeasured:
        'een nieuw account na {days, select, 1 {1 dag} other {{days} dagen}}',
    rebuyLagZero: 'een nieuw account op dezelfde dag',
    sameTrades:
        'alle accounts nemen dezelfde trades, dus ze winnen en verliezen samen',
    strategy: 'winstpercentage {winrate}% bij {rr}:1, {days} funded dagen',
};
