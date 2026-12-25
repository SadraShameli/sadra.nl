import { type positionSizeMessages } from '~/lib/i18n/messages/en/propToolPages/positionSize';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPositionSizeMessages: Translated<
    typeof positionSizeMessages
> = {
    input: {
        fundedStartTier: 'Start',
        fundedTier: 'Vanaf {profit} winst',
        instrument: 'Instrument',
        phase: 'Fase',
        retryFee: 'Kosten nieuwe poging ($)',
        retryFeeInvalid: 'Vul een bedrag van 0 of meer in.',
        risk: 'Risico per trade ($)',
        riskInvalid: 'Vul een bedrag boven 0 in.',
        room: 'Ruimte ($)',
        roomInfo:
            'Wat je vandaag nog mag verliezen voordat een limiet je stopt.',
        roomInvalid: 'Vul een bedrag van 0 of meer in, of laat het leeg.',
        stop: 'Stop (punten)',
        stopInvalid: 'Vul een stop in van {min} tot {max} punten.',
        tier: 'Contractlimiet bij',
        title: 'Trade',
        unit: 'Risico tonen in',
    },
    note: {
        atRiskIfBusted:
            'Als je het account verliest, kost een nieuwe poging {fee}.',
        belowOneContract:
            'Eén {symbol}-contract met een stop van {stop} punten riskeert {contractRisk}, meer dan je {risk}. Neem een stop dichterbij, een microcontract of meer risico.',
        cappedOffTick:
            'De limiet {phase, select, eval {in de eval} other {funded}} is {cap} {symbol}, terwijl er {fitting} passen bij een stop van {stop} punten. Voor {risk} zou de stop {exactStop} punten zijn; de dichtstbijzijnde stap van {tick} is {tickStop} punten en riskeert {tickRisk}.',
        cappedOnTick:
            'De limiet {phase, select, eval {in de eval} other {funded}} is {cap} {symbol}, terwijl er {fitting} passen bij een stop van {stop} punten. Met een stop van {tickStop} punten riskeer je {tickRisk}.',
        exactStop:
            'Voor {risk} op {contracts} {symbol} is de stop {exactStop} punten. De dichtstbijzijnde stap van {tick} is {tickStop} punten en riskeert {tickRisk}.',
        limitedByRoom:
            'Je mag vandaag nog {room} verliezen, dus de positie is berekend voor {room} en niet voor je {risk}.',
    },
    phase: { eval: 'Eval', funded: 'Funded' },
    sibling: {
        exceedsBudget: 'Dat is meer dan de hele drawdown van je plan.',
        exceedsPlannedRisk: 'Dat is meer dan je wilt riskeren.',
        exceedsRoom: 'Dat is meer dan je vandaag nog mag verliezen.',
        risk: 'Let op het symbool: {contracts} op {symbol} zou {risk} riskeren.',
    },
    status: {
        belowOneContractEval:
            'Er past geen heel {symbol}-contract. Eén contract riskeert {contractRisk}.',
        belowOneContractRefused:
            'Er past geen heel {symbol}-contract. Eén contract riskeert {contractRisk}.',
        capped: '{contracts} {symbol}, begrensd door de {phase, select, eval {eval-contractlimiet} other {funded contractlimiet}}{hasStop, select, yes {; de stop voor het exacte risico is {stop} punten, met {stopRisk} risico} other {}}.',
        noRoomToday:
            'Je mag vandaag nog {room} verliezen, minder dan de {contractRisk} van één {symbol}-contract. Neem deze trade niet.',
        placed: '{contracts} {symbol}{hasLeftover, select, yes {, {leftover} over} other {}}{hasStop, select, yes {; de stop voor het exacte risico is {stop} punten, met {stopRisk} risico} other {}}.',
    },
    summary: {
        contracts: 'Contracten',
        contractsCaption:
            'Bij een stop van {stop} punten; één contract riskeert {contractRisk}',
        exactStop: 'Stop voor het exacte risico',
        exactStopCaption: 'Riskeert {risk} op {contracts} {symbol}',
        feeEquivalent: 'In kosten van een nieuwe poging: {disclosure}.',
        leftover: 'Niet gebruikt',
        leftoverCaption: 'Je riskeert {amount} met deze stop',
        limit: '{phase, select, eval {Eval-contractlimiet} other {Funded contractlimiet}}',
        limitBinds: 'De contractlimiet houdt je tegen',
        limitCaption: 'Speelt alleen bij een stop onder {stop} punten',
        noLimit: 'Geen limiet bekend',
        nothingLeft: 'De hele {amount} is gebruikt',
        noWholeContract: 'Er past geen heel contract',
        points: '{points} punten',
        risk: 'Risico',
        title: 'Positie',
    },
    unavailable: {
        lead: 'Verbeter de gemarkeerde velden om de positie te zien.',
        title: 'Nog geen positie',
    },
};
