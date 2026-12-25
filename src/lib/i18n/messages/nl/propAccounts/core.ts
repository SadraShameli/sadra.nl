import type {
    accountEventKindMessages,
    bankrollTransferKindMessages,
    bustCauseMessages,
    feeKindMessages,
    firmEngagementReasonMessages,
    firmEngagementStatusMessages,
    firmMessages,
    listMessages,
    payoutStatusMessages,
    reportedPayoutBasisMessages,
    roundStatusMessages,
    sampleLevelMessages,
    snapshotHintMessages,
    stageCountMessages,
    storedAccountMessages,
    violationSourceMessages,
} from '~/lib/i18n/messages/en/propAccounts/core';

import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchBankrollTransferKindMessages: Translated<
    typeof bankrollTransferKindMessages
> = {
    deposit: 'Storting',
    withdrawal: 'Opname',
};

export const dutchBustCauseMessages: Translated<typeof bustCauseMessages> = {
    'consistency-breach': 'Consistentieregel',
    'daily-loss-limit': 'Limiet voor dagverlies',
    'firm-rule-violation': 'Andere regel van de firm',
    inactivity: 'Niet gehandeld',
    'max-drawdown': 'Drawdown',
    unknown: 'Onbekend',
};

export const dutchFirmEngagementReasonMessages: Translated<
    typeof firmEngagementReasonMessages
> = {
    capacity: 'Ik heb genoeg accounts',
    'live-cooldown': 'Wachten na live gaan',
    'low-expected-value': 'Het levert te weinig op',
    other: 'Anders',
    'payout-issue': 'Probleem met een payout',
    'rules-changed': 'Regels gewijzigd',
    'sent-live': 'Live gegaan',
};

export const dutchFirmEngagementStatusMessages: Translated<
    typeof firmEngagementStatusMessages
> = {
    active: 'Actief',
    paused: 'Gepauzeerd',
    retired: 'Gestopt',
};

export const dutchFirmMessages: Translated<typeof firmMessages> = {
    recordedAtLive:
        '{count, plural, one {{count, number} account} other {{count, number} accounts}} als live toegevoegd',
    unlisted: 'Andere firm',
};

export const dutchListMessages: Translated<typeof listMessages> = {
    both: '{first} en {second}',
};

export const dutchReportedPayoutBasisMessages: Translated<
    typeof reportedPayoutBasisMessages
> = {
    gross: 'Bruto, voor de winstverdeling',
    net: 'Netto, wat je hebt ontvangen',
};

export const dutchRoundStatusMessages: Translated<typeof roundStatusMessages> =
    {
        closed: 'Gesloten',
        open: 'Open',
    };

export const dutchSnapshotHintMessages: Translated<
    typeof snapshotHintMessages
> = {
    balanceCents: 'Zoals je firm het toont.',
    cumulativePayoutCents: 'Wat je hebt ontvangen, na de winstverdeling.',
    cycleBestDayProfitCents: 'Voor de consistentieregel.',
    dashboardFloorCents:
        'Bij dit saldo is het account verloren. Als je het invult, telt het in plaats van het hoogste saldo.',
    evalBestDayProfitCents: 'Voor de consistentieregel.',
    floorAtLastPayoutCents: 'Alleen als de limiet door de payout is veranderd.',
    highestEodBalanceCents: 'Tot nu toe.',
    highestIntradayBalanceCents: 'Inclusief open winst.',
    ledgerOnlyDashboardFloor: 'Bij dit saldo is het account verloren.',
};

export const dutchStageCountMessages: Translated<typeof stageCountMessages> = {
    eval: '{count} eval',
    funded: '{count} funded',
    live: '{count} live',
};

export const dutchStoredAccountMessages: Translated<
    typeof storedAccountMessages
> = {
    corruptPersonalRules: 'Je eigen limieten voor dit account zijn niet geldig',
    noPlanToResolve: 'Dit account heeft geen plan',
    ownerRepair: 'Neem contact op, dan herstel ik het. Er gaat niets verloren',
    unknownPersonalCushion:
        'je eigen limieten van een account zijn niet te lezen, dus het bedrag kan te hoog zijn',
    unreadablePersonalRules:
        'Je eigen limieten zijn niet te lezen, dus er is geen advies.',
};

export const dutchViolationSourceMessages: Translated<
    typeof violationSourceMessages
> = {
    detected: 'Gevonden in je journal',
    manual: 'Door jou toegevoegd',
};

export const dutchAccountEventKindMessages: Translated<
    typeof accountEventKindMessages
> = {
    'bust-reversed': 'Hersteld door de firm',
    busted: 'Verloren',
    closed: 'Gesloten',
    'closed-inactivity': 'Gesloten omdat je niet handelde',
    concluded: 'Afgerond',
    edited: 'Bewerkt',
    'eval-passed': 'Eval geslaagd',
    'funded-reset': 'Funded reset',
    'moved-live': 'Live gegaan',
    purchased: 'Gekocht',
    refunded: 'Terugbetaald',
    reopened: 'Heropend',
    resumed: 'Hervat',
    suspended: 'Opgeschort',
};

export const dutchFeeKindMessages: Translated<typeof feeKindMessages> = {
    activation: 'Activatie',
    'eval-purchase': 'Eval gekocht',
    'funded-reset': 'Funded reset',
    other: 'Overig',
    rebuy: 'Opnieuw gekocht',
    refund: 'Terugbetaling',
    reset: 'Reset',
    subscription: 'Abonnement',
};

export const dutchPayoutStatusMessages: Translated<
    typeof payoutStatusMessages
> = {
    cancelled: 'Payout geannuleerd',
    denied: 'Payout afgewezen',
    paid: 'Payout uitbetaald',
    requested: 'Payout aangevraagd',
};

export const dutchSampleLevelMessages: Translated<typeof sampleLevelMessages> =
    {
        adequate: 'Genoeg resultaten',
        low: 'Weinig resultaten',
        none: 'Geen resultaten',
    };
