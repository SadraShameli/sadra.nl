import { type accountStateMessages } from '~/lib/i18n/messages/en/propAccounts/accountState';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountStateMessages: Translated<
    typeof accountStateMessages
> = {
    alertPortfolio: 'Portfolio',
    exposureLiveNotModeled:
        'sizing is nog niet gemodelleerd voor live accounts',
    firmCountUnknown: {
        'invalid-date':
            'een datum van een payout of overgang naar live bij de firm is ongeldig, dus het aantal payouts van de firm is onbekend',
        'unreadable-account':
            'een account bij de firm kan niet worden gelezen, dus het aantal payouts van de firm is onbekend',
    },
    ledgerOnly: 'het is een kasboekaccount zonder stand om te reconstrueren',
    noCushionAfterPayout:
        'Een payout is nieuwer dan de laatste snapshot, dus de ondergrens is onbekend. Voer een nieuwe snapshot in om de cushion te zien.',
    noDashboardFloor:
        'De laatste snapshot heeft geen drawdown-ondergrens van het dashboard van de firm, dus de cushion kan niet worden berekend.',
    noSnapshot: 'het heeft nog geen snapshot',
    reconstruction: {
        'eod-peak-required':
            'de EOD trailing drawdown heeft het hoogste saldo aan het einde van een dag op de snapshot nodig',
        'intraday-peak-required':
            'de intraday trailing drawdown heeft het hoogste saldo tijdens een dag op de snapshot nodig',
        'new-snapshot-required':
            'een payout is nieuwer dan de laatste snapshot, dus de ondergrens is onbekend: voer een nieuwe snapshot in',
    },
    unreadablePersonalRules:
        'de opgeslagen limieten zijn niet te lezen, dus een bedrag kan een limiet breken die je zelf hebt ingesteld',
    unresolvedPlan: 'het plan kon niet worden herleid',
};
