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
    eval: 'Eval',
    funded: 'Funded',
    live: 'Live',
};

export const dutchLedgerOnlyFieldMessages: Translated<
    typeof ledgerOnlyFieldMessages
> = {
    asOf: 'de datum van het saldo',
    balanceCents: 'het saldo',
    cumulativePayoutCents: 'het totaal aan payouts',
    dashboardFloorCents: 'de drawdownlimiet',
    payoutsTaken: 'het aantal payouts',
};

export const dutchLifecycleRejectionMessages: Translated<
    typeof lifecycleRejectionMessages
> = {
    'account-already-open':
        'Dit account is al open. Voeg een nieuw account toe als je er nog een hebt gekocht',
    'account-not-open': 'Dit account is nog niet gekocht',
    'already-ended': 'Dit account is al afgelopen',
    'eval-cannot-conclude':
        'Alleen funded en live accounts kunnen worden afgerond',
    'eval-on-instant-funded-plan': 'Dit plan heeft geen eval',
    'funded-reset-not-offered': 'Dit plan heeft geen funded reset',
    ledgerOnlyFundedReset:
        'Dit account heeft geen plan met een funded reset. Leg vast dat de firm het heeft hersteld, of kies eerst een plan',
    'live-bust-is-final':
        'Een verloren live account kan niet worden gereset. Alleen de firm kan het herstellen',
    'not-active': 'Dit account is niet actief',
    'not-busted': 'Alleen een verloren account kan worden gereset of hersteld',
    'not-eval': 'Dit account is geen eval',
    'not-funded': 'Dit account is niet funded',
    'not-reopenable':
        'Alleen een gesloten of verloren account kan opnieuw worden geopend',
    'not-suspended': 'Dit account is niet opgeschort',
    staysBusted:
        'Een verloren account blijft verloren. Leg in plaats daarvan vast dat de firm het heeft hersteld',
    staysBustedFunded:
        'Een verloren funded account komt alleen terug als de firm het herstelt',
    staysBustedFundedWithReset:
        'Een verloren funded account blijft verloren. Leg een funded reset vast, of dat de firm het heeft hersteld',
    staysBustedLive:
        'Een verloren live account komt alleen terug als de firm het herstelt',
    'use-funded-reset':
        'Een verloren funded account komt alleen terug met een funded reset of als de firm het herstelt',
};

export const dutchPlanOptInMessages: Translated<typeof planOptInMessages> = {
    'funded-reset': 'funded reset',
    'one-time-early-withdrawal': 'één vroege opname',
};

export const dutchRuleViolationKindMessages: Translated<
    typeof ruleViolationKindMessages
> = {
    'broke-daily-stop': 'Doorgehandeld na de stop voor de dag',
    'chased-loss': 'Extra trade genomen om een verlies terug te winnen',
    'forced-recovery': 'Meer risico genomen om een verlies terug te winnen',
    'ignored-stop': 'Stop verplaatst of genegeerd',
    other: 'Andere regel',
    oversize: 'Positie te groot',
    'tilt-after-mis-size':
        'Controle verloren na een trade met de verkeerde grootte',
    'traded-when-payout-ready': 'Te veel risico terwijl een payout klaarstond',
    'wrong-instrument': 'Een ander instrument gehandeld dan gepland',
};

export const dutchSnapshotFieldMessages: Translated<
    typeof snapshotFieldMessages
> = {
    asOf: 'Datum',
    balanceAtLastPayoutCents: 'Saldo na de laatste payout',
    balanceCents: 'Saldo',
    cumulativePayoutCents: 'Ontvangen payouts in totaal',
    cycleBestDayProfitCents: 'Beste dag sinds de laatste payout',
    dashboardFloorCents: 'Drawdownlimiet die de firm toont',
    evalBestDayProfitCents: 'Beste dag in de eval',
    floorAtLastPayoutCents: 'Drawdownlimiet na de laatste payout',
    highestEodBalanceCents: 'Hoogste saldo aan het einde van een dag',
    highestIntradayBalanceCents: 'Hoogste saldo tijdens een dag',
    lastPayoutOn: 'Datum van de laatste payout',
    lastTradedOn: 'Datum van de laatste trade',
    payoutsTaken: 'Aantal payouts',
    qualifyingDaysSinceLastPayout: 'Payoutdagen sinds de laatste payout',
    tradingDays: 'Handelsdagen',
};

export const dutchUnresolvedPlanMessages: Translated<
    typeof unresolvedPlanMessages
> = {
    'account-size-mismatch':
        'De grootte {accountSize} past niet bij het plan “{plan}”',
    'corrupt-opt-ins': 'De extra opties van het plan “{plan}” zijn niet geldig',
    'opt-in-not-offered':
        'Het plan “{plan}” heeft niet alle opties die je koos',
    'unknown-firm': 'De firm “{firm}” is niet bekend',
    'unknown-plan-serial': '“{plan}” is geen plan van “{firm}”',
};

export const dutchUpgradeChangeMessages: Translated<
    typeof upgradeChangeMessages
> = {
    firm: 'de firm van {from} naar {to}',
    size: 'de accountgrootte van {from, number, ::currency/USD precision-integer unit-width-narrow} naar {to, number, ::currency/USD precision-integer unit-width-narrow}',
};
