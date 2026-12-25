import { type propAccountDetailMessages } from '~/lib/i18n/messages/en/propAccountDetail';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchAccountDetailAccountsMessages } from './accounts';
import { dutchAccountDetailAdvicePanelMessages } from './advicePanel';
import { dutchAccountDetailAdviceValueMessages } from './adviceValue';
import { dutchAccountDetailAdviceViewMessages } from './adviceView';
import { dutchAccountDetailFiguresRunMessages } from './figuresRun';
import { dutchAccountDetailFormMessages } from './form';
import { dutchAccountDetailFromStateMessages } from './fromState';
import { dutchAccountDetailLedgerRecordsMessages } from './ledgerRecords';
import { dutchAccountDetailLiveMoveMessages } from './liveMove';
import { dutchAccountDetailPagesMessages } from './pages';
import { dutchAccountDetailRecordsMessages } from './records';
import { dutchAccountDetailRiskCheckMessages } from './riskCheck';
import { dutchAccountDetailSharedMessages } from './shared';
import { dutchAccountDetailStateMessages } from './state';
import { dutchAccountDetailValuesMessages } from './values';

export const dutchPropAccountDetailMessages: Translated<
    typeof propAccountDetailMessages
> = {
    accounts: dutchAccountDetailAccountsMessages,
    advicePanel: dutchAccountDetailAdvicePanelMessages,
    adviceValue: dutchAccountDetailAdviceValueMessages,
    adviceView: dutchAccountDetailAdviceViewMessages,
    figuresRun: dutchAccountDetailFiguresRunMessages,
    form: dutchAccountDetailFormMessages,
    fromState: dutchAccountDetailFromStateMessages,
    ledgerRecords: dutchAccountDetailLedgerRecordsMessages,
    liveMove: dutchAccountDetailLiveMoveMessages,
    pages: dutchAccountDetailPagesMessages,
    records: dutchAccountDetailRecordsMessages,
    riskCheck: dutchAccountDetailRiskCheckMessages,
    shared: dutchAccountDetailSharedMessages,
    state: dutchAccountDetailStateMessages,
    values: dutchAccountDetailValuesMessages,
};
