import type {
    alertKindMessages,
    alertMessages,
} from '~/lib/i18n/messages/en/propAccounts/alerts';

import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAlertKindMessages: Translated<typeof alertKindMessages> = {
    'bankroll-loss-risk-above-threshold':
        'Verliesrisico van je bankroll boven de drempel',
    'bankroll-loss-risk-not-checked':
        'Verliesrisico van je bankroll nog niet te controleren',
    'calendar-inactivity': 'Inactiviteit in kalenderdagen',
    'capacity-exceeded': 'Dagelijkse accountcapaciteit overschreden',
    'concentrated-firm-profit': 'Winst geconcentreerd bij één firm',
    'conduct-pattern': 'Gedragspatroon',
    'consistency-near-breach': 'Consistency-regel bijna overtreden',
    'cooldown-active': 'Cooldown actief',
    'dashboard-floor-mismatch': 'Ondergrens op het dashboard wijkt af',
    'eval-day-cap-near': 'Limiet op evaldagen',
    'firm-payout-total-mismatch': 'Payouttotaal van de firm wijkt af',
    'idle-session-limit': 'Limiet voor inactieve sessies',
    'invalid-stored-date': 'Ongeldige opgeslagen datum',
    'large-day-loss': 'Groot dagverlies',
    'lifetime-dollar-cap-near': 'Dollarlimiet op payouts in totaal',
    'lifetime-payout-count-near': 'Totaal aantal payouts',
    'live-exclusivity': 'Exclusiviteit van live',
    'live-trigger-near': 'Live-trigger dichtbij',
    'mixed-stage-copy-group': 'Copy group met gemengde fases',
    'near-floor': 'Dicht bij de ondergrens',
    'payout-count-mismatch': 'Aantal payouts wijkt af',
    'payout-dollar-mismatch': 'Payoutbedrag wijkt af',
    'payout-eligible': 'Payout beschikbaar',
    'payout-ready-open-risk':
        'Payoutklaar account met risico boven de gedocumenteerde rung',
    'payout-ready-withdrawable-drop':
        'Opneembaar bedrag gedaald bij payoutklaar account',
    'plan-rules-changed': 'Planregels gewijzigd',
    'pooled-cap-reached': 'Gezamenlijke accountlimiet bereikt',
    'round-budget-reached': 'Budget van de ronde bereikt',
    'stale-snapshot': 'Verouderde snapshot',
    'subscription-renewal-due': 'Abonnement wordt verlengd',
    'tier-change': 'DLL of contractniveau gewijzigd',
    'unresolvable-plan': 'Plan niet te herleiden',
    'weekly-review-due': 'Weekreview nodig',
};

