import { type accountDetailAdviceViewMessages } from '~/lib/i18n/messages/en/propAccountDetail/adviceView';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailAdviceViewMessages: Translated<
    typeof accountDetailAdviceViewMessages
> = {
    bestPayoutSize:
        'Beste payoutgrootte {size}{sensitivity, select, sensitive { (gevoelig voor het credit: de rangschikking zonder credit is anders)} other {}}. {figures}',
    cap: {
        balanceShare:
            'Limiet op het saldoaandeel: {share} van de winst, {amount}{limits, select, yes { (beperkt het opneembare bedrag)} other {}}',
        remainingPayouts:
            'Nog {count, plural, one {{count, number} payout} other {{count, number} payouts}} over',
        request:
            'Limiet per aanvraag {amount}{limits, select, yes { (beperkt het opneembare bedrag)} other {}}',
    },
    dp: {
        assumedPlacement:
            'Geplaatst risico is in hele contracten van {instrument} met een stop van {stop} punten, het instrument en de stop waar de oplossing van uitging. Het volgt niet het instrument en de stop die hierboven zijn ingevuld.',
        eligible: 'Geschikt voor de DP-oplossing.',
        hidden: '{count, plural, one {Nog {count, number} DP-oplossing met andere instellingen wordt niet getoond.} other {Nog {count, number} DP-oplossingen met andere instellingen worden niet getoond.}}',
        intendedRisk: 'Trade {trade}: {risk}',
        noGateRun: '{reason}, dus er is geen gate-run van toepassing',
        notEligible: 'Niet geschikt voor de DP-oplossing.',
        notEligibleBecause: 'Niet geschikt voor de DP-oplossing: {reason}',
        notStored: 'het gate-resultaat is niet bij deze rij opgeslagen',
        notValidated:
            'Niet gevalideerd: {reason}. Zie deze cijfers als een niet-gevalideerde schatting, nooit als de sizingregel.',
        placedRisk: 'Trade {trade}: {risk} bedoeld, {placed} geplaatst',
        recorded:
            'Vastgelegd op {date} zonder oplossing, solver {solver}, configuratie {config}, doel {objective}',
        rungAtState: 'Op jouw stand',
        rungsDown:
            '{count, plural, one {{count, number} gedocumenteerde rung} other {{count, number} gedocumenteerde rungs}} lager',
        rungsUp:
            '{count, plural, one {{count, number} gedocumenteerde rung} other {{count, number} gedocumenteerde rungs}} hoger',
        samplesUnavailable: 'DP-risico wordt niet getoond: {reason}.',
        solved: 'Berekend op {date} in {seconds}s, solver {solver}, configuratie {config}, doel {objective}',
        stage: {
            eval: 'Evalrisico per trade, na elk verlies op volgorde',
            funded: 'Funded risico per trade, na elk verlies op volgorde',
        },
        stale: {
            'newer-payout':
                'Na deze oplossing is een payout ingevoerd of afgeschreven, dus de oplossing kan bij een hoger saldo horen.',
            'newer-snapshot':
                'Er is een nieuwere snapshot van het saldo, dus deze oplossing hoort bij een eerdere stand.',
            'plan-rules-changed':
                'De regels van het plan zijn gewijzigd sinds deze oplossing.',
            'solver-version-changed':
                'De DP-solver is gewijzigd sinds deze oplossing.',
        },
        unstoredPlacement:
            'Geplaatst risico is in hele contracten bij het instrument en de stop waar de oplossing van uitging. Geen van beide is bij deze rij opgeslagen, dus het volgt niet het instrument en de stop die hierboven zijn ingevuld.',
        validated:
            'Gevalideerd door een vastgelegde gate-run (er is geen verwijzing opgeslagen).',
        validatedBy: 'Gevalideerd door {reference}.',
        value: {
            'after-loss':
                'Na een verlies{risk, select, none {} other { bij {risk}}}: waarde {value}{adjusted, select, none {} other { (gecorrigeerd voor tempo {adjusted})}}',
            'after-win':
                'Na een winst{risk, select, none {} other { bij {risk}}}: waarde {value}{adjusted, select, none {} other { (gecorrigeerd voor tempo {adjusted})}}',
            candidate:
                'Kandidaat-risico{risk, select, none {} other { {risk}}}: waarde {value}{adjusted, select, none {} other { (gecorrigeerd voor tempo {adjusted})}}',
            current:
                'Jouw stand: waarde {value}{adjusted, select, none {} other { (gecorrigeerd voor tempo {adjusted})}}',
        },
        valuesHidden:
            'Bij deze rij zijn waardecijfers opgeslagen, maar die worden pas getoond als de DP is gevalideerd.',
    },
    emptyConsistency:
        'Er past geen rung onder het consistency-plafond van vandaag. Dit is geen verbod om te traden: een dag boven het plafond schuift alleen de payout op.',
    emptyNoTrade: 'Er is vandaag geen trade te plaatsen.',
    figure: {
        bustRate: 'Kans op verlies van het account',
        cashFromHere: 'Verwachte cash vanaf hier',
        costPerFunded: 'Kosten per funded',
        creditFreeCash: 'Cash vanaf hier zonder credit',
        creditFreeMonthlyNet: 'Netto per maand zonder credit',
        daysToFunded: 'Dagen tot funded',
        freshPassRate: 'Slagingspercentage van een verse poging',
        monthlyNet: 'Netto per maand',
        monthlyNetExpected: 'Verwacht netto per maand',
        passRate: 'Slagingspercentage',
        realizedCash: 'Gerealiseerde cash vanaf hier',
        realizedMonthlyNet: 'Gerealiseerd netto per maand',
        remainingCost:
            'Resterende kosten tot funded (zonder al betaalde kosten)',
        sessionsToPayout: 'Sessies tot de eerste payout',
    },
    firmMinimum:
        'Verhoogd naar het minimum van de firm van {minimum} (aangevraagd {requested}).',
    fundedCash:
        'Verwachte cash vanaf hier {expected}, incl. één beperkt credit voor een aanvraag aan het eind van de horizon; gerealiseerd {realized}.',
    fundedMonthlyNet:
        'Verwacht netto per maand {expected}, incl. één beperkt credit voor een aanvraag aan het eind van de horizon; gerealiseerd {realized}.',
    fundedRefusal: {
        'ladder-rung-below-one-contract':
            'Een rung van de ladder komt uit onder één contract bij deze stop.',
        'no-candidates':
            'Voor dit plan en deze stop kon geen funded kandidaat worden gemaakt.',
        'percent-needs-stop':
            'Een kandidaat met een percentage van de cushion heeft een instrument en een stop nodig.',
    },
    headline: '{rule}, per {date}',
    ladder: {
        certainPass:
            'Elke gesimuleerde poging vanaf deze stand slaagde, dus de standaardfout van de kosten is 0; dat is de grens van de steekproef, geen zekerheid.',
        fastest:
            'Snelste ladder tot funded: {ladder}. Slagingspercentage {passRate}, {days} dagen tot funded, kosten per funded {cost}.',
        fastestFromState:
            'Snelste ladder tot funded: {ladder}. Slagingspercentage {passRate}, {days} dagen tot funded, resterende kosten tot funded (zonder al betaalde kosten) {cost}.',
        freshAttempt:
            'Een verse poging vanaf nul: slagingspercentage {passRate}, {passDays} dagen als hij slaagt, {failDays} dagen als hij mislukt.',
        noneScored: 'Binnen het raster is geen ladder beoordeeld.',
        recorded:
            'Ladder uit het logboek {ladder}. Slagingspercentage {passRate}, {days} dagen tot funded, kosten per funded {cost}. Uit {file}, sectie {section}, rij {row}.',
        recordedStale: 'Deze run uit het logboek is verouderd.',
    },
    limiter: {
        balanceShare: 'de limiet op het saldoaandeel van {share}, {amount}',
        none: 'de ondergrens na de payout en je behouden cushion',
        request: 'de limiet per aanvraag van {amount}',
    },
    limits: {
        both: 'Gesimuleerd met je daily loss limit van {loss} en je daily profit cap van {profit}: een dag eindigt zodra een van beide is bereikt, de laatste trade krijgt een grootte waarmee hij geen van beide kan overschrijden, winst geeft geen verliesruimte terug, commissie telt niet mee voor de loss limit, en de eigen daily loss limit en cushion van het plan worden door de simulator verwerkt.',
        ladder: 'De ladder is passend gemaakt: elk pad van winst en verlies van de dag blijft binnen de limieten, en rungs zijn niet afgerond op de rasterstap.',
        loss: 'Gesimuleerd met je daily loss limit van {loss}: een dag eindigt zodra die is bereikt, de laatste trade krijgt een grootte waarmee hij die niet kan overschrijden, winst geeft geen verliesruimte terug, commissie telt niet mee voor de loss limit, en de eigen daily loss limit en cushion van het plan worden door de simulator verwerkt.',
        profit: 'Gesimuleerd met je daily profit cap van {profit}: een dag eindigt zodra die is bereikt en de laatste trade krijgt een grootte waarmee hij die niet kan overschrijden.',
    },
    nextPayout: {
        expected:
            'Naar verwachting {sessions} sessies tot de eerste payout {among} ({evidence}).',
        statement: '{statement} ({evidence}).',
    },
    optimumLabel: {
        candidate: '{source}: {candidate}',
        ownRequest: '{source}: jouw payout-aanvraag {amount}',
        request: '{source}: aanvraag {amount}',
    },
    ownPayoutRequest: 'Jouw payout-aanvraag {amount}. {figures}',
    payout: {
        notEligible: 'Niet toegestaan: {reason}',
        request: 'Vraag {amount} aan, behouden cushion {cushion} ({basis}).',
        unreachable:
            'Deze payout is met het gedocumenteerde beleid niet haalbaar.',
        waitCalendarDays:
            'Wacht: nog {count, plural, one {{count, number} kalenderdag} other {{count, number} kalenderdagen}} nodig.',
        waitNoEstimate:
            'Wacht: er is geen exacte schatting van de wachttijd beschikbaar.',
        waitProfit: 'Wacht: nog {amount} winst nodig.',
        waitQualifyingDays:
            'Wacht: nog {count, plural, one {{count, number} kwalificerende dag} other {{count, number} kwalificerende dagen}} nodig.',
    },
    provenance: {
        computed: 'berekend op {date}',
        fingerprint: 'vingerafdruk van de planregels {fingerprint}',
        firmData: 'gegevens van de firm geverifieerd op {date}',
        firmDataUnverified: 'gegevens van de firm niet geverifieerd',
        noOpenItems: 'geen open punten',
        noSimulation: 'geen simulatie uitgevoerd',
        openItems:
            '{count, plural, one {{count, number} open punt} other {{count, number} open punten}}',
        simulated: 'gesimuleerd, {trials} simulaties',
        simulatedWithSeed: 'gesimuleerd, {trials} simulaties, seed {seed}',
        snapshot: 'snapshot van {date}',
        solver: 'solver {version}',
    },
    source: {
        documented: 'Gedocumenteerde regel',
        'dp-at-state': 'DP-oplossing op jouw stand',
        'funded-sweep-fresh': 'Funded sweep vanaf een verse start',
        'funded-sweep-from-state': 'Funded sweep vanaf jouw stand',
        'ladder-search-fresh': 'Ladderzoekopdracht (verse start)',
        'ladder-search-from-state': 'Ladderzoekopdracht (vanaf jouw stand)',
        'ledger-recorded-ladder': 'Ladder uit het logboek',
        'next-payout-projection': 'Projectie van de volgende payout',
        'payout-size-sweep': 'Sweep van payoutgroottes',
    },
    stale: {
        'funded-snapshot-stale':
            'De snapshot van het funded saldo is ouder dan je ritme van herbeoordelen toestaat.',
        message:
            'Voer het saldo van vandaag in om de berekende bedragen weer te zien.',
        'plan-rules-changed':
            'Planregels gewijzigd sinds de aankoop: de regels van dit plan zijn niet de regels waaronder het account is gekocht.',
        'session-snapshot-stale':
            'Er is meer dan één handelssessie voorbij sinds het saldo voor het laatst is ingevoerd.',
    },
    startBasis: {
        fresh: 'verse start',
        'from-state': 'vanaf je huidige stand',
    },
    sweepFresh:
        'Netto per maand {expected}, netto per maand zonder credit {creditFree}, kans op verlies van het account {bust}.',
    sweepFromState:
        'Verwachte cash vanaf hier {expected}, cash vanaf hier zonder credit {creditFree}, kans op verlies van het account {bust}.',
    uncertain: '{value} (SE {standardError})',
    windowRule:
        'Handelsvenster: hoogstens {count, plural, one {één trade} other {{count, number} trades}} per handelsvenster',
    winner: {
        belowOneContract:
            'Winnaar {candidate} = {risk} bij je cushion van {cushion}, wat onder één {symbol}-contract ligt bij je stop van {stop} punten.',
        contracts:
            'Winnaar {candidate} = {risk} bij je cushion van {cushion}, wat neerkomt op {count, plural, one {{count, number} {symbol}-contract} other {{count, number} {symbol}-contracten}} ({contractRisk}) bij je stop van {stop} punten.',
        plain: 'Winnaar {candidate} = {risk} bij je cushion van {cushion}.',
    },
    withdrawable:
        'Opneembaar volgens de regels {amount}, beperkt door {limiters}',
};
