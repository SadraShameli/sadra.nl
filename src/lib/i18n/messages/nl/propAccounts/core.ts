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
    withdrawal: 'Persoonlijke opname',
};

export const dutchBustCauseMessages: Translated<typeof bustCauseMessages> = {
    'consistency-breach': 'Consistency-regel',
    'daily-loss-limit': 'Daily loss limit',
    'firm-rule-violation': 'Andere regel van de firm',
    inactivity: 'Inactiviteit',
    'max-drawdown': 'Maximale drawdown',
    unknown: 'Onbekend',
};

export const dutchFirmEngagementReasonMessages: Translated<
    typeof firmEngagementReasonMessages
> = {
    capacity: 'Je accountcapaciteit is bereikt',
    'live-cooldown': 'Cooldown na een overgang naar live',
    'low-expected-value': 'Lage verwachte waarde',
    other: 'Anders',
    'payout-issue': 'Probleem met een payout',
    'rules-changed': 'Regels gewijzigd',
    'sent-live': 'Live gezet',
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
        'inclusief {count, plural, one {{count, number} account dat} other {{count, number} accounts die}} direct als Live {count, plural, one {is} other {zijn}} vastgelegd',
    unlisted: 'Firm niet in de lijst',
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
    balanceCents:
        'Zoals het dashboard van de firm het toont, in de dashboardweergave van dit account.',
    cumulativePayoutCents:
        'Wat je hebt ontvangen na de winstverdeling, niet het bruto afgeschreven bedrag.',
    cycleBestDayProfitCents:
        'Voor consistency-regels in de huidige payoutcyclus.',
    dashboardFloorCents:
        'Het maximale verliesniveau dat het dashboard van de firm toont. Als je dit invult, bepaalt het de ondergrens in plaats van de piek.',
    evalBestDayProfitCents: 'Voor consistency-regels van de evaluatie.',
    floorAtLastPayoutCents:
        'Bepaalt waar de ondergrens is vastgezet als het plan die bij een payout vastzet.',
    highestEodBalanceCents:
        'Het hoogste saldo aan het einde van een dag tot nu toe.',
    highestIntradayBalanceCents:
        'Het hoogste saldo tijdens een sessie, inclusief openstaande winst.',
    ledgerOnlyDashboardFloor:
        'Het maximale verliesniveau dat het dashboard van de firm toont, opgeslagen zoals je het invult.',
};

export const dutchStageCountMessages: Translated<typeof stageCountMessages> = {
    eval: '{count} Evaluatie',
    funded: '{count} Funded',
    live: '{count} Live',
};

export const dutchStoredAccountMessages: Translated<
    typeof storedAccountMessages
> = {
    corruptPersonalRules:
        'De opgeslagen persoonlijke regels van dit account zijn ongeldig',
    noPlanToResolve: 'Dit kasboekaccount heeft geen plan om te herleiden',
    ownerRepair:
        'Vraag de site-eigenaar om de opgeslagen gegevens te herstellen; daarbij gaat niets verloren',
    unknownPersonalCushion:
        'de cushion uit het regelboek wordt gebruikt waar de opgeslagen limieten van een account niet te lezen zijn, dus het opneembare bedrag kan te hoog zijn',
    unreadablePersonalRules:
        'De opgeslagen limieten zijn niet te lezen, dus er is geen sizing voor dit account: de grootte kan een limiet breken die je zelf hebt ingesteld.',
};

export const dutchViolationSourceMessages: Translated<
    typeof violationSourceMessages
> = {
    detected: 'Gevonden in je journal',
    manual: 'Door jou vastgelegd',
};

export const dutchAccountEventKindMessages: Translated<
    typeof accountEventKindMessages
> = {
    'bust-reversed': 'Hersteld door de firm',
    busted: 'Verloren',
    closed: 'Gesloten',
    'closed-inactivity': 'Gesloten wegens inactiviteit',
    concluded: 'Afgerond',
    edited: 'Bewerkt',
    'eval-passed': 'Eval geslaagd',
    'funded-reset': 'Funded reset',
    'moved-live': 'Live gezet',
    purchased: 'Gekocht',
    refunded: 'Terugbetaald',
    reopened: 'Heropend',
    resumed: 'Hervat',
    suspended: 'Opgeschort',
};

export const dutchFeeKindMessages: Translated<typeof feeKindMessages> = {
    activation: 'Activatiekosten',
    'eval-purchase': 'Aankoop van evaluatie',
    'funded-reset': 'Funded reset',
    other: 'Overige kosten',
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
        adequate: 'Voldoende data',
        low: 'Weinig data',
        none: 'Geen data',
    };
