import { type propOverviewGapMessages } from '~/lib/i18n/messages/en/propOverview/gap';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewGapMessages: Translated<
    typeof propOverviewGapMessages
> = {
    boardsFailed:
        'Payouts en buffers konden niet worden berekend: je {sources} zijn niet geladen.',
    concentrationFailed:
        'De winst per firm kon niet worden berekend: je {sources} zijn niet geladen.',
    evSourcesFailed:
        'De waarde van je accounts kon niet worden berekend: je {sources} zijn niet geladen.',
    evSourcesStoredDate:
        'De waarde van je accounts kon niet worden berekend: {error} Verbeter de datum die bij de meldingen staat.',
    exposureFailed:
        'Wat je op een dag kunt verliezen kon niet worden berekend: je {sources} zijn niet geladen.',
    fromStateFailed:
        'Je volgende payouts konden niet worden berekend: je {sources} zijn niet geladen.',
    fromStateStoredDate:
        'Je volgende payouts konden niet worden berekend: {error} Verbeter de datum die bij de meldingen staat.',
    ledgerFailed:
        'Uitgaven, payouts en netto staan hier niet: je {sources} zijn niet geladen.',
    ledgerStoredDate:
        'Je kasboek kon niet worden opgeteld: {error} Verbeter de datum die bij de meldingen staat.',
    projectionFailed: 'Vooruitkijken kon niet: je {sources} zijn niet geladen.',
    projectionStoredDate:
        'Vooruitkijken kon niet: {error} Verbeter de datum die bij de meldingen staat.',
    setupFailed:
        'De eerste stappen konden niet worden gecontroleerd: je {sources} zijn niet geladen.',
    setupStoredDate:
        'De eerste stappen konden niet worden gecontroleerd: {error} Verbeter de datum die bij de meldingen staat.',
    violationsFailed:
        'Overtredingen konden niet worden getoond: je {sources} zijn niet geladen.',
};