export const dutchAlertMessages: Translated<typeof alertMessages> = {
    bankrollLossRisk: {
        aboveThreshold:
            'Je gerealiseerde P(netto batch < 0) is {risk} bij de {attempts} pogingen die je beschikbare bankroll koopt (n={sample}, gekopieerde accounts tellen één keer), boven je drempel van {threshold}',
        allLost:
            '{note}, dus van geen enkele bankroll is aan te tonen dat die binnen je drempel van {threshold} voor het verliesrisico blijft',
        noPositiveEdge:
            'Je gerealiseerde nettoresultaat is {net} per poging (n={sample}, gekopieerde accounts tellen één keer), dus er is geen positieve edge: van meer pogingen wordt geen winst verwacht en er is geen minimale bankroll te geven voor je drempel van {threshold} voor het verliesrisico',
        notChecked:
            '{note}; je drempel van {threshold} voor het verliesrisico kan nog niet worden gecontroleerd',
    },
    calendarInactivity: {
        idleDays:
            '{idleDays} inactieve kalenderdagen sinds de laatste trade op {lastTradedOn}, van de geverifieerde inactiviteitslimiet van {limit} dagen (citaat: "{quote}")',
        invalidDate:
            'niet gecontroleerd: de opgeslagen datum van de laatste trade van dit account is ongeldig; herstel de opgeslagen gegevens van het account',
        noDate: 'niet gecontroleerd: er is geen datum van de laatste trade bekend om met het geverifieerde inactiviteitsbeleid te vergelijken',
        weekly: '{idleDays} inactieve kalenderdagen sinds de laatste trade op {lastTradedOn}, minder dan de geverifieerde {sessions, plural, one {# trade} other {# trades}} per kalenderweek; de firm handhaaft dit naar eigen inzicht (citaat: "{quote}")',
    },
    capacityExceeded:
        'Je hebt {units} accounts om per dag te beheren ({active} actieve accounts, elke copy group één keer geteld), boven je dagelijkse capaciteit van {capacity}',
    concentratedFirmProfit: {
        caveat: 'Het opneembare bedrag kan verouderd zijn: {caveats}.',
        firm: '{firm}: {accounts, plural, one {{accounts, number} funded account staat} other {{accounts, number} funded accounts staan}} op winst met {withdrawable} opneembaar{share, select, none {} other { ({share} van alles wat je bij je firms kunt opnemen)}}; {recentCount} uitbetaald in de laatste {recentDays} dagen ({recentAmount}), {sinceCount} uitbetaald {since, select, never {in totaal (er is geen overgang naar live vastgelegd voor deze firm)} other {sinds de laatste overgang naar live op {since}}} ({sinceAmount}).',
        note: 'Let op: {note}.',
        publishesNoThreshold:
            'De firm publiceert geen drempel om accounts live te zetten, dus deze limiet is van jezelf.',
        publishesTrigger:
            'De live-trigger die de firm zelf publiceert wordt door de melding over de live-trigger gevolgd; deze limiet is van jezelf.',
        staleAccounts:
            '{count, plural, one {{count, number} funded account heeft} other {{count, number} funded accounts hebben}} een verouderde snapshot',
        unreadableAccounts:
            '{count, plural, one {{count, number} actief account kon} other {{count, number} actieve accounts konden}} niet uit een snapshot worden gelezen',
        unverifiedThreshold:
            'Voor deze firm is geen geverifieerde drempel bekend, dus deze limiet is van jezelf.',
    },
    conductPattern: {
        rebuy: 'er is binnen {days} dagen na een verloren account een nieuw account gekocht bij deze firm, wat past bij "{consequence}"; de firm publiceert geen getalsmatige drempel voor dit patroon (citaat: "{quote}")',
        sameDayBusts:
            '{count} accounts bij deze firm zijn verloren op {date}, wat past bij "{consequence}"; de firm publiceert geen getalsmatige drempel voor dit patroon (citaat: "{quote}")',
    },
    consistency: {
        evalWarning:
            'Eén gedocumenteerde winstdag van {win} in de eval zou de consistency-regel van {share} breken zodra het account op {profitAtPass} winst staat (het winstdoel of meer), met een beste dag van {bestDay}',
        fundedWarning:
            'Eén gedocumenteerde winstdag van {win} zou de consistency-regel van {share} breken (nog {room} ruimte tot de overtreding)',
        violatedEval:
            'Consistency-regel al overtreden (beste dag maximaal {share}): nog {needed} winst nodig om de beste dag weer binnen de regel te brengen',
        violatedEvalAboveDoubleBestDay:
            'Consistency-regel al overtreden (beste dag maximaal {share}): het doel verdubbelt, dus het account heeft meer dan {required} winst nodig (twee keer de beste dag van {bestDay}), nog {more}, om te slagen',
        violatedEvalAtTarget:
            'Consistency-regel al overtreden (beste dag maximaal {share}): het doel verdubbelt, dus het account heeft {required} winst nodig (het winstdoel), nog {more}, om te slagen',
        violatedFunded:
            'Consistency-regel al overtreden (beste dag maximaal {share}): nog {needed} winst in deze cyclus nodig om de beste dag weer binnen de regel te brengen',
    },
    cooldown: {
        active: 'in de geverifieerde cooldown nadat het live account op {bustedOn} verloren ging ({daysSinceBust} dagen verstreken)',
        over: 'cooldown voorbij: de geverifieerde cooldown nadat het live account op {bustedOn} verloren ging, is afgelopen',
    },
    dashboardFloorMismatch:
        'De ingevoerde ondergrens van {enteredFloor} van het dashboard ligt boven de ondergrens van {engineFloor} die de engine zelf berekent; de ingevoerde ondergrens wordt gebruikt omdat die voorzichtiger is',
    evalDayCap: {
        accessDaysLeft:
            'Nog {remaining} dagen toegang tot de eval van de {windowDays} kalenderdagen sinds de aankoop op {purchasedOn}',
        accessWindowReached:
            'Toegangsperiode van de eval bereikt: {elapsed} van de {windowDays} kalenderdagen gebruikt sinds de aankoop op {purchasedOn}',
        basis: '{sessions} sessies sinds de aankoop op {purchasedOn}, gehandelde dagen: {traded, select, none {geen vastgelegd} other {{traded}}}',
        reached:
            'Limiet op evaldagen bereikt: {used} van de {maxDays} handelsdagen gebruikt ({basis})',
        tradingDaysLeft:
            'Nog {remaining} handelsdagen in de eval van de {maxDays} ({used} gebruikt: {basis})',
    },
    firmPayoutTotal: {
        decreased:
            'het gerapporteerde bedrag is lager dan op het vorige overzicht',
        mismatch:
            'Het overzicht van {asOf} rapporteert {reported}, de uitbetaalde payouts in het kasboek tot en met die datum zijn samen {ledger}{grossOnly, select, none {} other { ({grossOnly} bruto geteld)}}',
        reported: 'Het overzicht van {asOf} rapporteert {reported}',
    },
    idleSessionLimit:
        '{idleDays} inactieve kalenderdagen sinds de laatste trade op {lastTradedOn}, van een inactiviteitslimiet van {limit} dagen',
    invalidStoredDate: {
        field: {
            'moved-live-on': 'datum van de overgang naar live "{value}"',
            'payout-paid-on': 'betaaldatum van de payout "{value}"',
            'payout-requested-on': 'aanvraagdatum van de payout "{value}"',
            'purchased-on': 'aankoopdatum "{value}"',
            'snapshot-as-of': 'datum van de snapshot "{value}"',
        },
        message:
            'Opgeslagen datums van dit account zijn geen echte kalenderdatums van {firstYear} tot en met {lastYear}: {dates}; de andere meldingen van dit account worden pas gecontroleerd als de opgeslagen gegevens zijn hersteld',
    },
    largeDayLoss: {
        aboveLimit:
            'Op {date} verloren je accounts {loss}, {breakdown}, {share} van je beschikbare bankroll, boven je limiet van {limit}{repeated, select, none {} other { ({repeated} recente dagen gingen eroverheen; dit is de ergste)}}',
        noBankroll:
            'Op {date} verloren je accounts {loss}, {breakdown}, maar er is geen beschikbare bankroll om dit met je limiet van {limit} te vergelijken; leg een storting vast zodat de limiet kan worden gecontroleerd',
    },
    lifetimePayoutCount: {
        last: '{taken} van {limit} payouts opgenomen volgens {gate, select, ladder {de payoutladder van het plan, die bij de laatste stap eindigt} other {de limiet van het plan op het totale aantal payouts}}; de volgende payout is de laatste die deze limiet toestaat',
        reached:
            '{taken} van {limit} payouts opgenomen volgens {gate, select, ladder {de payoutladder van het plan, die bij de laatste stap eindigt} other {de limiet van het plan op het totale aantal payouts}}; het plan staat geen payout meer toe',
    },
    liveExclusivity: {
        closed: '{account} is live; volgens het geverifieerde beleid van de firm zijn de andere accounts gesloten zolang het live is',
        dormant:
            '{account} is live; volgens het geverifieerde beleid van de firm zijn de andere accounts slapend zolang het live is',
        onHold: '{account} is live; volgens het geverifieerde beleid van de firm worden de andere accounts gemarkeerd en in de wacht gezet zolang het live is',
    },
    liveTrigger: {
        progress:
            '{taken} van {cap} payouts opgenomen{requested, select, none {} other { ({paid} uitbetaald, {requested} aangevraagd)}} richting de geverifieerde trigger voor de overgang naar live voor {scope, select, account {dit account} other {de accounts van deze firm}}; {outcome, select, next {de volgende payout zou de overgang naar live activeren} other {een verdere payout heeft de overgang naar live al geactiveerd}} (citaat: "{quote}")',
        uncheckedAccount:
            'De geverifieerde trigger voor de overgang naar live voor dit account (limiet {cap}) is niet gecontroleerd: een payout of account bij deze firm kan niet worden gelezen, dus het aantal aangevraagde payouts dat meetelt is onbekend (citaat: "{quote}")',
        uncheckedFirm:
            'De geverifieerde trigger voor de overgang naar live voor de accounts van deze firm (limiet {cap}) is niet gecontroleerd: een payout of account bij deze firm kan niet worden gelezen, dus het aantal payouts is onbekend (citaat: "{quote}")',
    },
    mixedStages:
        'Copy group "{group}" mengt fases ({stages}); voor de sizing van de groep moet elk lid in dezelfde fase zitten',
    nearFloor:
        'Cushion van {cushion} ligt dicht bij de ondergrens: onder {basis, select, eval {de drawdown van de eval} funded {het gedocumenteerde funded risico} live {de behouden cushion voor live} other {je persoonlijke maximale risico per trade}} van {amount}',
    payoutCountMismatch:
        'De snapshot van {asOf} vermeldt {taken} opgenomen payouts, het kasboek heeft {paid} uitbetaalde payouts op of voor die datum',
    payoutDollarMismatch:
        'De snapshot van {asOf} vermeldt {received} aan ontvangen payouts, de uitbetaalde payouts in het kasboek op of voor die datum zijn samen {ledger} ({grossCounted} bruto geteld)',
    payoutEligible: {
        firmMinimum:
            'de minimale payout-aanvraag van de firm; je doel van {target} ligt daaronder',
        personalRequest: 'je persoonlijke payout-aanvraag',
        plain: 'Je kunt {amount} aanvragen',
        qualified: 'Je kunt {amount} aanvragen ({qualifiers})',
    },
    payoutReadyOpenRisk: {
        documentedPlanStopped:
            'het gedocumenteerde plan is voor vandaag gestopt',
        documentedRung: 'gedocumenteerde rung {rung}',
        message:
            'Er is een payout beschikbaar op dit account en het {basis, select, accepted {geaccepteerde} other {vastgelegde}} risico van {risk} ligt {excess} boven {rung}; een payout aanvragen verandert de gedocumenteerde rung niet (berekend als de eerste trade van de dag, omdat een beslissing geen eerdere winsten of verliezen vastlegt)',
        overDocumented: 'de gedocumenteerde rung van {rung}',
        overDocumentedStopped:
            'de gedocumenteerde rung (het gedocumenteerde plan is voor vandaag gestopt)',
        overPersonal: 'je persoonlijke rung van {rung} ({documented})',
        overPersonalStopped:
            'je persoonlijke limieten (die hebben het plan voor vandaag gestopt; {documented})',
    },
    payoutReadyWithdrawableDrop: {
        fell: 'Het opneembare bedrag is gedaald van {previous} naar {latest} sinds het account voor het laatst payoutklaar was{paid, select, none {} other {, waarvan {lost} verloren met traden na de {paid} die tussendoor is opgenomen}}{cushion, select, none {} other { ({cushion})}}',
        reset: 'Het account is gereset nadat het payoutklaar was, waardoor {lost} van de {previous} die opneembaar was verloren ging{paid, select, none {} other { na de {paid} die tussendoor is opgenomen}}{cushion, select, none {} other { ({cushion})}}',
    },
    planRulesChanged:
        'De planregels van "{account}" zijn gewijzigd sinds dit account is gekocht; bekijk de planpagina en controleer het sizingadvies opnieuw',
    pooledCapReached:
        '{count, plural, one {{count, number} funded plek voor {plan}} other {{count, number} funded plekken voor {plan}}} gebruikt; er zijn geen vrije plekken meer',
    roundBudgetReached:
        'Ronde "{round}" heeft {spent} van het budget van {budget} uitgegeven',
    staleSnapshot: {
        beforeSession:
            'De snapshot van {asOf} is van voor de laatste handelssessie op {session}; voer het saldo van vandaag in voordat je de sizing voor dit {stage, select, eval {evaluatieaccount} funded {funded account} other {live account}} bepaalt',
        funded: 'De funded snapshot van {asOf} is {age} dagen oud (verouderd na {staleDays} dagen); voer het saldo van deze week in',
        missing:
            'Er is nog geen snapshot van het saldo vastgelegd voor dit {stage, select, eval {evaluatieaccount} funded {funded account} other {live account}}; voer het huidige saldo in',
    },
    subscriptionRenewal:
        'Het maandabonnement van {fee} (lijstprijs van het plan) wordt {daysUntil, plural, =0 {vandaag} one {over {daysUntil, number} dag} other {over {daysUntil, number} dagen}} verlengd ({renewsOn}), uitgaande van een cyclus van {cycleDays} dagen vanaf de aankoop op {purchasedOn}',
    tierChange: {
        dailyLossLimit: 'de daily loss limit ({from} naar {to})',
        message: 'Gewijzigd sinds de vorige snapshot: {changes}',
        microContracts: 'de limiet voor micro contracten ({from} naar {to})',
        miniContracts: 'de limiet voor mini contracten ({from} naar {to})',
        noLimit: 'geen',
    },
    uncheckedBug:
        'De melding "{alert}" is voor dit account mislukt door een fout in de code ({error}); dit is een bug om te melden, geen probleem met de gegevens van het account',
    uncheckedData:
        'De melding "{alert}" kon niet worden gecontroleerd omdat de opgeslagen gegevens van dit account ongeldig zijn ({error}); herstel de opgeslagen gegevens van het account',
    unresolvablePlan:
        '{problem}; het account is alleen-lezen en krijgt geen sizingadvies tot het plan is hersteld',
    weeklyReviewDue:
        'Weekreview nodig sinds {since}: {pending} van de {active} actieve accounts hebben sindsdien geen snapshot',
};
