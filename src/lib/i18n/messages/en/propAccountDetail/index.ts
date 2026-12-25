import { accountDetailAccountsMessages } from './accounts';
import { accountDetailAdvicePanelMessages } from './advicePanel';
import { accountDetailAdviceValueMessages } from './adviceValue';
import { accountDetailAdviceViewMessages } from './adviceView';
import { accountDetailFiguresRunMessages } from './figuresRun';
import { accountDetailFormMessages } from './form';
import { accountDetailFromStateMessages } from './fromState';
import { accountDetailLedgerRecordsMessages } from './ledgerRecords';
import { accountDetailLiveMoveMessages } from './liveMove';
import { accountDetailPagesMessages } from './pages';
import { accountDetailRecordsMessages } from './records';
import { accountDetailRiskCheckMessages } from './riskCheck';
import { accountDetailSharedMessages } from './shared';
import { accountDetailStateMessages } from './state';
import { accountDetailValuesMessages } from './values';

export const propAccountDetailMessages = {
    accounts: accountDetailAccountsMessages,
    advicePanel: accountDetailAdvicePanelMessages,
    adviceValue: accountDetailAdviceValueMessages,
    adviceView: accountDetailAdviceViewMessages,
    figuresRun: accountDetailFiguresRunMessages,
    form: accountDetailFormMessages,
    fromState: accountDetailFromStateMessages,
    ledgerRecords: accountDetailLedgerRecordsMessages,
    liveMove: accountDetailLiveMoveMessages,
    pages: accountDetailPagesMessages,
    records: accountDetailRecordsMessages,
    riskCheck: accountDetailRiskCheckMessages,
    shared: accountDetailSharedMessages,
    state: accountDetailStateMessages,
    values: accountDetailValuesMessages,
} as const;
