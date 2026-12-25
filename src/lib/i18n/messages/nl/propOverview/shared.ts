import { type propOverviewSharedMessages } from '~/lib/i18n/messages/en/propOverview/shared';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewSharedMessages: Translated<
    typeof propOverviewSharedMessages
> = {
    attempts:
        '{count, plural, one {{count, number, ::group-off} poging} other {{count, number, ::group-off} pogingen}}',
    counting: {
        accounts:
            '{count, plural, one {{count, number} account} other {{count, number} accounts}}, {independent} los van elkaar',
        attempts:
            '{count, plural, one {{count, number, ::group-off} poging} other {{count, number, ::group-off} pogingen}}, {independent} los van elkaar',
    },
    engineFailure: 'Sommige cijfers konden niet worden berekend: {error}',
    modeledSessions: '{value} handelsdagen ± {error}',
    noModeledAccount: 'Nog geen account met een plan',
    notAvailable: 'Niet beschikbaar',
    pending: 'Wordt berekend',
    pooledRate:
        '{value} ({error, select, none {} other {± {error}, }}{lower, select, none {} other {tussen {lower} en {upper}, }}uit {n})',
    sampledAmount:
        '{value}{lower, select, none {} other { (tussen {lower} en {upper})}}, uit {n}',
    sampleLevel: {
        adequate: 'Genoeg resultaten',
        low: 'Weinig resultaten',
        none: 'Geen resultaten',
    },
    sessions:
        '{value} handelsdagen ({error, select, none {} other {± {error}, }}uit {n})',
    source: {
        accounts: 'accounts',
        copyGroups: 'copy groups',
        decisions: 'beslissingen',
        events: 'gebeurtenissen',
        fees: 'kosten',
        firmStatements: 'overzichten',
        payouts: 'payouts',
        rounds: 'rondes',
        rulebook: 'regelboek',
        snapshots: 'laatste saldo’s',
        transfers: 'stortingen en opnames',
        violations: 'overtredingen',
    },
    trials: '{trials} simulaties',
    undatedPaidPayouts:
        '{count, plural, one {{count, number} payout heeft} other {{count, number} payouts hebben}} geen datum en {count, plural, one {telt} other {tellen}} hier niet mee.',
    unresolvedAccounts:
        '{count, plural, one {{count, number} account} other {{count, number} accounts}} met een oud plan {count, plural, one {telt} other {tellen}} hier niet mee.',
};
