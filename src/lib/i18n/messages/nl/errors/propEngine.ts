import { type propEngineErrorMessages } from '~/lib/i18n/messages/en/errors/propEngine';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineErrorMessages: Translated<
    typeof propEngineErrorMessages
> = {
    advisor: {
        instantFundedEval:
            '{plan} begint funded, dus er is geen eval om een risico voor te kiezen',
    },
    copyGroup: {
        belowOneContract:
            'Er is geen risico voor deze copy group: bij deze stop riskeert één contract al meer dan de limieten van de accounts toestaan.',
        duplicateMember: 'Het account “{id}” staat twee keer in de copy group.',
        evalNotSupported:
            'Copy groups kunnen alleen met funded accounts worden gesimuleerd, niet met evals.',
        liveNotModeled:
            'Voor copy groups met live accounts is er nog geen advies.',
        mixedStageSimulation:
            'Alle accounts van een copy group moeten in dezelfde fase zitten om ze samen te simuleren.',
        mixedStageSizing:
            'Alle accounts van een copy group moeten in dezelfde fase zitten om er één risico voor te kiezen.',
        noMembers: 'Een copy group heeft minstens één account nodig.',
        noRungToday:
            'Er is vandaag geen risico voor deze copy group, omdat een van de accounts vandaag niet meer mag handelen.',
    },
    copySplit: {
        belowOneContract:
            '{risk, number, usd} per account is minder dan één {symbol}-contract riskeert bij een stop van {stop} punten ({contractRisk, number, usd}), dus deze verdeling kan nooit handelen',
    },
    driftEdge: {
        anchor: 'de opbrengst/risico moet boven 0 zijn, niet {rr}',
        noFit: 'een winstpercentage van {winrate} bij een opbrengst/risico van {rr} kan niet worden berekend',
        winrate:
            'het winstpercentage moet tussen 0 en 1 liggen, niet {winrate}',
    },
    ladderGrid: {
        atLeastBound: '{field} moet {bound} of meer zijn, niet “{value}”',
        atLeastOne: '{field} moet 1 of meer zijn, niet “{value}”',
        atMost: '{field} moet {limit} of minder zijn, niet “{value}”',
        finiteNumber: '{field} moet een getal zijn, niet “{value}”',
        positive: '{field} moet boven 0 zijn, niet “{value}”',
        tooLarge:
            'dit geeft {size, number} ladders, en er kunnen er hoogstens {limit, number} worden vergeleken',
        tooLargeRemedies:
            'dit geeft {size, number} ladders, en er kunnen er hoogstens {limit, number} worden vergeleken: verhoog {step}, verlaag {slots} of breng {lo} en {max} dichter bij elkaar',
        tooLargeRemediesWithLimit:
            'dit geeft {size, number} ladders, en er kunnen er hoogstens {limit, number} worden vergeleken: verhoog {step}, verlaag {slots}, breng {lo} en {max} dichter bij elkaar of verhoog {limitField}',
        wholeNumber: '{field} moet een heel getal zijn, niet “{value}”',
    },
    policy: {
        capNeedsCountTrigger:
            'een limiet op payouts in totaal kan alleen worden gewijzigd als de firm je na een bekend aantal payouts live zet',
        commissionTooHigh:
            'mag hoogstens {maximum, number, usd} zijn voor kopen en verkopen samen, in dollars en niet in centen',
        countTriggerNeedsCount:
            'het aantal payouts waarna de firm je live zet ontbreekt',
        moreThanZero: 'moet boven 0 zijn',
        rebuyLagBasis:
            'de dagen tot nieuwe koop moeten 0 zijn, tenzij je ze hebt gemeten',
        stopNeedsInstrument:
            'kies ook een instrument, want zonder instrument heeft een stop in punten geen bedrag',
        wholeCents: 'moet een heel aantal centen zijn',
    },
    reconstruction: {
        highestEod:
            'Vul het hoogste saldo aan het einde van een dag in, want de drawdownlimiet beweegt daarmee mee',
        highestIntraday:
            'Vul het hoogste saldo tijdens een dag in, want de drawdownlimiet beweegt daarmee mee',
        newSnapshot:
            'Je had een payout na je laatste saldo, dus de drawdownlimiet is niet bekend. Vul een nieuw saldo in',
    },
    rulebook: {
        dailyCapMultiple:
            'De hoogste winst per dag ({multiple, number, exact}× het risico) moet minstens de opbrengst/risico ({rr, number, exact}:1) zijn, anders is één winst al te veel',
        expectancyCeiling:
            'de grens voor een normaal resultaat per trade ({typical, number, exact}R) mag niet boven de grens voor een sterk resultaat ({strong, number, exact}R) liggen',
        ladderFractionCount: 'Vul 1 tot {max, number} stappen in',
        ladderFractions:
            'De stappen moeten samen 100% zijn, niet {total, number, ::percent .##}',
        retainedCushion:
            'Houd na een payout minstens {minimum, number, usd} over, of sta in het regelboek een kleinere buffer toe',
        retainedCushionRequest:
            'Houd na een payout minstens {minimum, number, usd} over, of sta in het regelboek een kleinere buffer toe',
    },
    simInputs: {
        belowOneContract:
            'Het funded risico van {risk, number, usd} is minder dan één {symbol}-contract riskeert bij een stop van {stop} punten ({contractRisk, number, usd}), dus er kan nooit worden gehandeld. Vul minstens {contractRisk, number, usd} in, of kies een microcontract of een kleinere stop.',
        needsPositionSizing:
            'Kies een instrument en een stop, zodat een risico in procenten kan worden omgerekend naar hele contracten.',
    },
    snapshot: {
        balanceFarAbove:
            '{field, select, balance {Het saldo} balanceAtLastPayout {Het saldo na de laatste payout} dashboardFloor {De drawdownlimiet die de firm toont} floorAtLastPayout {De drawdownlimiet na de laatste payout} highestEodBalance {Het hoogste saldo aan het einde van een dag} other {Het hoogste saldo tijdens een dag}} van {amount, number, usd} ligt ver boven de accountgrootte van {accountSize, number, usd}. Controleer beide.',
        balanceFarAboveZeroBased:
            '{field, select, balance {Het saldo} balanceAtLastPayout {Het saldo na de laatste payout} dashboardFloor {De drawdownlimiet die de firm toont} floorAtLastPayout {De drawdownlimiet na de laatste payout} highestEodBalance {Het hoogste saldo aan het einde van een dag} other {Het hoogste saldo tijdens een dag}} van {amount, number, usd} boven $\u{A0}0 is te veel voor een account van {accountSize, number, usd}. Controleer beide.',
        balanceLooksNominal:
            '{field, select, balance {Het saldo} balanceAtLastPayout {Het saldo na de laatste payout} dashboardFloor {De drawdownlimiet die de firm toont} floorAtLastPayout {De drawdownlimiet na de laatste payout} highestEodBalance {Het hoogste saldo aan het einde van een dag} other {Het hoogste saldo tijdens een dag}} van {amount, number, usd} is te hoog voor een saldo dat bij $\u{A0}0 begint. Kies “Begint bij de accountgrootte” als je firm het zo toont.',
        balanceLooksZeroBased:
            '{field, select, balance {Het saldo} balanceAtLastPayout {Het saldo na de laatste payout} dashboardFloor {De drawdownlimiet die de firm toont} floorAtLastPayout {De drawdownlimiet na de laatste payout} highestEodBalance {Het hoogste saldo aan het einde van een dag} other {Het hoogste saldo tijdens een dag}} van {amount, number, usd} ligt onder de limiet van {startingFloor, number, usd}, dus het account zou verloren zijn. Kies “Begint bij $\u{A0}0” als je firm het zo toont.',
        cushionAboveDrawdown:
            'Een drawdownlimiet van {floor, number, usd} ligt te ver onder het saldo van {balance, number, usd}. Dit plan staat er hoogstens {drawdown, number, usd} tussen toe.',
        cushionAboveDrawdownAtClose:
            'Een drawdownlimiet van {floor, number, usd} ligt te ver onder het saldo van {balance, number, usd}. Dit plan staat er hoogstens {drawdown, number, usd} tussen toe. Vul het saldo aan het einde van de dag in.',
        floorAtOrAboveBalance:
            '{field, select, balance {Het saldo} balanceAtLastPayout {Het saldo na de laatste payout} dashboardFloor {De drawdownlimiet die de firm toont} floorAtLastPayout {De drawdownlimiet na de laatste payout} highestEodBalance {Het hoogste saldo aan het einde van een dag} other {Het hoogste saldo tijdens een dag}} ({floor, number, usd}) moet onder {balanceField, select, balance {het saldo} balanceAtLastPayout {het saldo na de laatste payout} dashboardFloor {de drawdownlimiet die de firm toont} floorAtLastPayout {de drawdownlimiet na de laatste payout} highestEodBalance {het hoogste saldo aan het einde van een dag} other {het hoogste saldo tijdens een dag}} ({balance, number, usd}) liggen, anders zou het account verloren zijn.',
        floorBelowStart:
            '{field, select, balance {Het saldo} balanceAtLastPayout {Het saldo na de laatste payout} dashboardFloor {De drawdownlimiet die de firm toont} floorAtLastPayout {De drawdownlimiet na de laatste payout} highestEodBalance {Het hoogste saldo aan het einde van een dag} other {Het hoogste saldo tijdens een dag}} van {amount, number, usd} ligt onder {startingFloor, number, usd}, de limiet waarmee dit account begon, en die daalt nooit. Controleer het bedrag en “Hoe je firm het saldo toont”.',
        floorBelowStartZeroBased:
            '{field, select, balance {Het saldo} balanceAtLastPayout {Het saldo na de laatste payout} dashboardFloor {De drawdownlimiet die de firm toont} floorAtLastPayout {De drawdownlimiet na de laatste payout} highestEodBalance {Het hoogste saldo aan het einde van een dag} other {Het hoogste saldo tijdens een dag}} van {amount, number, usd} ligt onder de limiet waarmee dit account begon, en die daalt nooit. Controleer het bedrag en “Hoe je firm het saldo toont”.',
        fundedResetNotOffered:
            '{plan} heeft geen funded reset, dus je kunt geen {used, plural, one {# funded reset} other {# funded resets}} hebben gebruikt.',
        fundedResetNotTaken:
            'Je hebt de optie {option} voor dit account niet gekozen, dus je kunt geen {used, plural, one {# funded reset} other {# funded resets}} hebben gebruikt.',
        fundedResetsAboveAllowed:
            '{plan} staat hoogstens {allowed, plural, one {# funded reset} other {# funded resets}} toe voor de eerste payout, niet {used}.',
        highestEodBelowBalance:
            'Het hoogste saldo aan het einde van een dag kan niet lager zijn dan je saldo ({balance, number, usd}). Vul het hoogste in dat je ooit had.',
        highestIntradayBelowClose:
            'Het hoogste saldo tijdens een dag kan niet lager zijn dan {close, number, usd}, een saldo dat je al had. Vul het hoogste in dat je ooit had.',
        implausible: 'Dit saldo past niet bij het account. {issues}',

        liveStart:
            'Een live account na {plan} begint op {start, number, usd}, niet op {entered, number, usd}.',
        liveStartRange:
            'Een live account na {plan} begint tussen {lowest, number, usd} en {highest, number, usd}, niet op {entered, number, usd}.',
    },
    start: {
        closedForInactivity:
            'het account is al gesloten: {days} dagen zonder trade, en {plan} staat er {limit} toe',
        evalBusted: 'het account is al verloren',
        evalPassed:
            'het saldo heeft het winstdoel bereikt, dus leg eerst vast dat je de eval hebt gehaald',
        fundedBusted: 'het funded account is al verloren',
        fundedConcluded: 'het funded account is al beëindigd',
        noSessionInHorizon:
            'na {elapsed} dagen is er geen handelsdag meer over, want de simulatie kijkt {horizon} dagen vooruit',
        noSessionUnderDayCap:
            'na {elapsed} dagen is er geen handelsdag meer over, want deze eval mag {cap} dagen duren',
        payoutRequestBelowMinimum:
            'de payout van {request} dollar ligt onder het minimum van {minimum} dollar van {plan}',
    },
    valueChain: {
        eligibleStepFailed:
            'de eerste payout kan niet worden berekend, omdat de stap ervoor mislukte ({reason})',
        noEligibleAccount:
            'geen account van {accountSize} dollar voldoet na deze aanvraag nog aan de payoutregels ({blocker}), ook niet met {sessions} gelijke winstdagen van samen {ceiling} dollar',
    },
};
