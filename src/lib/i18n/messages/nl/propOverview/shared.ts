import { type propOverviewSharedMessages } from '~/lib/i18n/messages/en/propOverview/shared';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewSharedMessages: Translated<
    typeof propOverviewSharedMessages
> = {
    attempts:
        '{count, plural, one {{count, number, ::group-off} poging} other {{count, number, ::group-off} pogingen}}',
    counting: {
        accounts:
            '{count, plural, one {{count, number} account} other {{count, number} accounts}}{independent, select, same {} other { ({independent} zonder kopieën)}}',
        attempts:
            '{count, plural, one {{count, number, ::group-off} poging} other {{count, number, ::group-off} pogingen}}{independent, select, same {} other { ({independent} zonder kopieën)}}',
        number: '{count}{independent, select, same {} other { ({independent})}}',
    },
    engineFailure: 'Sommige cijfers konden niet worden berekend: {error}',
    howCalculated: 'Hoe dit is berekend',
    leftOut: 'Niet in deze tabel',
    modeledSessions: '{value} dagen ± {error}',
    noModeledAccount: 'Nog geen account met een plan',
    notAvailable: 'Niet beschikbaar',
    notSimulated: {
        noOpenAccount:
            'Alleen plannen waarop je een open account hebt, worden gesimuleerd.',
        severalOptions:
            'Je accounts op dit plan gebruiken verschillende opties, dus er is niet één verwacht cijfer.',
    },
    pending: 'Wordt berekend',
    pooledRate:
        '{value} ({error, select, none {} other {± {error}, }}{lower, select, none {} other {tussen {lower} en {upper}, }}uit {n})',
    rateFrom:
        'Een percentage verschijnt vanaf {attempts} pogingen, of vanaf {accounts} funded accounts.',
    sampledAmount:
        '{value}{lower, select, none {} other { (tussen {lower} en {upper})}}, uit {n}',
    sampledCount: '{value}, uit {n}',
    sessions:
        '{value} dagen ({error, select, none {} other {± {error}, }}uit {n})',
    source: {
        accounts: 'accounts',
        copyGroups: 'copy groups',
        decisions: 'beslissingen',
        events: 'gebeurtenissen',
        fees: 'kosten',
        firmStatements: 'totalen van je firms',
        payouts: 'payouts',
        rounds: 'rondes',
        rulebook: 'regelboek',
        snapshots: 'laatste saldo’s',
        transfers: 'stortingen en opnames',
        violations: 'overtredingen',
    },
    tooFew: 'Te weinig resultaten voor een percentage.',
    trials: '{trials} simulaties',
    undatedPaidPayouts:
        '{count, plural, one {{count, number} payout heeft} other {{count, number} payouts hebben}} geen datum en {count, plural, one {telt} other {tellen}} hier niet mee.',
    unresolvedAccounts:
        '{count, plural, one {{count, number} account} other {{count, number} accounts}} met een oud plan {count, plural, one {telt} other {tellen}} hier niet mee.',
};
