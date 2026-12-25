import { describe, expect, it } from 'vitest';

import {
    AccountTab,
    accountTabRoute,
    accountTabsOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/accountTabs';

describe('accountTabsOf', () => {
    it('opens an active account on the trades for today', () => {
        expect(accountTabsOf({ hasAdvice: true, hasOutlook: true })).toEqual([
            AccountTab.Today,
            AccountTab.Outlook,
            AccountTab.Rules,
            AccountTab.Balances,
            AccountTab.Money,
            AccountTab.Log,
        ]);
    });

    it('leaves the outlook out where nothing is simulated', () => {
        expect(
            accountTabsOf({ hasAdvice: true, hasOutlook: false }),
        ).not.toContain(AccountTab.Outlook);
    });

    it('opens an ended or money-only account on its balances, without advice', () => {
        const tabs = accountTabsOf({ hasAdvice: false, hasOutlook: true });
        expect(tabs[0]).toBe(AccountTab.Balances);
        expect(tabs).not.toContain(AccountTab.Today);
        expect(tabs).not.toContain(AccountTab.Outlook);
    });

    it('links to one tab of an account', () => {
        expect(accountTabRoute('account-a', AccountTab.Log)).toBe(
            '/profile/prop-calculator/accounts/account-a?tab=log',
        );
    });
});
