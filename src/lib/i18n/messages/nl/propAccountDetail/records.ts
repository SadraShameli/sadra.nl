import { type accountDetailRecordsMessages } from '~/lib/i18n/messages/en/propAccountDetail/records';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailRecordsMessages: Translated<
    typeof accountDetailRecordsMessages
> = {
    adviceFromOldData: {
        account: '{message} Het advies hieronder gebruikt oudere gegevens.',
        'account events':
            '{message} Het advies hieronder gebruikt oudere gegevens.',
        'accounts list':
            '{message} Het advies hieronder gebruikt oudere gegevens.',
        'firm payouts':
            '{message} Het advies hieronder gebruikt oudere gegevens.',
        'ledger events':
            '{message} Het advies hieronder gebruikt oudere gegevens.',
        payouts: '{message} Het advies hieronder gebruikt oudere gegevens.',
        rulebook: '{message} Het advies hieronder gebruikt oudere gegevens.',
        snapshots: '{message} Het advies hieronder gebruikt oudere gegevens.',
    },
    decisionLogFailed: 'Je beslissingen konden niet worden geladen',
    loadFailed: {
        account: 'Het account kon niet worden geladen',
        'account events': 'De gebeurtenissen konden niet worden geladen',
        accounts: 'De accounts konden niet worden geladen',
        'accounts list': 'De accounts konden niet worden geladen',
        balances: 'De saldo’s konden niet worden geladen',
        'deposits and withdrawals':
            'De stortingen en opnames konden niet worden geladen',
        fees: 'De kosten konden niet worden geladen',
        'firm payouts': 'De payouts van de firm konden niet worden geladen',
        'firm statements':
            'De overzichten van de firms konden niet worden geladen',
        'ledger events': 'De gebeurtenissen konden niet worden geladen',
        payouts: 'De payouts konden niet worden geladen',
        rulebook: 'Het regelboek kon niet worden geladen',
        'rule violations': 'De overtredingen konden niet worden geladen',
        snapshots: 'De saldo’s konden niet worden geladen',
    },
    loadFailedWithReason: {
        'accounts list': 'De accounts konden niet worden geladen: {reason}',
        'firm payouts':
            'De payouts van de firm konden niet worden geladen: {reason}',
        'ledger events':
            'De gebeurtenissen konden niet worden geladen: {reason}',
    },
    refreshFailed: {
        account: 'Het account kon niet worden vernieuwd',
        'account events': 'De gebeurtenissen konden niet worden vernieuwd',
        accounts: 'De accounts konden niet worden vernieuwd',
        'accounts list': 'De accounts konden niet worden vernieuwd',
        balances: 'De saldo’s konden niet worden vernieuwd',
        'deposits and withdrawals':
            'De stortingen en opnames konden niet worden vernieuwd',
        fees: 'De kosten konden niet worden vernieuwd',
        'firm payouts': 'De payouts van de firm konden niet worden vernieuwd',
        'firm statements':
            'De overzichten van de firms konden niet worden vernieuwd',
        'ledger events': 'De gebeurtenissen konden niet worden vernieuwd',
        payouts: 'De payouts konden niet worden vernieuwd',
        rulebook: 'Het regelboek kon niet worden vernieuwd',
        'rule violations': 'De overtredingen konden niet worden vernieuwd',
        snapshots: 'De saldo’s konden niet worden vernieuwd',
    },
};
