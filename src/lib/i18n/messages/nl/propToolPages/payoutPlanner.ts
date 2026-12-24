import {
    type payoutGateMessages,
    type payoutPlannerMessages,
} from '~/lib/i18n/messages/en/propToolPages/payoutPlanner';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPayoutGateMessages: Translated<typeof payoutGateMessages> = {
    blocked: {
        'account-concluded':
            'het account is al beëindigd (de limiet op payouts in totaal is bereikt)',
        'below-full-request':
            'de ladderstap laat minder toe dan het volledige aangevraagde bedrag',
        'below-min-payout-profit':
            'het account heeft de minimale payoutwinst nog niet bereikt',
        'below-min-request':
            'het opneembare bedrag ligt onder de minimale aanvraag van het plan',
        'day-gate-not-met':
            'aan de dageneis sinds het slagen of de laatste payout is nog niet voldaan',
        'early-withdrawal-below-floor':
            'een eenmalige vroege opname zou het saldo op of onder de ondergrens brengen',
        'early-withdrawal-below-minimum':
            'een eenmalige vroege opname zou onder het eigen minimum liggen',
        'funded-consistency':
            'de funded consistency-regel wordt op dit moment overtreden',
        'ladder-exhausted': 'elke stap van de payoutladder is al gebruikt',
        'ladder-step-unaffordable':
            'de huidige ladderstap laat deze aanvraag niet toe',
        'lifetime-dollar-cap-reached':
            'de dollarlimiet op payouts in totaal is bereikt',
        'nothing-withdrawable':
            'er is niets op te nemen boven de behouden cushion',
    },
    cleared: {
        'account-concluded':
            'het account is nog open (de limiet op payouts in totaal is niet bereikt)',
        'below-full-request':
            'de ladderstap laat het volledige aangevraagde bedrag toe',
        'below-min-payout-profit':
            'het account heeft de minimale payoutwinst bereikt',
        'below-min-request':
            'het opneembare bedrag haalt de minimale aanvraag van het plan',
        'day-gate-not-met':
            'aan de dageneis sinds het slagen of de laatste payout is voldaan',
        'early-withdrawal-below-floor':
            'geen eenmalige vroege opname brengt het saldo op of onder de ondergrens',
        'early-withdrawal-below-minimum':
            'geen eenmalige vroege opname ligt onder het eigen minimum',
        'funded-consistency': 'aan de funded consistency-regel is voldaan',
        'ladder-exhausted':
            'er is nog een stap van de payoutladder beschikbaar',
        'ladder-step-unaffordable':
            'de huidige ladderstap laat deze aanvraag toe',
        'lifetime-dollar-cap-reached':
            'de dollarlimiet op payouts in totaal is niet bereikt',
        'nothing-withdrawable':
            'er is een bedrag op te nemen boven de behouden cushion',
    },
    step: {
        cleared: 'voldaan: {gate}',
        count: '{gate}: nog {countText}{count, plural, one {} other {}}',
        days: '{gate}: nog {countText} {count, plural, one {dag} other {dagen}}',
        dollars: '{gate}: nog {amount}',
    },
    wait: {
        calendarDays:
            'wachten: {countText} {count, plural, one {kalenderdag} other {kalenderdagen}}',
        never: 'wachten: extra winst of tijd maakt deze payout niet meer mogelijk',
        noClosedForm:
            'wachten: meer winst of tijd (geen schatting in gesloten vorm)',
        profit: 'wachten: nog {amount} winst',
        qualifyingDays:
            'wachten: {countText} {count, plural, one {kwalificerende dag} other {kwalificerende dagen}}',
    },
    wouldTriggerLive: 'deze payout zou het account live laten gaan ({trigger})',
};

export const dutchPayoutPlannerMessages: Translated<
    typeof payoutPlannerMessages
