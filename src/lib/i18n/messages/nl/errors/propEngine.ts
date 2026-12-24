import { type propEngineErrorMessages } from '~/lib/i18n/messages/en/errors/propEngine';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineErrorMessages: Translated<
    typeof propEngineErrorMessages
> = {
    advisor: {
        instantFundedEval:
            '{plan}: een direct funded plan heeft geen evalfase om de grootte voor te bepalen',
    },
    copyGroup: {
        belowOneContract:
            'Een copy group krijgt bij deze stop geen sizing: één contract riskeert daar meer dan de grootte die de limieten van de leden per kopie overlaten.',
        duplicateMember:
            'Id\'s van leden van een copy group moeten uniek zijn; "{id}" komt meer dan één keer voor.',
        evalNotSupported:
            'De simulatie van copy groups werkt alleen voor groepen in de funded fase; copy groups in de evalfase zijn nog niet gemodelleerd.',
        liveNotModeled:
            'Sizing van copy groups is voor live accounts nog niet gemodelleerd.',
        mixedStageSimulation:
            'Alle leden van een gesimuleerde copy group moeten in dezelfde fase zitten voordat de simulatie kan draaien; groepssimulatie vraagt één fase.',
        mixedStageSizing:
            'Alle leden van een copy group moeten in dezelfde fase zitten voordat er sizing mogelijk is; groepssizing vraagt één fase.',
        noMembers: 'Een copy group heeft minstens één lid nodig voor sizing.',
        noRungToday:
            'Een copy group krijgt geen sizing zolang een lid vandaag geen rung meer over heeft om te traden.',
    },
    copySplit: {
        belowOneContract:
            'risico per account {risk, number, usd} is lager dan het risico van één {symbol}-contract bij een stop van {stop} punten ({contractRisk, number, usd}): deze splitsing zou nooit in hele contracten handelen, en naar boven afronden zou meer riskeren dan gevraagd',
    },
    driftEdge: {
        anchor: 'de reward-to-risk-verhouding van het ankerpunt moet positief zijn, kreeg {rr}',
        noFit: 'kon geen drift edge passend maken op winstpercentage {winrate} bij rr {rr}',
        winrate:
            'het winstpercentage voor de fit moet groter dan 0 en kleiner dan 1 zijn, kreeg {winrate}',
    },
    ladderGrid: {
        atLeastBound: '{field} moet >= {bound} zijn, kreeg "{value}"',
        atLeastOne: '{field} moet >= 1 zijn, kreeg "{value}"',
        atMost: '{field} moet <= {limit} zijn, kreeg "{value}"',
        finiteNumber: '{field} moet een eindig getal zijn, kreeg "{value}"',
        positive: '{field} moet > 0 zijn, kreeg "{value}"',
        tooLarge:
            'ladderraster heeft {size, number} ladders, boven de limiet van {limit, number}',
        tooLargeRemedies:
            'ladderraster heeft {size, number} ladders, boven de limiet van {limit, number}: verhoog {step}, verlaag {slots} of verklein {lo}/{max}',
        tooLargeRemediesWithLimit:
            'ladderraster heeft {size, number} ladders, boven de limiet van {limit, number}: verhoog {step}, verlaag {slots}, verklein {lo}/{max} of verhoog {limitField}',
        wholeNumber: '{field} moet een heel getal zijn, kreeg "{value}"',
    },
    policy: {
        capNeedsCountTrigger:
            'een aangepaste limiet op payouts in totaal heeft een geverifieerde trigger op het aantal als basis nodig',
        commissionTooHigh:
            'mag hoogstens {maximum, number, usd} per round trip zijn, in dollars, niet in centen',
        countTriggerNeedsCount:
            'een geverifieerde trigger op het aantal heeft het totale aantal payouts nodig',
        moreThanZero: 'moet meer dan nul zijn',
        rebuyLagBasis:
            'een op nul aangenomen wachttijd bij opnieuw kopen moet 0 dagen zijn; een gemeten wachttijd heeft de gemeten basis nodig',
        stopNeedsInstrument:
            'stopPoints heeft een instrument nodig: zonder instrument heeft een stop in punten geen dollarbedrag',
        wholeCents: 'moet een heel aantal centen zijn',
    },
    reconstruction: {
        highestEod:
            'Een EOD trailing drawdown heeft het hoogste EOD-saldo nodig om de grens te reconstrueren',
        highestIntraday:
            'Een intraday trailing drawdown heeft het hoogste intradaysaldo nodig om de grens te reconstrueren',
        newSnapshot:
            'Een payout is nieuwer dan de laatste snapshot en de snapshot heeft geen hoogste EOD-saldo, dus de ondergrens na de payout is onbekend; voer een nieuwe snapshot in',
    },
    rulebook: {
        dailyCapMultiple:
            'De factor voor de daily profit cap ({multiple, number, exact}) moet minstens de reward to risk ({rr, number, exact}) zijn, anders schiet één winst over de daily profit cap heen',
        expectancyCeiling:
            'het plafond voor een normale expectancy ({typical, number, exact}R) mag niet boven dat voor een sterke ({strong, number, exact}R) liggen',
        ladderFractionCount: 'Vul 1 tot {max, number} ladderdelen in',
        ladderFractions:
            'ladderfracties moeten samen 1 zijn, kreeg {total, number, exact}',
        retainedCushion:
            'behouden cushion onder de standaard minimale cushion van {minimum, number, usd} die na een payout blijft staan; zet allowBelowHardRule2 aan om hem te houden',
        retainedCushionRequest:
            'een gevraagde behouden cushion onder de standaard minimale cushion van {minimum, number, usd} die na een payout blijft staan; zet allowBelowHardRule2 aan in het regelboek om hem te houden',
    },
    simInputs: {
        belowOneContract:
            '{field} {risk, number, usd} is lager dan het risico van één {symbol}-contract bij een stop van {stop} punten ({contractRisk, number, usd}): vast funded risico wordt geplaatst in hele contracten en naar beneden afgerond, dus het zou nooit handelen, en naar boven afronden zou meer riskeren dan gevraagd. Verhoog het naar minstens {contractRisk, number, usd}, of gebruik een micro-instrument of een krappere stop.',
        needsPositionSizing:
            '{field} heeft position sizing nodig: stel stopPoints (een positieve stopafstand in punten) en instrument in, zodat risico als percentage van de cushion wordt geplaatst in hele contracten, minstens één en hoogstens de {scope} contractlimiet.',
    },
    snapshot: {
        balanceFarAbove:
            'Een {field, select, balance {saldo} balanceAtLastPayout {saldo bij de laatste payout} dashboardFloor {ondergrens op het dashboard} floorAtLastPayout {ondergrens bij de laatste payout} highestEodBalance {hoogste saldo op dagslot} other {hoogste intradaysaldo}} van {amount, number, usd} ligt {above, number, usd} boven de accountgrootte van {accountSize, number, usd}, meer dan de {ceiling, number, usd} die {phase, select, eval {een evaluatieaccount} other {een funded account}} redelijkerwijs kan winnen. Controleer de accountgrootte en het bedrag.',
        balanceFarAboveZeroBased:
            'Een {field, select, balance {saldo} balanceAtLastPayout {saldo bij de laatste payout} dashboardFloor {ondergrens op het dashboard} floorAtLastPayout {ondergrens bij de laatste payout} highestEodBalance {hoogste saldo op dagslot} other {hoogste intradaysaldo}} van {amount, number, usd} (vanaf $\u{A0}0, {nominal, number, usd} in totaal) ligt {above, number, usd} boven de accountgrootte van {accountSize, number, usd}, meer dan de {ceiling, number, usd} die {phase, select, eval {een evaluatieaccount} other {een funded account}} aannemelijk wint. Controleer de accountgrootte en het bedrag.',
        balanceLooksNominal:
            'Een {field, select, balance {saldo} balanceAtLastPayout {saldo bij de laatste payout} dashboardFloor {ondergrens op het dashboard} floorAtLastPayout {ondergrens bij de laatste payout} highestEodBalance {hoogste saldo op dagslot} other {hoogste intradaysaldo}} van {amount, number, usd} vanaf $\u{A0}0 zou dit account van {accountSize, number, usd} op {nominal, number, usd} zetten. Als het dashboard van de firm het volledige accountsaldo toont, zet de dashboardweergave dan op nominaal.',
        balanceLooksZeroBased:
            'Een {field, select, balance {saldo} balanceAtLastPayout {saldo bij de laatste payout} dashboardFloor {ondergrens op het dashboard} floorAtLastPayout {ondergrens bij de laatste payout} highestEodBalance {hoogste saldo op dagslot} other {hoogste intradaysaldo}} van {amount, number, usd} is op of onder de beginondergrens van {startingFloor, number, usd} van een account van {accountSize, number, usd}, dus het account zou al verloren zijn. Als het dashboard van de firm winst vanaf $\u{A0}0 toont, zet de dashboardweergave dan op vanaf $\u{A0}0.',
        cushionAboveDrawdown:
            'Een ondergrens op het dashboard van {floor, number, usd} laat {cushion, number, usd} cushion onder het saldo van {balance, number, usd}, meer dan de trailing drawdown van {drawdown, number, usd} toelaat voordat hij vastzit.',
        cushionAboveDrawdownAtClose:
            'Een ondergrens op het dashboard van {floor, number, usd} laat {cushion, number, usd} cushion onder het saldo van {balance, number, usd}, meer dan de trailing drawdown van {drawdown, number, usd} toelaat voordat hij vastzit. Het snapshotsaldo is het slot aan het eind van de dag van de snapshotdatum.',
        floorAtOrAboveBalance:
            'Een {field, select, balance {saldo} balanceAtLastPayout {saldo bij de laatste payout} dashboardFloor {ondergrens op het dashboard} floorAtLastPayout {ondergrens bij de laatste payout} highestEodBalance {hoogste saldo op dagslot} other {hoogste intradaysaldo}} van {floor, number, usd} is op of boven het {balanceField, select, balance {saldo} balanceAtLastPayout {saldo bij de laatste payout} dashboardFloor {ondergrens op het dashboard} floorAtLastPayout {ondergrens bij de laatste payout} highestEodBalance {hoogste saldo op dagslot} other {hoogste intradaysaldo}} van {balance, number, usd}, dus het account zou al verloren zijn.',
        floorBelowStart:
            'Een {field, select, balance {saldo} balanceAtLastPayout {saldo bij de laatste payout} dashboardFloor {ondergrens op het dashboard} floorAtLastPayout {ondergrens bij de laatste payout} highestEodBalance {hoogste saldo op dagslot} other {hoogste intradaysaldo}} van {amount, number, usd} is lager dan de beginondergrens van {startingFloor, number, usd} van een account van {accountSize, number, usd}, maar een ondergrens zakt nooit onder zijn beginpunt. Controleer het bedrag en de dashboardweergave.',
        floorBelowStartZeroBased:
            'Een {field, select, balance {saldo} balanceAtLastPayout {saldo bij de laatste payout} dashboardFloor {ondergrens op het dashboard} floorAtLastPayout {ondergrens bij de laatste payout} highestEodBalance {hoogste saldo op dagslot} other {hoogste intradaysaldo}} van {amount, number, usd} (vanaf $\u{A0}0, {nominal, number, usd} in totaal) is lager dan de beginondergrens van {startingFloor, number, usd} van een account van {accountSize, number, usd}, maar een ondergrens zakt nooit onder zijn beginpunt. Controleer het bedrag en de dashboardweergave.',
        fundedResetNotOffered:
            '{plan} biedt geen funded reset, dus {used, plural, one {# funded reset kan} other {# funded resets kunnen}} niet zijn gebruikt.',
        fundedResetNotTaken:
            'Dit account heeft de optie {option} niet genomen, dus {used, plural, one {# funded reset kan} other {# funded resets kunnen}} niet zijn gebruikt.',
        fundedResetsAboveAllowed:
            '{plan} staat hoogstens {allowed, plural, one {# funded reset} other {# funded resets}} toe voor de eerste payout, niet {used}.',
        highestEodBelowBalance:
            'Het hoogste saldo op dagslot van {highest, number, usd} is lager dan het saldo van {balance, number, usd}. Het snapshotsaldo is het slot aan het eind van de dag van de snapshotdatum. Geen slot kan hoger zijn dan het hoogste slot, dus vul het saldo op het slot in, niet een stand tijdens de sessie.',
        highestIntradayBelowClose:
            'Het hoogste intradaysaldo van {highest, number, usd} is lager dan {close, number, usd}, een saldo dat het account al bereikte, maar de intradaypiek omvat elk slot.',
        implausible: 'Onwaarschijnlijke accountsnapshot: {issues}',
        issue: '{field}: {issue}',
        liveStart:
            'Een live account na {plan} begint op {start, number, usd}, niet {entered, number, usd}.',
        liveStartRange:
            'Een live account na {plan} begint tussen {lowest, number, usd} en {highest, number, usd}, niet {entered, number, usd}.',
    },
    start: {
        closedForInactivity:
            'consecutiveIdleDays ({days}) is op of voorbij de inactiviteitslimiet van {limit} van {plan} voor de fase {phase}: het account is al gesloten wegens inactiviteit',
        evalBusted: 'het account is al verloren',
        evalPassed: 'het account heeft de eval al gehaald',
        fundedBusted: 'het funded account is al verloren',
        fundedConcluded: 'het funded account is al beëindigd',
        noSessionInHorizon:
            'elapsedDays ({elapsed}) laat geen sessie over binnen de simulatiehorizon (maxDays {horizon})',
        noSessionUnderDayCap:
            'elapsedDays ({elapsed}) laat geen sessie over onder de limiet op evaldagen ({cap})',
        payoutRequestBelowMinimum:
            'payoutRequestPolicy is FullRequestOnly met payoutRequestSize {request}, onder de minimale payout-aanvraag van {plan} van {minimum}',
    },
    valueChain: {
        eligibleStepFailed:
            'de stap waarin de eerste payout is toegestaan mislukte ({reason}), dus er is geen account om de eerste payout van te nemen',
        noEligibleAccount:
            'value/ValueChain: geen account van {accountSize} dollar waarvoor de eerste payout is toegestaan haalt de payouteisen na de gedocumenteerde aanvraag ({blocker}), zelfs niet bij {sessions} gelijke winstsessies van samen {ceiling} dollar',
    },
};
