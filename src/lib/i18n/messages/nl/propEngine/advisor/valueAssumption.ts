import { type propEngineAdvisorValueAssumptionMessages } from '~/lib/i18n/messages/en/propEngine/advisor/valueAssumption';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorValueAssumptionMessages: Translated<
    typeof propEngineAdvisorValueAssumptionMessages
> = {
    documentedRequest:
        'Payouts van {request} ({source, select, rulebook {uit je regelboek} other {zoals je invulde}})',
    documentedRequestRaised:
        'Payouts van {request}, het minimum van de firm, in plaats van {requested} ({source, select, rulebook {uit je regelboek} other {zoals je invulde}})',
    equalSessions:
        '{sessions, plural, one {# dag met dezelfde winst} other {# dagen met dezelfde winst}}: {reasons}',
    firstPayoutTaken:
        'Na de eerste payout: {debited} gaat uit het account, je ontvangt {received} en er blijft {balance} over',
    horizon:
        '{trials} simulaties (nummer {seed}) van {days} funded dagen en tot {evalDays} evaldagen',
    oneTradePerSession: 'Eén trade per dag tot de eerste payout',
    rebuyLagMeasured:
        'Een nieuw account na {days, select, 1 {1 dag} other {{days} dagen}}',
    rebuyLagZero: 'Een nieuw account op dezelfde dag',
    retainedCushion: '{cushion} blijft na een payout in het account ({basis})',
    retainedCushionRaised:
        '{cushion} blijft na een payout in het account ({basis}), omdat het plan meer vraagt dan {requested}',
    sessionReason: {
        consistency: 'de consistentieregel vraagt minstens {sessions} dagen',
        dayGate:
            '{sessions, plural, one {het plan vraagt # dag voor een payout} other {het plan vraagt # dagen voor een payout}}',
        extra: '{sessions, plural, one {# extra dag} other {# extra dagen}} om onder {multiple}× de accountgrootte te blijven',
    },
    settlement: '{debited} gaat uit het account en je ontvangt {received}',
    sizingComparison:
        '{session} per dag is {wins, plural, one {# winst} other {# winsten}} van {takeProfit}, {isAboveCap, select, yes {meer dan} other {binnen}} je {tradesPerDay, select, 1 {1 trade} other {{tradesPerDay} trades}} per dag; de hele winst kost minstens {days, plural, one {# dag} other {# dagen}}',
    strategy:
        'Je regelboek: winstpercentage {winrate}%, {rr}, risico {risk} en take profit {takeProfit} per trade, tot {tradesPerDay, select, 1 {1 trade} other {{tradesPerDay} trades}} per dag',
    totalProfit:
        '{total} winst, {perSession} per dag: het minste dat je voor een payout nodig hebt',
};
