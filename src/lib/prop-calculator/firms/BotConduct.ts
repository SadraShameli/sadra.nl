import { FirmId, type Plan } from '~/lib/prop-calculator/core';

export enum ConductVerdict {
    Allowed = 'allowed',
    Forbidden = 'forbidden',
    NotRead = 'not-read',
    Unclear = 'unclear',
}

export interface BotConduct {
    readonly bansAccountRolling: boolean;
    readonly evenRisk: ConductVerdict;
    readonly note: string;
    readonly readOn: null | string;
    readonly roomSized: ConductVerdict;
    readonly source: null | string;
}

const READ_ON = '2026-12-23';

const BOT_CONDUCT: Readonly<Record<FirmId, BotConduct>> = {
    [FirmId.AlphaFutures]: {
        bansAccountRolling: true,
        evenRisk: ConductVerdict.Forbidden,
        note: 'bots are banned on every account type',
        readOn: READ_ON,
        roomSized: ConductVerdict.Forbidden,
        source: 'https://help.alpha-futures.com/en/articles/9508585-prohibited-trading-practices',
    },
    [FirmId.Apex]: {
        bansAccountRolling: false,
        evenRisk: ConductVerdict.Forbidden,
        note: 'a bot on a funded or live account costs the account (search text)',
        readOn: READ_ON,
        roomSized: ConductVerdict.Forbidden,
        source: 'https://apextraderfunding.com/help-center/getting-started/prohibited-activities/',
    },
    [FirmId.E8Futures]: {
        bansAccountRolling: true,
        evenRisk: ConductVerdict.Forbidden,
        note: 'semi and fully automated trading is a prohibited practice',
        readOn: READ_ON,
        roomSized: ConductVerdict.Forbidden,
        source: 'https://helpfutures.e8markets.com/en/articles/10209270-trading-policies-and-prohibited-trading-strategies',
    },
    [FirmId.E8Markets]: {
        bansAccountRolling: false,
        evenRisk: ConductVerdict.Allowed,
        note: 'risking a whole daily drawdown in one trade is banned for E8 One by name, and the general policy lets the firm withhold payouts for all-or-nothing trading; servers are not mentioned',
        readOn: READ_ON,
        roomSized: ConductVerdict.Unclear,
        source: 'https://help.e8markets.com/en/articles/6929927-trading-policies-and-prohibited-trading-strategies',
    },
    [FirmId.Ftmo]: {
        bansAccountRolling: true,
        evenRisk: ConductVerdict.Allowed,
        note: 'sizing to the whole room meets the bans on overleveraging, one-sided bets and account rolling',
        readOn: READ_ON,
        roomSized: ConductVerdict.Forbidden,
        source: 'https://ftmo.com/en/forbidden-trading-practices/',
    },
    [FirmId.FtmoFutures]: {
        bansAccountRolling: true,
        evenRisk: ConductVerdict.Allowed,
        note: 'sizing to the whole room meets the bans on the drawdown as the only exit, on one-sided bets and on account rolling; a different risk in the evaluation than when funded is named too',
        readOn: READ_ON,
        roomSized: ConductVerdict.Forbidden,
        source: 'https://ftmo.com/en/futures/forbidden-trading-practices/',
    },
    [FirmId.FundedNext]: {
        bansAccountRolling: true,
        evenRisk: ConductVerdict.Allowed,
        note: 'all-in trades and giving evaluations up on purpose are banned by name',
        readOn: READ_ON,
        roomSized: ConductVerdict.Forbidden,
        source: 'https://helpfutures.fundednext.com/en/articles/14298337-what-are-the-prohibited-trading-strategies-of-fundednext-futures',
    },
    [FirmId.Lucid]: {
        bansAccountRolling: false,
        evenRisk: ConductVerdict.Allowed,
        note: 'nothing written stands against room sizing, but the terms page could not be read and servers are not mentioned',
        readOn: READ_ON,
        roomSized: ConductVerdict.Unclear,
        source: 'https://support.lucidtrading.com/en/articles/11404728-other-trading-activities',
    },
    [FirmId.Mffu]: {
        bansAccountRolling: false,
        evenRisk: ConductVerdict.Allowed,
        note: 'the terms keep a catch-all for erratic or high-risk behaviour; servers are not mentioned',
        readOn: READ_ON,
        roomSized: ConductVerdict.Unclear,
        source: 'https://help.myfundedfutures.com/en/articles/8444599-fair-play-and-prohibited-trading-practices',
    },
    [FirmId.TopStep]: {
        bansAccountRolling: true,
        evenRisk: ConductVerdict.Forbidden,
        note: 'allowed only from a computer of your own, never from a server; losing accounts one after another at high risk is banned',
        readOn: READ_ON,
        roomSized: ConductVerdict.Forbidden,
        source: 'https://help.topstep.com/en/articles/11187768-topstepx-api-access',
    },
    [FirmId.Tpt]: {
        bansAccountRolling: false,
        evenRisk: ConductVerdict.Forbidden,
        note: 'every order must be placed by hand (search text)',
        readOn: READ_ON,
        roomSized: ConductVerdict.Forbidden,
        source: 'https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/34431153546397-TakeProfitTrader-Universal-Trading-Policies-UTP',
    },
    [FirmId.Tradeify]: {
        bansAccountRolling: false,
        evenRisk: ConductVerdict.Forbidden,
        note: 'the same bot may not run at another firm; with Tradeify as the only firm an even risk is allowed',
        readOn: READ_ON,
        roomSized: ConductVerdict.Forbidden,
        source: 'https://tradeify.co/funded-trader-agreement',
    },
    [FirmId.Vest]: {
        bansAccountRolling: false,
        evenRisk: ConductVerdict.NotRead,
        note: 'the terms page could not be read',
        readOn: null,
        roomSized: ConductVerdict.NotRead,
        source: null,
    },
};

export function botConductOf(plan: Plan): BotConduct {
    return BOT_CONDUCT[plan.id.firm];
}
