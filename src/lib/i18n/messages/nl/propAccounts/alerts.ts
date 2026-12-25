import type {
    alertKindMessages,
    alertMessages,
} from '~/lib/i18n/messages/en/propAccounts/alerts';

import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAlertKindMessages: Translated<typeof alertKindMessages> = {
    'bankroll-loss-risk-above-threshold':
        'Grote kans om je bankroll te verliezen',
    'bankroll-loss-risk-not-checked':
        'Kans om je bankroll te verliezen nog niet bekend',
    'calendar-inactivity': 'Te lang zonder trade',
    'capacity-exceeded': 'Meer accounts dan je kunt handelen',
    'concentrated-firm-profit': 'Veel winst bij één firm',
    'conduct-pattern': 'Gedrag dat een firm kan bestraffen',
    'consistency-broken': 'Consistentieregel overtreden',
    'consistency-near-breach': 'Consistentieregel bijna overtreden',
    'cooldown-active': 'Wachttijd bij de firm',
    'dashboard-floor-mismatch': 'Drawdownlimiet wijkt af van de firm',
    'eval-day-cap-near': 'Weinig evaldagen over',
    'firm-payout-total-mismatch': 'Payouttotaal wijkt af van de firm',
    'idle-session-limit': 'Te veel handelsdagen zonder trade',
    'invalid-stored-date': 'Een datum klopt niet',
    'large-day-loss': 'Groot verlies op een dag',
    'lifetime-dollar-cap-near': 'Maximale payoutbedrag bijna bereikt',
    'lifetime-payout-count-near': 'Weinig payouts over',
    'live-exclusivity': 'Andere accounts stoppen als je live bent',
    'live-trigger-near': 'Bijna live',
    'mixed-stage-copy-group': 'Copy group met verschillende fases',
    'near-floor': 'Bijna op de drawdownlimiet',
    'payout-count-mismatch': 'Aantal payouts wijkt af',
    'payout-dollar-mismatch': 'Payoutbedrag wijkt af',
    'payout-eligible': 'Payout klaar',
    'payout-ready-open-risk': 'Te veel risico voor een payout',
    'payout-ready-withdrawable-drop': 'Je verliest je payout',
    'plan-rules-changed': 'Regels van het plan gewijzigd',
    'pooled-cap-reached': 'Geen accounts meer toegestaan',
    'round-budget-reached': 'Budget van de ronde op',
    'stale-snapshot': 'Saldo te oud',
    'subscription-renewal-due': 'Maandkosten komen eraan',
    'tier-change': 'Limieten van het account gewijzigd',
    'unresolvable-plan': 'Plan niet gevonden',
    'weekly-review-due': 'Tijd voor de weekreview',
};

