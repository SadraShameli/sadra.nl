import { copyGroupsPageMessages } from './copyGroups';
import { edgePageMessages } from './edge';
import { firmsPageMessages } from './firms';
import { importPageMessages } from './import';
import { ledgerPageMessages } from './ledger';
import { nextSlotPageMessages } from './nextSlot';
import { reviewPageMessages } from './review';
import { roundsPageMessages } from './rounds';
import { rulebookPageMessages } from './rulebook';

export const propAccountPagesMessages = {
    copyGroups: copyGroupsPageMessages,
    edge: edgePageMessages,
    firms: firmsPageMessages,
    import: importPageMessages,
    ledger: ledgerPageMessages,
    nextSlot: nextSlotPageMessages,
    review: reviewPageMessages,
    rounds: roundsPageMessages,
    rulebook: rulebookPageMessages,
} as const;
