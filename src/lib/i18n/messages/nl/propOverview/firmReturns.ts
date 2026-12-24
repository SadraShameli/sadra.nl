import { type propOverviewFirmReturnsMessages } from '~/lib/i18n/messages/en/propOverview/firmReturns';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewFirmReturnsMessages: Translated<
    typeof propOverviewFirmReturnsMessages
> = {
    accountsWithPayout: 'Accounts met een payout',
    coverage: {
        both: '{unresolved, plural, one {{unresolved, number} account met een plan dat niet meer is gemodelleerd} other {{unresolved, number} accounts met een plan dat niet meer is gemodelleerd}} en {ledgerOnly, plural, one {{ledgerOnly, number} kasboekaccount} other {{ledgerOnly, number} kasboekaccounts}} hebben geen tijdlijn in deze firmregel.',
        ledgerOnly:
            '{count, plural, one {{count, number} kasboekaccount heeft} other {{count, number} kasboekaccounts hebben}} geen tijdlijn in deze firmregel.',
        unresolved:
            '{count, plural, one {{count, number} account met een plan dat niet meer is gemodelleerd heeft} other {{count, number} accounts met een plan dat niet meer is gemodelleerd hebben}} geen tijdlijn in deze firmregel.',
    },
    coverageLabel: 'Dekking per firm',
    emptyTitle: 'Nog geen firm met vastgelegde kosten of payouts',
    lastPayout: 'Laatste payout',
    verdict: {
        'beyond-noise': 'Buiten de ruis (wijkt af van de andere firms)',
        unknown: 'Onbekend (te weinig data)',
        'within-noise': 'Binnen de ruis',
    },
    verdictHeader: 'Oordeel over ruis',
};
