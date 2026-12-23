import type {
    accountStageMessages,
    ledgerOnlyFieldMessages,
    lifecycleRejectionMessages,
    planOptInMessages,
    ruleViolationKindMessages,
    snapshotFieldMessages,
    unresolvedPlanMessages,
    upgradeChangeMessages,
} from '~/lib/i18n/messages/en/propAccounts/shared';

import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountStageMessages: Translated<
    typeof accountStageMessages
> = {
    eval: 'Evaluatie',
    funded: 'Funded',
    live: 'Live',
};

export const dutchLedgerOnlyFieldMessages: Translated<
    typeof ledgerOnlyFieldMessages
> = {
    asOf: 'de datum van de snapshot',
    balanceCents: 'het saldo',
    cumulativePayoutCents: 'de cumulatieve payouts',
    dashboardFloorCents: 'de ondergrens op het dashboard',
    payoutsTaken: 'het aantal opgenomen payouts',
};

export const dutchLifecycleRejectionMessages: Translated<
    typeof lifecycleRejectionMessages
> = {
    'account-already-open':
        'Het account is al open; een nieuwe aankoop is een nieuw account',
    'account-not-open': 'Voor dit account is nog geen aankoop vastgelegd',
    'already-ended': 'Het account is al beëindigd',
    'eval-cannot-conclude':
        'Een evaluatie kan niet worden afgerond; dat kan alleen bij funded of live accounts',
    'eval-on-instant-funded-plan':
        'Dit plan is direct funded en heeft geen evaluatiefase',
    'funded-reset-not-offered': 'Dit plan biedt geen funded reset',
    ledgerOnlyFundedReset:
        'Een kasboekaccount heeft geen planregels die een funded reset bieden; leg met een notitie vast dat de firm het account heeft hersteld, of zet het account eerst om naar een gemodelleerd plan',
    'live-bust-is-final':
        'Een verloren live account komt alleen terug als de firm het herstelt',
    'not-active': 'Het account is niet actief',
    'not-busted':
        'Alleen een verloren account kan een funded reset krijgen of door de firm worden hersteld',
    'not-eval': 'Het account zit niet in de evaluatie',
    'not-funded': 'Het account is niet funded',
    'not-reopenable':
        'Alleen een gesloten of verloren account kan worden heropend',
    'not-suspended': 'Het account is niet opgeschort',
    staysBusted:
        'Een verloren account blijft verloren; leg in plaats daarvan vast dat de firm het account heeft hersteld',
    staysBustedFunded:
        'Een verloren funded account blijft verloren; het komt alleen terug als de firm het herstelt',
    staysBustedFundedWithReset:
        'Een verloren funded account blijft verloren; leg in plaats daarvan een funded reset of een herstel door de firm vast',
    staysBustedLive:
        'Een verloren live account blijft verloren; het komt alleen terug als de firm het herstelt',
    'use-funded-reset':
        'Een verloren funded account komt alleen terug via een funded reset of een herstel door de firm',
};

export const dutchPlanOptInMessages: Translated<typeof planOptInMessages> = {
    'funded-reset': 'funded reset',
    'one-time-early-withdrawal': 'eenmalige vervroegde opname',
};

export const dutchRuleViolationKindMessages: Translated<
    typeof ruleViolationKindMessages
> = {
    'broke-daily-stop':
        'Doorgehandeld nadat de gedocumenteerde dagstop was geraakt',
    'chased-loss': 'Ongeplande trade genomen om een verlies terug te winnen',
    'forced-recovery':
        'Risico boven de gedocumenteerde rung om een verlies goed te maken',
    'ignored-stop': 'Stop loss verplaatst of genegeerd',
    other: 'Andere regelovertreding',
    oversize: 'Positie groter dan de gedocumenteerde omvang',
    'tilt-after-mis-size':
        'Op tilt geraakt na een trade met de verkeerde omvang',
    'traded-when-payout-ready':
        'Risico boven de gedocumenteerde rung terwijl een payout beschikbaar was',
    'wrong-instrument': 'Een instrument buiten het plan getraded',
};

export const dutchSnapshotFieldMessages: Translated<
    typeof snapshotFieldMessages
> = {
    asOf: 'Datum van de snapshot',
    balanceAtLastPayoutCents: 'Saldo bij de laatste payout',
    balanceCents: 'Saldo',
    cumulativePayoutCents: 'Cumulatief ontvangen payouts na winstverdeling',
    cycleBestDayProfitCents: 'Winst op de beste dag van deze payoutcyclus',
    dashboardFloorCents: 'Drawdown-ondergrens op het dashboard',
    evalBestDayProfitCents: 'Winst op de beste dag van de evaluatie',
    floorAtLastPayoutCents: 'Ondergrens bij de laatste payout',
    highestEodBalanceCents: 'Hoogste saldo aan het einde van een dag',
    highestIntradayBalanceCents: 'Hoogste saldo tijdens een dag',
    lastPayoutOn: 'Datum van de laatste payout',
    lastTradedOn: 'Datum van de laatste trade',
    payoutsTaken: 'Opgenomen payouts',
    qualifyingDaysSinceLastPayout:
        'Kwalificerende dagen sinds de laatste payout',
    tradingDays: 'Handelsdagen',
};

export const dutchUnresolvedPlanMessages: Translated<
    typeof unresolvedPlanMessages
> = {
    'account-size-mismatch':
        'Accountgrootte {accountSize} past niet bij plan "{plan}"',
    'corrupt-opt-ins': 'De opgeslagen opties van plan "{plan}" zijn ongeldig',
    'opt-in-not-offered': 'Plan "{plan}" biedt niet elke gekozen optie',
    'unknown-firm': 'Onbekende prop firm "{firm}"',
    'unknown-plan-serial': 'Plan "{plan}" is geen plan van firm "{firm}"',
};

export const dutchUpgradeChangeMessages: Translated<
    typeof upgradeChangeMessages
> = {
    firm: 'de firm van {from} naar {to}',
    size: 'de accountgrootte van {from, number, ::currency/USD precision-integer unit-width-narrow} naar {to, number, ::currency/USD precision-integer unit-width-narrow}',
};
