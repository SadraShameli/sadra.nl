import { type propOverviewSharedMessages } from '~/lib/i18n/messages/en/propOverview/shared';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewSharedMessages: Translated<
    typeof propOverviewSharedMessages
> = {
    attempts:
        '{count, plural, one {{count, number, ::group-off} poging} other {{count, number, ::group-off} pogingen}}',
    counting: {
        accounts:
            '{count, plural, one {{count, number} account} other {{count, number} accounts}}, {independent} onafhankelijk',
        attempts:
            '{count, plural, one {{count, number, ::group-off} poging} other {{count, number, ::group-off} pogingen}}, {independent} onafhankelijk',
    },
    engineFailure: 'De enginekaarten konden niet worden berekend: {error}',
    modeledSessions: '{value} sessies (SE {error})',
    noModeledAccount: 'Nog geen account met een gemodelleerd plan',
    notAvailable: 'Niet beschikbaar',
    pending: 'In afwachting',
    pooledRate:
        '{value} ({error, select, none {} other {SE {error}, }}{lower, select, none {} other {95%-BI {lower} tot {upper}, }}n = {n})',
    sampledAmount:
        '{value}{lower, select, none {} other { (95%-BI {lower} tot {upper})}}, n = {n}',
    sampleLevel: {
        adequate: 'voldoende data',
        low: 'weinig data',
        none: 'geen data',
    },
    sessions:
        '{value} sessies ({error, select, none {} other {SE {error}, }}n = {n})',
    source: {
        accounts: 'accounts',
        copyGroups: 'copy groups',
        decisions: 'sizingbeslissingen',
        events: 'accountgebeurtenissen',
        fees: 'kosten',
        firmStatements: 'overzichten van firms',
        payouts: 'payouts',
        rounds: 'rondes',
        rulebook: 'regelboek',
        snapshots: 'laatste saldo’s',
        transfers: 'bankrollstortingen en -opnames',
        violations: 'regelovertredingen',
    },
    trials: '{trials} simulaties',
    undatedPaidPayouts:
        '{count, plural, one {{count, number} uitbetaalde payout heeft} other {{count, number} uitbetaalde payouts hebben}} geen betaaldatum; {count, plural, one {die telt} other {die tellen}} niet mee in de cash tot vandaag, de beschikbare bankroll en de ROI.',
    unresolvedAccounts:
        '{count, plural, one {{count, number} account} other {{count, number} accounts}} met een plan dat niet meer is gemodelleerd {count, plural, one {telt} other {tellen}} hier niet mee.',
};
