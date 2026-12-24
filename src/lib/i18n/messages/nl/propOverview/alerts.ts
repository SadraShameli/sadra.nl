import { type propOverviewAlertsMessages } from '~/lib/i18n/messages/en/propOverview/alerts';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewAlertsMessages: Translated<
    typeof propOverviewAlertsMessages
> = {
    decisionsFailed:
        'De melding voor risico boven de gedocumenteerde rung op een payoutklaar account kon niet worden gecontroleerd omdat het laden van je {sources} is mislukt.',
    decisionsPending:
        'De melding voor risico boven de gedocumenteerde rung op een payoutklaar account is nog niet beschikbaar omdat je sizingbeslissingen nog laden.',
    detail: 'Detail',
    disclosure: {
        'gross-used-for-missing-net':
            'Payouts zonder nettobedrag tellen mee voor hun brutobedrag.',
        'live-triggers-not-checked':
            'Het aantal payouts voor de live-trigger sinds het laatste live account wordt hier niet gecontroleerd.',
        'no-holiday-calendar':
            'Elke doordeweekse dag telt als handelssessie; feestdagen van de beurs zijn niet bekend.',
        'session-limit-approximated-as-calendar-days':
            'De inactiviteitslimiet wordt gecontroleerd in kalenderdagen sinds de laatste trade; de engine telt dezelfde limiet in handelssessies, dus deze waarschuwing kan te vroeg komen.',
        'thirty-day-billing-cycle':
            'Aangenomen is dat abonnementen elke 30 dagen vanaf de aankoopdatum worden verlengd.',
    },
    emptyTitle: 'Nu geen meldingen',
    failed: 'De meldingen konden niet worden gecontroleerd omdat het laden van je {sources} is mislukt.',
    historyFailed:
        'Meldingen die van de accounthistorie afhangen konden niet worden gecontroleerd omdat het laden van je {sources} is mislukt.',
    historyPending:
        'Meldingen die van de accounthistorie afhangen zijn nog niet beschikbaar omdat je kasboek nog laadt.',
    search: 'Accounts zoeken',
    severityCount: {
        critical: '{count, plural, other {{count, number} kritiek}}',
        info: '{count, plural, other {{count, number} info}}',
        warning:
            '{count, plural, one {{count, number} waarschuwing} other {{count, number} waarschuwingen}}',
    },
};
