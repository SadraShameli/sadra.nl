import type { accountStateMessages } from '~/lib/i18n/messages/en/propAccounts/accountState';
import type { Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountStateMessages: Translated<
    typeof accountStateMessages
> = {
    accountRestarted:
        'het account ging na het laatste saldo naar een andere fase of kreeg een reset, dus voeg een nieuw saldo toe',
    alertPortfolio: 'Portfolio',
    exposureLiveNotModeled: 'niet berekend voor live accounts',
    firmCountUnknown: {
        'invalid-date':
            'een datum bij deze firm klopt niet, dus het aantal payouts is onbekend',
        'unreadable-account':
            'een account bij deze firm kan niet worden gelezen, dus het aantal payouts is onbekend',
    },
    ledgerOnly: 'je houdt hier alleen het geld bij',
    noCushionAfterPayout:
        'Je had een payout na het laatste saldo. Vul een nieuw saldo in om de buffer te zien.',
    noDashboardFloor:
        'Vul de drawdownlimiet in die je firm toont om de buffer te zien.',
    noSnapshot: 'het heeft nog geen saldo',
    reconstruction: {
        'eod-peak-required':
            'het hoogste saldo aan het einde van een dag ontbreekt',
        'intraday-peak-required': 'het hoogste saldo tijdens een dag ontbreekt',
        'new-snapshot-required':
            'je had een payout na het laatste saldo, dus vul een nieuw saldo in',
    },
    rulesChanged: 'de regels van het plan zijn veranderd, dus bekijk die eerst',
    unreadablePersonalRules: 'je eigen limieten zijn niet te lezen',
    unresolvedPlan: 'het plan is niet gevonden',
};
