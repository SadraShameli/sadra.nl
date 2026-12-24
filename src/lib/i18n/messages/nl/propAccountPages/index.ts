import { type propAccountPagesMessages } from '~/lib/i18n/messages/en/propAccountPages';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchCopyGroupsPageMessages } from './copyGroups';
import { dutchEdgePageMessages } from './edge';
import { dutchFirmsPageMessages } from './firms';
import { dutchImportPageMessages } from './import';
import { dutchLedgerPageMessages } from './ledger';
import { dutchNextSlotPageMessages } from './nextSlot';
import { dutchReviewPageMessages } from './review';
import { dutchRoundsPageMessages } from './rounds';
import { dutchRulebookPageMessages } from './rulebook';

export const dutchPropAccountPagesMessages: Translated<
    typeof propAccountPagesMessages
> = {
    copyGroups: dutchCopyGroupsPageMessages,
    edge: dutchEdgePageMessages,
    firms: dutchFirmsPageMessages,
    import: dutchImportPageMessages,
    ledger: dutchLedgerPageMessages,
    nextSlot: dutchNextSlotPageMessages,
    review: dutchReviewPageMessages,
    rounds: dutchRoundsPageMessages,
    rulebook: dutchRulebookPageMessages,
};
