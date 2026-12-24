import { type positionSizeMessages } from '~/lib/i18n/messages/en/propToolPages/positionSize';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPositionSizeMessages: Translated<
    typeof positionSizeMessages
> = {
    input: {
        fundedStartTier: 'Start van funded',
        fundedTier: 'Vanaf {profit} winst',
        instrument: 'Instrument',
        instrumentOption: '{symbol}: {name} ({value} per punt)',
        optional: 'Optioneel, laat leeg om over te slaan',
        phase: 'Fase',
        retryFee: 'Kosten van een nieuwe poging ($)',
        retryFeeInvalid:
            'Vul voor een nieuwe poging een bedrag van $\u{A0}0 of meer in.',
        risk: 'Risico per trade ($)',
        riskInvalid: 'Vul een risico boven $\u{A0}0 in.',
        room: 'Ruimte die vandaag over is (cushion of daily loss limit)',
        roomInvalid:
            'Vul een ruimte van $\u{A0}0 of meer in, of laat het leeg.',
        stop: 'Stop van vandaag (punten)',
        stopInvalid: 'Vul een stop in van {min} tot {max} punten.',
        tier: 'Niveau van de funded contractlimiet',
        title: 'Trade',
        unit: 'Risico tonen als',
    },
    note: {
        atRiskIfBusted:
            'Op het spel als het account verloren gaat: {fee} (kosten van een nieuwe poging), uitgaande van een verse eval; kosten die je al hebt betaald, worden er nooit bij opgeteld.',
        belowOneContract:
            'Er past geen heel {symbol}-contract: één contract bij een stop van {stop} punten riskeert {contractRisk}, meer dan jouw {risk}. De evalsimulatie rekent nog steeds met {risk} per trade, omdat evalrisico wordt begrensd door de contractlimiet en niet wordt afgerond op hele contracten, maar een echte order heeft minstens één contract nodig: verhoog het risico, neem een krappere stop of gebruik een micro.',
        cappedOffTick:
            'De {phase, select, eval {eval-contractlimiet} other {funded contractlimiet}} is {cap} {symbol}: bij je stop van {stop} punten zouden er {fitting} passen. {risk} op {cap} contracten komt uit op een stop van {exactStop} punten, naast de tick van {tick} punten: verschuif de entry naar een stop van {tickStop} punten, dat riskeert {tickRisk}. Een ruimere stop op {cap} contracten riskeert meer dan je hebt ingevuld.',
        cappedOnTick:
            'De {phase, select, eval {eval-contractlimiet} other {funded contractlimiet}} is {cap} {symbol}: bij je stop van {stop} punten zouden er {fitting} passen. Verschuif de entry naar een stop van {tickStop} punten om {tickRisk} op {cap} contracten te zetten. Een ruimere stop op {cap} contracten riskeert meer dan je hebt ingevuld.',
        exactStop:
            'De exacte stop voor {risk} op {contracts} {symbol} is {exactStop} punten, naast de tick van {tick} punten: naar beneden afgerond op {tickStop} punten riskeert dat {tickRisk}, nooit meer dan je hebt ingevuld.',
    },
    phase: { eval: 'Eval', funded: 'Funded' },
    sibling: {
        exceedsBudget:
            'Dat zou het volledige drawdown-budget van je plan overschrijden, niet de cushion of daily loss limit die vandaag over is: een reëel risico dat je alles verliest door één verkeerd aangeklikt symbool.',
        exceedsPlannedRisk:
            'Dat riskeert meer dan je met deze trade van plan was.',
        exceedsRoom:
            'Dat zou de ruimte overschrijden die vandaag over is (je cushion of daily loss limit): een reëel risico dat je alles verliest door één verkeerd aangeklikt symbool.',
        risk: 'Hetzelfde aantal contracten ({contracts}) op {symbol} zou {risk} riskeren.',
    },
    status: {
        belowOneContractEval:
            'Er past geen heel {symbol}-contract: één contract riskeert {contractRisk}.',
        belowOneContractRefused:
            'Er past geen heel {symbol}-contract: één contract riskeert {contractRisk}, en de funded simulatie weigert dit risico.',
        capped: '{contracts} {symbol}, begrensd door de {phase, select, eval {eval-contractlimiet} other {funded contractlimiet}}{hasStop, select, yes {; de stop voor het exacte risico is {stop} punten, met {stopRisk} risico} other {}}.',
        placed: '{contracts} {symbol}{hasLeftover, select, yes {, {leftover} over} other {}}{hasStop, select, yes {; de stop voor het exacte risico is {stop} punten, met {stopRisk} risico} other {}}.',
    },
    summary: {
        contracts: 'Contracten',
        contractsCaption:
            'bij een stop van {stop} punten; één contract riskeert {contractRisk}',
        evNeedsAccount:
            'EV op het spel heeft een account nodig; zie de accountpagina’s.',
        exactStop: 'Stop voor het exacte risico',
        exactStopCaption: 'riskeert {risk} op {contracts} {symbol}',
        feeEquivalent: 'Equivalent in kosten: {disclosure}.',
        leftover: 'Rest',
        leftoverCaption: '{amount} geplaatst bij je stop',
        limit: '{phase, select, eval {Eval-contractlimiet} other {Funded contractlimiet}}',
        limitBinds: 'de contractlimiet is bepalend: zie de stop',
        limitCaption:
            'vanaf een stop van {stop} ptn is de limiet niet meer bepalend',
        noLimit: 'niet gemodelleerd voor dit plan en deze fase',
        noWholeContract: 'er past geen heel contract',
        points: '{points} ptn',
        risk: 'Risico, getoond als',
        title: 'Positie',
    },
    unavailable: {
        lead: 'Verbeter het gemarkeerde veld om de positie te zien.',
        title: 'Nog geen positie',
    },
};
