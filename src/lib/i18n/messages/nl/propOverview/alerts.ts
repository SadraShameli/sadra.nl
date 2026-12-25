import { type propOverviewAlertsMessages } from '~/lib/i18n/messages/en/propOverview/alerts';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewAlertsMessages: Translated<
    typeof propOverviewAlertsMessages
> = {
    decisionsFailed:
        'De melding voor te veel risico voor een payout is niet gecontroleerd: je {sources} zijn niet geladen.',
    decisionsPending:
        'De melding voor te veel risico voor een payout verschijnt zodra je beslissingen geladen zijn.',
    detail: 'Wat er aan de hand is',
    disclosure: {
        'gross-used-for-missing-net':
            'Payouts zonder nettobedrag tellen bruto mee.',
        'live-triggers-not-checked':
            'Live gaan wordt niet voor elke firm gecontroleerd.',
        'no-holiday-calendar': 'Feestdagen tellen als handelsdagen.',
        'session-limit-approximated-as-calendar-days':
            'De melding voor dagen zonder trade kan een paar dagen te vroeg komen.',
        'thirty-day-billing-cycle':
            'Maandkosten worden elke 30 dagen verwacht vanaf de dag waarop je het account kocht.',
    },
    emptyTitle: 'Geen meldingen',
    failed: 'De meldingen konden niet worden gecontroleerd: je {sources} zijn niet geladen.',
    historyFailed:
        'Sommige meldingen konden niet worden gecontroleerd: je {sources} zijn niet geladen.',
    historyPending:
        'Sommige meldingen verschijnen zodra je kasboek geladen is.',
    search: 'Accounts zoeken',
    severityCount: {
        critical: '{count, plural, other {{count, number} dringend}}',
        info: '{count, plural, one {{count, number} opmerking} other {{count, number} opmerkingen}}',
        warning:
            '{count, plural, one {{count, number} waarschuwing} other {{count, number} waarschuwingen}}',
    },
};
