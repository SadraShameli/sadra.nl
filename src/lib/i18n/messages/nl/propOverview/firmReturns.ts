import { type propOverviewFirmReturnsMessages } from '~/lib/i18n/messages/en/propOverview/firmReturns';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewFirmReturnsMessages: Translated<
    typeof propOverviewFirmReturnsMessages
> = {
    accountsWithPayout: 'Accounts met een payout',
    coverage: {
        both: '{unresolved, plural, one {{unresolved, number} account met een oud plan} other {{unresolved, number} accounts met een oud plan}} en {ledgerOnly, plural, one {{ledgerOnly, number} account} other {{ledgerOnly, number} accounts}} zonder plan tellen niet helemaal mee.',
        ledgerOnly:
            '{count, plural, one {{count, number} account zonder plan telt} other {{count, number} accounts zonder plan tellen}} niet helemaal mee.',
        unresolved:
            '{count, plural, one {{count, number} account met een oud plan telt} other {{count, number} accounts met een oud plan tellen}} niet helemaal mee.',
    },
    coverageLabel: 'Niet helemaal meegeteld',
    emptyTitle: 'Nog geen kosten of payouts',
    lastPayout: 'Laatste payout',
    verdict: {
        'beyond-noise': 'Echt anders',
        unknown: 'Te weinig resultaten',
        'within-noise': 'Kan geluk zijn',
    },
    verdictHeader: 'Vergeleken met andere firms',
};