> = {
    assumptions: {
        lead: 'Achter de gereedheid, de route en de vergelijking van payoutgroottes: funded risico {risk} en take profit {takeProfit} per trade, winstpercentage {winrate}, reward-to-risk {ratio}, tot {trades} trades per dag, behouden cushion {cushion}, {trials} simulaties, seed {seed}, funded horizon van {horizon} dagen.',
        title: 'Aannames',
    },
    fixField: 'Verbeter het gemarkeerde veld om de gereedheid te zien.',
    input: {
        balance: 'Saldo ($)',
        balanceAtLastPayout: 'Saldo bij de laatste payout ($)',
        balanceAtLastPayoutInfo:
            'Het saldo direct nadat de laatste payout van het account af was. Dit plan telt de winst vanaf dat moment.',
        balanceInvalid: 'Vul een positief saldo in dollars in.',
        cycleBestDay: 'Beste dag in deze payoutcyclus ($)',
        cycleBestDayInfo:
            'De winst van je beste dag sinds de laatste payout, of sinds het account funded werd. Dit plan begrenst welk deel van de winst uit één dag mag komen.',
        cycleBestDayInvalid:
            'Vul de winst van de beste dag in dollars in, 0 of meer.',
        firstFundedTradeOn: 'Datum van de eerste funded trade',
        floor: 'Ondergrens bij de laatste payout ($, optioneel)',
        floorInvalid:
            'Vul een positieve ondergrens in dollars in, of laat het leeg.',
        lastPayoutOn: 'Datum van de laatste payout (optioneel)',
        lastPayoutOnNeeded: 'Datum van de laatste payout',
        payoutsTaken: 'Payouts genomen',
        payoutsTakenInvalid: 'Vul een heel aantal genomen payouts in.',
        peak: 'Pieksaldo ($, optioneel)',
        peakInvalid:
            'Vul een positief pieksaldo in dollars in, of laat het leeg.',
        qualifyingDays: 'Kwalificerende dagen',
        qualifyingDaysInfo:
            'Kwalificerende dagen sinds je laatste payout, die meetellen voor de dageneis van het plan voor de payout.',
        qualifyingDaysInvalid: 'Vul een heel aantal kwalificerende dagen in.',
        requestSize: 'Aangevraagde payout ($)',
        requestSizeInvalid:
            'Vul een positief bedrag in dollars in voor de payout-aanvraag.',
        title: 'Account',
    },
    missingInput: {
        'balance-at-last-payout':
            'Vul het saldo bij de laatste payout in. Dit plan telt de winst sinds die payout, dus zonder dat saldo is er geen oordeel en geen bedrag.',
        'cycle-best-day-profit':
            'Vul de beste dag van deze payoutcyclus in. Dit plan begrenst welk deel van de winst uit één dag mag komen, dus zonder die dag is er geen oordeel en geen bedrag.',
        'first-funded-trade-on':
            'Vul de datum van de eerste funded trade in. Dit plan telt de dagen tot een payout vanaf die datum, dus zonder die datum is er geen oordeel en geen bedrag.',
        'last-payout-on':
            'Vul de datum van de laatste payout in. Dit plan telt de dagen tot de volgende payout vanaf die datum, dus zonder die datum is er geen oordeel en geen bedrag.',
    },
    outlook: {
        daysToPayout: 'Verwachte dagen tot de volgende payout',
        daysToPayoutAmongPaying:
            'Verwachte dagen tot de volgende payout {amongPaying}',
        inDays: '{days} dagen',
        inputFirst:
            'Vul het veld in dat onder Gereedheid staat om de route naar de payout te zien.',
        lostBeforePayout: 'P(account verloren vóór de volgende payout)',
        notApplicable: 'niet van toepassing',
        pastPayoutsNotCounted:
            'Payouts die je al hebt genomen, tellen niet mee: de simulaties voor de vooruitblik beginnen met $\u{A0}0 aan uitbetaalde payouts voor deze trigger, dus een account dat eerder heeft uitbetaald, bereikt hem eerder dan hier staat. Vergelijk de trigger met je eigen payoutgeschiedenis.',
        snapshotFirst:
            'Verbeter de snapshot hierboven om de route naar de payout te zien.',
        title: 'Route naar de payout',
    },
    peakAssumed:
        'Er is geen pieksaldo ingevuld, dus het huidige saldo geldt als piek: de gunstigste stand voor een trailing drawdown.',
    readiness: {
        belowCushionRule:
            'Dit ligt onder {minimum}: je regelboek staat dat toe.',
        cushionKept: 'Minimale cushion die blijft staan: {amount} ({basis})',
        firmMinimum:
            'het minimum van de firm, {minimum}, ligt boven je aanvraag van {requested}',
        liveTriggersNotChecked:
            'Live-triggers worden hier niet gecontroleerd: deze planner weet niet hoeveel payouts je accounts bij de firm al hebben gekregen, dus een payout die een account live laat gaan, wordt niet gemeld. Vergelijk de regel van de firm voor de overgang naar live met je eigen payoutgeschiedenis voordat je aanvraagt.',
        maximum: 'Maximaal op te nemen boven de cushion: {amount}',
        maximumInfo:
            'Een plafond, geen aanbeveling: het helemaal leeghalen is de gevarenzone van middelgrote aanvragen.',
        maximumTitle: 'Maximaal op te nemen',
        netAfterSplit: 'Netto na de winstverdeling over {amount}',
        payoutRequest: 'Payout-aanvraag',
        simStayCeiling:
            'De simulaties van deze planner laten een account live gaan zodra de ontvangen payouts, geteld na de winstverdeling, {limit} bereiken ({source}, opgehaald op {date}), en de payout die daar aankomt wordt nog uitbetaald, dus een opnamegrootte waar de planner de voorkeur aan geeft, kan erboven uitkomen. Het bedrag dat je hier invult, wordt niet tegen deze trigger gecontroleerd. Houd je totaal aan payouts eronder om gesimuleerd te blijven. De firm kan brutopayouts tellen in plaats van wat je na de verdeling en kosten ontvangt, waardoor het plafond lager ligt in wat je ontvangt. Deze tool kan je eerdere payouts niet aftrekken, dus vergelijk de trigger met je eigen payoutgeschiedenis.',
        title: 'Gereedheid',
        unreadable: 'De snapshot kon niet worden opgebouwd: {reason}',
    },
    rulebookFailed:
        'Je regelboek kon niet worden geladen, dus er worden geen payoutcijfers getoond.',
    stake: {
        continueNow: 'Doorhandelen: {amount}',
        difference:
            'Verschil (nu aanvragen min doorhandelen): {amount}, {verdict}',
        noise: {
            'beyond-noise': 'groter dan de simulatieruis',
            unknown: 'ruisniveau onbekend',
            'within-noise':
                'binnen de simulatieruis: geen oordeel over nu aanvragen of niet',
        },
        notModeled: {
            'live-not-modeled':
                'Nu aanvragen tegenover doorhandelen is niet gemodelleerd voor een live account.',
        },
        requestedNow:
            'Nu aangevraagd: {requested} (je ontvangt {received} na de winstverdeling)',
        requestNow: 'Nu aanvragen: {amount}',
        title: 'Nu aanvragen of doorhandelen',
        titleWithCredit: 'Nu aanvragen of doorhandelen (inclusief credit)',
    },
    stored: {
        cumulativePayout: 'Ontvangen payouts',
        cushion: 'Jouw behouden cushion',
        dailyLoss: 'Jouw daily loss limit',
        dailyProfit: 'Jouw maximale dagwinst',
        floor: 'Drawdown-ondergrens',
        highestEod: 'Hoogste saldo aan het einde van de dag',
        highestIntraday: 'Hoogste saldo binnen de dag',
        info: 'De planner gebruikt deze cijfers van je opgeslagen account naast de velden hierboven.',
        maxRisk: 'Jouw maximale risico per trade',
        maxTrades: 'Jouw maximale aantal trades per dag',
        remove: 'Alleen de velden gebruiken',
        snapshot: 'Snapshot',
        title: 'Uit je account',
    },
    sweep: {
        basis: 'Gesimuleerd vanaf een vers account met de strategie uit je regelboek; het saldo, de piek en de genomen payouts die je hierboven hebt ingevuld, worden niet gebruikt.',
        bustProbability: 'Kans op verlies van het account (± SE)',
        caption:
            'Vergelijking van payoutgroottes: gesimuleerde aanvragen met hun netto per maand en de kans dat het account verloren gaat',
        covers: 'dekt {sizes}',
        creditFree: 'Netto/mnd zonder credit (± SE)',
        creditInclusive: 'Netto/mnd inclusief credit (± SE)',
        creditSensitive:
            'De rangschikking zonder credit kiest een andere grootte, dus dit optimum hangt af van het credit aan het eind van de horizon.',
        firmMinimum:
            'het minimum van de firm, {minimum}, ligt boven de grootte van {requested}',
        firmMinimumEntry:
            'het minimum van de firm, {minimum}, ligt boven je invoer van {requested}',
        hazardRanking:
            'De rij met het optimum van de engine is gekozen bij deze kans op live-overgang: een kleinere aanvraag betekent meer betaalde payouts en dus meer kansen op een overgang. Het aandeel runs dat live gaat hierboven is dat van de rij met het optimum van de engine.',
        higherBust:
            'Het optimum van de engine geeft een hogere kans dat het account verloren gaat dan de gedocumenteerde regel: een hoger maandgemiddelde is geen aanbeveling.',
        midSize:
            'Middelgrote aanvragen ({from} tot {to}) houden het saldo dicht bij de behouden cushion en gaven in de historische vergelijking zeer hoge percentages verloren accounts.',
        offGrid:
            'De gedocumenteerde aanvraaggrootte van {size} staat niet op het raster van de vergelijking.',
        optimum:
            'Optimum van de engine: {size} met {net} per maand inclusief credit en een kans van {bust} dat het account verloren gaat, tegenover {documentedSize} met {documentedNet} per maand inclusief credit en een kans van {documentedBust} bij de gedocumenteerde grootte.',
        optimumIsDocumented:
            'Het optimum van de engine is de gedocumenteerde aanvraaggrootte.',
        outsideSafeBand: 'Buiten de veilige band',
        ranking:
            'Optimum van de engine, geen advies: gerangschikt op verwacht netto per maand inclusief credit (het horizoncredit is één begrensde payout aan het eind van de horizon, T32); het gerealiseerde netto per maand zonder credit staat ernaast.',
        requestSize: 'Aanvraaggrootte',
        sentLive: 'Live gegaan',
        tag: {
            documented: 'Gedocumenteerde regel',
            optimum: 'Optimum van de engine',
        },
        title: 'Vergelijking van payoutgroottes',
        triggerRanking:
            'De rij met het optimum van de engine is gekozen met deze trigger actief: de aanvraaggrootte bepaalt hoe snel payouts optellen tot het cumulatieve bedrag, dus bij elke grootte gaat een ander aandeel van de runs live. De kolom Live gegaan toont het aandeel per grootte.',
        withinNoise:
            'Het optimum van de engine ligt binnen de simulatieruis van de gedocumenteerde grootte: beschouw de twee als dezelfde grootte.',
        yourSize: 'Jouw ingevulde grootte: {size}',
        yourSizeEffective:
            'Jouw ingevulde grootte: {size} (effectief {effective})',
    },
};
