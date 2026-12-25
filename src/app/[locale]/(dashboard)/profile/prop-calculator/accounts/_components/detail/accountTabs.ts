import { type AppRoute } from '~/lib/i18n/AppRoute';
import { routes } from '~/lib/site/routes';

export enum AccountTab {
    Balances = 'balances',
    Log = 'log',
    Money = 'money',
    Outlook = 'outlook',
    Rules = 'rules',
    Today = 'today',
}

export const ACCOUNT_TAB_PARAMETER = 'tab';

const ADVISED_TABS = [
    AccountTab.Today,
    AccountTab.Outlook,
    AccountTab.Rules,
    AccountTab.Balances,
    AccountTab.Money,
    AccountTab.Log,
] as const;

const RECORDED_TABS = [
    AccountTab.Balances,
    AccountTab.Money,
    AccountTab.Log,
    AccountTab.Rules,
] as const;

export function accountTabRoute(id: string, tab: AccountTab): AppRoute {
    return `${routes.propCalculator.accounts.detail(id)}?${ACCOUNT_TAB_PARAMETER}=${tab}`;
}

export function accountTabsOf({
    hasAdvice,
    hasOutlook,
}: {
    readonly hasAdvice: boolean;
    readonly hasOutlook: boolean;
}): readonly [AccountTab, ...AccountTab[]] {
    if (!hasAdvice) return RECORDED_TABS;
    const [first, ...others] = ADVISED_TABS;
    return [
        first,
        ...others.filter((tab) => hasOutlook || tab !== AccountTab.Outlook),
    ];
}