export const dutchAlertMessages: Translated<typeof alertMessages> = {
    bankrollLossRisk: {
        aboveThreshold:
            'Met de {attempts, select, 1 {1 poging} other {{attempts} pogingen}} die je kunt kopen is de kans op verlies {risk}, meer dan de {threshold} die je accepteert (uit {sample, select, 1 {1 poging} other {{sample} pogingen}})',
        allLost:
            '{note}, dus geen enkele bankroll houdt je onder de {threshold} die je accepteert',
        noPositiveEdge:
            'Je verdient gemiddeld {net} per poging (uit {sample, select, 1 {1 poging} other {{sample} pogingen}}), dus meer pogingen kosten geld en geen enkele bankroll houdt je onder {threshold}',
        notChecked:
            '{note}, dus het is niet bekend of je onder {threshold} blijft',
    },
    calendarInactivity: {
        idleDays:
            'Al {idleDays} dagen geen trade, sinds {lastTradedOn}. Na {limit} dagen sluit de firm het account (“{quote}”)',
        invalidDate:
            'Niet gecontroleerd, omdat de datum van de laatste trade niet klopt',
        noDate: 'Niet gecontroleerd, omdat de datum van de laatste trade ontbreekt',
        weekly: 'Al {idleDays} dagen geen trade, sinds {lastTradedOn}. De firm vraagt {sessions, plural, one {# trade} other {# trades}} per week (“{quote}”)',
    },
    capacityExceeded:
        'Je hebt {units} accounts om per dag te handelen, meer dan de {capacity} die je aankunt. Dat zijn {active} actieve accounts, waarbij elke copy group één keer telt',
    concentratedFirmProfit: {
        caveat: 'Deze bedragen kunnen verouderd zijn: {caveats}.',
        firm: '{firm}: {accounts, plural, one {{accounts, number} funded account heeft} other {{accounts, number} funded accounts hebben}} winst en je kunt {withdrawable} opnemen{share, select, none {} other { ({share} van het totaal)}}; {recentCount, select, 1 {1 payout} other {{recentCount} payouts}} in {recentDays} dagen ({recentAmount}), {sinceCount} {since, select, never {in totaal} other {sinds je live ging op {since}}} ({sinceAmount}).',
        note: 'Let op: {note}.',
        publishesNoThreshold:
            'De firm zegt niet wanneer ze accounts live zet; deze grens is van jezelf.',
        publishesTrigger:
            'Deze grens is van jezelf. Je krijgt een aparte melding als de firm een account live zet.',
        staleAccounts:
            '{count, plural, one {{count, number} funded account heeft} other {{count, number} funded accounts hebben}} een oud saldo',
        unreadableAccounts:
            '{count, plural, one {{count, number} account kon} other {{count, number} accounts konden}} niet worden gelezen',
        unverifiedThreshold:
            'Het is niet bekend wanneer deze firm accounts live zet; deze grens is van jezelf.',
    },
    conductPattern: {
        rebuy: 'Je kocht binnen {days} dagen na een verloren account een nieuw account. De firm kan dit doen: “{consequence}” (“{quote}”)',
        sameDayBusts:
            'Je verloor {count, select, 1 {1 account} other {{count} accounts}} bij deze firm op {date}. De firm kan dit doen: “{consequence}” (“{quote}”)',
    },
    consistency: {
        evalWarning:
            'Nog één dag met {win} winst breekt de consistentieregel van {share}. Je beste dag is {bestDay} van {profitAtPass}',
        fundedWarning:
            'Eén dag met {win} winst breekt de consistentieregel van {share}; je hebt nog {room}',
        violatedEval:
            'Je beste dag is meer dan {share} van de winst. Je hebt nog {needed} winst nodig om dat te herstellen',
        violatedEvalAboveDoubleBestDay:
            'Je beste dag van {bestDay} is meer dan {share} van de winst. Om te slagen heb je nu meer dan {required} nodig, dat is nog meer dan {more}',
        violatedEvalAtTarget:
            'Je beste dag is meer dan {share} van de winst. Om te slagen heb je {required} nodig, dat is nog {more}',
        violatedFunded:
            'Je beste dag is meer dan {share} van de winst. Je hebt nog {needed} winst nodig voor de volgende payout',
    },
    cooldown: {
        active: 'Je verloor op {bustedOn} een live account, {daysSinceBust} dagen geleden, dus je moet wachten voordat je hier weer kunt kopen',
        over: 'De wachttijd na het live account dat je op {bustedOn} verloor, is voorbij',
    },
    dashboardFloorMismatch:
        'Je hebt een drawdownlimiet van {enteredFloor} ingevuld, hoger dan de {engineFloor} volgens de regels. De hogere wordt gebruikt',
    evalDayCap: {
        accessDaysLeft:
            'Nog {remaining} van de {windowDays} dagen voor deze eval, gekocht op {purchasedOn}',
        accessWindowReached:
            'De tijd voor deze eval is om: {elapsed} van de {windowDays} dagen sinds {purchasedOn}',
        basis: '{sessions} handelsdagen sinds {purchasedOn}, gehandeld op {traded, select, none {geen dag} other {{traded}}}',
        reached: 'Alle evaldagen gebruikt: {used} van {maxDays} ({basis})',
        tradingDaysLeft:
            'Nog {remaining} van de {maxDays} evaldagen ({used} gebruikt: {basis})',
    },
    firmPayoutTotal: {
        decreased: 'Het totaal van de firm is lager dan eerst',
        mismatch:
            'De firm zegt {reported} op {asOf}, je kasboek heeft {ledger}{grossOnly, select, none {} other { ({grossOnly} bruto geteld)}}',
        reported: 'De firm zegt {reported} op {asOf}',
    },
    idleSessionLimit:
        'Al {idleDays} dagen geen trade, sinds {lastTradedOn}. De limiet is {limit} dagen',
    invalidStoredDate: {
        field: {
            'moved-live-on': 'datum van live gaan “{value}”',
            'payout-paid-on': 'betaaldatum van de payout “{value}”',
            'payout-requested-on': 'aanvraagdatum van de payout “{value}”',
            'purchased-on': 'aankoopdatum “{value}”',
            'snapshot-as-of': 'datum van het saldo “{value}”',
        },
        message:
            'Deze datums kloppen niet: {dates}. Ze moeten tussen {firstYear} en {lastYear} liggen. Verbeter ze om de andere meldingen van dit account te zien',
    },
    largeDayLoss: {
        aboveLimit:
            'Op {date} verloor je {loss}, {breakdown}. Dat is {share} van je bankroll, meer dan je grens van {limit}{repeated, select, none {} other { ({repeated} dagen gingen eroverheen; dit was de ergste)}}',
        noBankroll:
            'Op {date} verloor je {loss}, {breakdown}. Voeg een storting toe om dit met je grens van {limit} te vergelijken',
    },
    lifetimePayoutCount: {
        last: '{taken} van {limit} payouts gehad. De volgende is de laatste',
        reached:
            '{taken} van {limit} payouts gehad. Dit plan betaalt niets meer uit',
    },
    liveExclusivity: {
        closed: '{account} is live. Je andere accounts bij deze firm zijn gesloten',
        dormant:
            '{account} is live. Je andere accounts bij deze firm staan stil',
        onHold: '{account} is live. Je andere accounts bij deze firm zijn in de wacht gezet',
    },
    liveTrigger: {
        progress:
            '{taken} van {cap, select, 1 {1 payout} other {{cap} payouts}}{requested, select, none {} other { ({paid} uitbetaald, {requested} aangevraagd)}} voor {scope, select, account {dit account} other {deze firm}}; {outcome, select, next {na de volgende ga je live} other {je hoort al live te gaan}} (“{quote}”)',
        uncheckedAccount:
            'Het is niet bekend hoe dicht dit account bij live is (na {cap, select, 1 {1 payout} other {{cap} payouts}}), omdat sommige payouts niet te lezen zijn (“{quote}”)',
        uncheckedFirm:
            'Het is niet bekend hoe dicht je bij deze firm bij live bent (na {cap, select, 1 {1 payout} other {{cap} payouts}}), omdat sommige payouts niet te lezen zijn (“{quote}”)',
    },
    mixedStages:
        '“{group}” heeft accounts in verschillende fases ({stages}). Houd één fase per groep',
    nearFloor: {
        eval: 'Je hebt nog {cushion} ruimte tot de drawdownlimiet. Dat is minder dan {share} van de drawdown van {amount} in de evaluatie.',
        funded: 'Je hebt nog {cushion} ruimte tot de drawdownlimiet. Dat is minder dan {trades, plural, one {{trades, number} trade} other {{trades, number} trades}} van {amount}, {basis, select, personal {je eigen limiet per trade} other {het risico per trade uit je regelboek}}.',
        live: 'Je hebt nog {cushion} ruimte tot de drawdownlimiet. Dat is minder dan de {amount} die je op een live account wilt houden.',
    },
    payoutCountMismatch:
        'Bij je saldo van {asOf} staan {taken, select, 1 {1 payout} other {{taken} payouts}}, je kasboek heeft er {paid}',
    payoutDollarMismatch:
        'Bij je saldo van {asOf} staat {received} aan payouts, je kasboek heeft {ledger} ({grossCounted} bruto geteld)',
    payoutEligible: {
        firmMinimum: 'het minimum van de firm, meer dan je eigen {target}',
        personalRequest: 'je eigen bedrag',
        plain: 'Je kunt {amount} aanvragen',
        qualified: 'Je kunt {amount} aanvragen ({qualifiers})',
    },
    payoutReadyOpenRisk: {
        documentedPlanStopped: 'je regels zeggen: stop voor vandaag',
        documentedRung: '{rung} volgens je regels',
        message:
            'Er staat een payout klaar, maar je {basis, select, accepted {nam} other {nam}} een risico van {risk}. Dat is {excess} meer dan {rung}',
        overDocumented: 'je regels toestaan ({rung})',
        overDocumentedStopped:
            'je regels toestaan (die zeggen: stop voor vandaag)',
        overPersonal: 'je eigen limiet van {rung} ({documented})',
        overPersonalStopped:
            'je eigen limieten toestaan (die zeggen: stop voor vandaag; {documented})',
    },
    payoutReadyWithdrawableDrop: {
        fell: 'Je kon {previous} opnemen, nu nog maar {latest}{paid, select, none {} other {. Je verloor {lost} met handelen, na een payout van {paid}}}{cushion, select, none {} other { ({cushion})}}',
        reset: 'Het account is gereset, dus je verloor {lost} van de {previous} die je kon opnemen{paid, select, none {} other { na een payout van {paid}}}{cushion, select, none {} other { ({cushion})}}',
    },
    planRulesChanged:
        'De regels van het plan zijn gewijzigd sinds je “{account}” kocht. Bekijk de regels en je advies opnieuw',
    pooledCapReached:
        'Je hebt {count, plural, one {{count, number} funded account} other {{count, number} funded accounts}} van {plan}, het meeste dat deze firm toestaat',
    roundBudgetReached:
        '“{round}” heeft {spent} van het budget van {budget} gebruikt',
    staleSnapshot: {
        beforeSession:
            'Het laatste saldo is van {asOf}, van voor de handelsdag van {session}. Vul het saldo van vandaag in voor advies over dit {stage, select, eval {evalaccount} funded {funded account} other {live account}}',
        funded: 'Het laatste saldo is van {asOf}, {age} dagen geleden (de grens is {staleDays}). Vul het saldo van deze week in',
        missing:
            'Dit {stage, select, eval {evalaccount} funded {funded account} other {live account}} heeft nog geen saldo. Vul het in',
    },
    subscriptionRenewal:
        'De maandkosten van {fee} komen {daysUntil, plural, =0 {vandaag} one {over {daysUntil, number} dag} other {over {daysUntil, number} dagen}} ({renewsOn}), elke {cycleDays} dagen sinds {purchasedOn}',
    tierChange: {
        dailyLossLimit: 'de limiet voor dagverlies ({from} naar {to})',
        message: 'Gewijzigd sinds het laatste saldo: {changes}',
        microContracts: 'de limiet voor microcontracten ({from} naar {to})',
        miniContracts: 'de limiet voor minicontracten ({from} naar {to})',
        noLimit: 'geen',
    },
    uncheckedBug:
        '“{alert}” kon niet worden gecontroleerd door een fout in de site ({error})',
    uncheckedData:
        '“{alert}” kon niet worden gecontroleerd, omdat er iets in dit account niet klopt ({error})',
    unresolvablePlan:
        '{problem}. Kies een ander plan om weer advies te krijgen',
    weeklyReviewDue:
        'Geen nieuw saldo sinds {since}: {pending} van de {active} actieve accounts',
};
