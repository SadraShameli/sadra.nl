import { type propOverviewAlertsMessages } from '~/lib/i18n/messages/en/propOverview/alerts';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewAlertsMessages: Translated<
    typeof propOverviewAlertsMessages
> = {
    about: 'Hoe dit wordt gecontroleerd',
    action: {
        account: 'Account openen',
        accounts: 'Accounts tonen',
        balance: 'Saldo invullen',
        bankroll: 'Bankroll tonen',
        caps: 'Limieten tonen',
        concentration: 'Winst per firm tonen',
        copyGroups: 'Copy groups openen',
        edit: 'Account bewerken',
        firms: 'Firms openen',
        ledger: 'Kasboek openen',
        rounds: 'Rondes openen',
        rulebook: 'Regelboek openen',
        rules: 'Regels bekijken',
    },
    decisionsFailed:
        'De melding voor te veel risico voor een payout is niet gecontroleerd: je {sources} zijn niet geladen.',
    decisionsPending:
        'De melding voor te veel risico voor een payout verschijnt zodra je beslissingen geladen zijn.',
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
    severity: {
        critical: 'Dringend',
        info: 'Opmerking',
        warning: 'Waarschuwing',
    },
    showAll: 'Alle {count} meldingen tonen',
    showFewer: 'Minder tonen',
    staleBalance:
        'Een eval of live account heeft het saldo van de laatste handelsdag nodig, een funded account een saldo van de laatste dagen.',
};
