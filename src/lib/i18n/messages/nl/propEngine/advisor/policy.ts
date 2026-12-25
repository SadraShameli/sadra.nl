import { type propEngineAdvisorPolicyMessages } from '~/lib/i18n/messages/en/propEngine/advisor/policy';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorPolicyMessages: Translated<
    typeof propEngineAdvisorPolicyMessages
> = {
    disclosure: {
        'commission-covered-target':
            'De laatste trade van een eval is iets groter, zodat die ook de commissie betaalt.',
        'day-start-context':
            'Je risico wordt één keer aan het begin van elke dag berekend.',
        'post-target-smallest-placeable-risk':
            'Zodra het doel is gehaald, neem je per dag de kleinst mogelijke trade tot je slaagt.',
    },
    timelineGap: {
        'cumulative-payout-trigger':
            'Live gaan na een totaal aan payouts telt hier niet mee.',
        'funded-rr-differs-from-strategy-rr':
            'Funded trades gebruiken hier dezelfde opbrengst/risico als de eval.',
        'intraday-path-steps-per-r':
            'Drawdown tijdens een trade telt hier minder precies.',
        'live-account-money': 'Geld van een live account telt hier niet mee.',
        'rebuy-lag-days':
            'Een verloren account wordt hier dezelfde dag vervangen.',
    },
};
