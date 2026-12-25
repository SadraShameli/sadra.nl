import { describe, expect, it } from 'vitest';

import { shownAccountTags } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/shownAccountTags';
import { AccountStage, AccountTracking } from '~/lib/prop-accounts';

describe('shownAccountTags', () => {
    it('hides a tag that means the stage, in either language', () => {
        expect(
            shownAccountTags({
                stage: AccountStage.Eval,
                tags: ['Evaluation', 'evaluatie', 'NQ', 'funded'],
                tracking: AccountTracking.Modeled,
            }),
        ).toEqual(['NQ', 'funded']);
    });

    it('hides a tag that means money only, only on such an account', () => {
        const account = { stage: AccountStage.Funded, tags: ['ledger-only'] };
        expect(
            shownAccountTags({
                ...account,
                tracking: AccountTracking.LedgerOnly,
            }),
        ).toEqual([]);
        expect(
            shownAccountTags({ ...account, tracking: AccountTracking.Modeled }),
        ).toEqual(['ledger-only']);
    });

    it('hides a tag that repeats a label shown beside it', () => {
        expect(
            shownAccountTags(
                {
                    stage: AccountStage.Funded,
                    tags: ['actief', 'copier'],
                    tracking: AccountTracking.Modeled,
                },
                ['Actief'],
            ),
        ).toEqual(['copier']);
    });
});
