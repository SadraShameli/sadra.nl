import { type accountDetailRecordsMessages } from '~/lib/i18n/messages/en/propAccountDetail/records';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailRecordsMessages: Translated<
    typeof accountDetailRecordsMessages
> = {
    adviceFromOldData: {
        account:
            '{message} Het advies hieronder is berekend met de laatst geladen gegevens, dus je nieuwste accountgegevens zitten mogelijk niet in de cijfers. Een grootte accepteren kan niet tot het verversen lukt.',
        'account events':
            '{message} Het advies hieronder is berekend met de laatst geladen gegevens, dus je nieuwste accountgebeurtenissen zitten mogelijk niet in de cijfers. Een grootte accepteren kan niet tot het verversen lukt.',
        'accounts list':
            '{message} Het advies hieronder is berekend met de laatst geladen gegevens, dus je nieuwste accountlijst zit mogelijk niet in de cijfers. Een grootte accepteren kan niet tot het verversen lukt.',
        'firm payouts':
            '{message} Het advies hieronder is berekend met de laatst geladen gegevens, dus je nieuwste payouts van de firm zitten mogelijk niet in de cijfers. Een grootte accepteren kan niet tot het verversen lukt.',
        'ledger events':
            '{message} Het advies hieronder is berekend met de laatst geladen gegevens, dus je nieuwste kasboekgebeurtenissen zitten mogelijk niet in de cijfers. Een grootte accepteren kan niet tot het verversen lukt.',
        payouts:
            '{message} Het advies hieronder is berekend met de laatst geladen gegevens, dus je nieuwste payouts zitten mogelijk niet in de cijfers. Een grootte accepteren kan niet tot het verversen lukt.',
        rulebook:
            '{message} Het advies hieronder is berekend met de laatst geladen gegevens, dus je nieuwste regelboek zit mogelijk niet in de cijfers. Een grootte accepteren kan niet tot het verversen lukt.',
        snapshots:
            '{message} Het advies hieronder is berekend met de laatst geladen gegevens, dus je nieuwste snapshots zitten mogelijk niet in de cijfers. Een grootte accepteren kan niet tot het verversen lukt.',
    },
    decisionLogFailed: 'Het beslissingenlog kon niet worden geladen',
    loadFailed: {
        account: 'Het account kon niet worden geladen',
        'account events': 'De accountgebeurtenissen konden niet worden geladen',
        accounts: 'De accounts konden niet worden geladen',
        'accounts list': 'De accountlijst kon niet worden geladen',
        balances: "De saldo's konden niet worden geladen",
        'deposits and withdrawals':
            'De stortingen en opnames konden niet worden geladen',
        fees: 'De kosten konden niet worden geladen',
        'firm payouts': 'De payouts van de firm konden niet worden geladen',
        'firm statements':
            'De overzichten van de firms konden niet worden geladen',
        'ledger events': 'De kasboekgebeurtenissen konden niet worden geladen',
        payouts: 'De payouts konden niet worden geladen',
        rulebook: 'Het regelboek kon niet worden geladen',
        'rule violations': 'De regelovertredingen konden niet worden geladen',
        snapshots: 'De snapshots konden niet worden geladen',
    },
    loadFailedWithReason: {
        'accounts list': 'De accountlijst kon niet worden geladen: {reason}',
        'firm payouts':
            'De payouts van de firm konden niet worden geladen: {reason}',
        'ledger events':
            'De kasboekgebeurtenissen konden niet worden geladen: {reason}',
    },
    loading: {
        'account events': 'Accountgebeurtenissen laden',
        accounts: 'Accounts laden',
        balances: "Saldo's laden",
        'deposits and withdrawals': 'Stortingen en opnames laden',
        fees: 'Kosten laden',
        'firm statements': 'Overzichten van de firms laden',
        payouts: 'Payouts laden',
        'rule violations': 'Regelovertredingen laden',
    },
    refreshFailed: {
        account: 'Het account kon niet worden vernieuwd',
        'account events':
            'De accountgebeurtenissen konden niet worden vernieuwd',
        accounts: 'De accounts konden niet worden vernieuwd',
        'accounts list': 'De accountlijst kon niet worden vernieuwd',
        balances: "De saldo's konden niet worden vernieuwd",
        'deposits and withdrawals':
            'De stortingen en opnames konden niet worden vernieuwd',
        fees: 'De kosten konden niet worden vernieuwd',
        'firm payouts': 'De payouts van de firm konden niet worden vernieuwd',
        'firm statements':
            'De overzichten van de firms konden niet worden vernieuwd',
        'ledger events':
            'De kasboekgebeurtenissen konden niet worden vernieuwd',
        payouts: 'De payouts konden niet worden vernieuwd',
        rulebook: 'Het regelboek kon niet worden vernieuwd',
        'rule violations': 'De regelovertredingen konden niet worden vernieuwd',
        snapshots: 'De snapshots konden niet worden vernieuwd',
    },
};
