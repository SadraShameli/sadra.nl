import {
    FLEX_PAYOUT_BASE_NOTE,
    KEPT_PASS_NOTE,
} from '~/lib/prop-calculator/firms/notes/openItems';

export const propEngineDescribeMessages = {
    dailyLossLimit: {
        none: 'None',
        range: '{min} to {max}',
        rangeWithUnlimitedTier: '{limited}, or no limit',
        shareOfPeak: '{share}% of the highest profit at the end of a day',
        staged: '{before} until the drawdown limit stays put, then {after}',
        terminating: '{limit} (ends the account)',
    },
    drawdownKind: {
        'eod-trailing': 'moves up at the end of the day',
        'intraday-trailing': 'moves up during the day',
        static: 'fixed',
    },
    firmOpenItem: {
        alphaAdvancedMaxLoss:
            'The firm gives two amounts for the maximum loss of Advanced Qualified at 50K: $2,000 in the terms and $1,750 on the product card. $2,000 is used here.',
        alphaScalingDailyLossLimit:
            'The firm does not explain its live Scaling Daily Loss Limit (30% of the account), so it does not count here.',
        alphaSplitSources:
            'The agreement gives a split of 70, 80 and 90%, the payout page says 90%. The agreement is used here.',
        apexPagesBlocked:
            'The prices of $50K EOD and Intraday are from 23 September 2026 and could not be checked again.',
        e8FeesNotReread:
            'The payout limits were checked on 23 December 2026, the fees could not be checked.',
        e8MarketsDailyLimitHour:
            'The firm does not say at which hour the daily limit starts. 17:00 in New York is used here.',
        e8ResetFee:
            'The price of a reset is not known. The price of an eval is used here.',
        e8ScalingAfterLosingDay:
            'It is not known whether a larger contract limit of Zero Performance stays after a losing day.',
        ftmoCapitalLimit:
            'It is not certain that evals count for the limit of 400,000. Here they do.',
        ftmoConfiguratorLogin:
            'The prices of a reset ($109 Growth, $129 Pro at 50K) come from the site, not from a real order.',
        ftmoEuroFees:
            'The fees are in euros. They are converted at 1.0678, the rate of 23 December 2026.',
        ftmoQualifyingDays:
            'The firm may no longer ask for payout days, so payouts can come earlier than shown.',
        ftmoSimFundedTerms:
            'The terms of the funded account are not public, so the rules come from the site.',
        fundedNextFlexPayoutBase: FLEX_PAYOUT_BASE_NOTE,
        fundedNextInstantWait:
            'It is not certain that FNL:003 has a wait of 5 days before the first payout. Here it does.',
        fundedNextRapidProAddOn:
            'Checked on 23 December 2026. The price of the daily limit option of Rapid Pro is not known.',
        fundedNextResetFee:
            'The price of a Flex reset ($77.99) is not certain and may be higher.',
        lucidPagesBlocked:
            'The prices of resets are from an older copy of the site and could not be checked again.',
        lucidSaleUnconfirmed:
            'It is not certain that LucidPro and LucidDaily are still sold, and the fees could not be checked.',
        lucidTraderAgreement:
            'The agreement could not be read, so the rules come from the help center.',
        mffuRapidEodListPrice:
            'The list price of Rapid EOD 50K ($275) is worked out from $165 after a discount of 40%.',
        mffuTraderAgreement:
            'The agreement could not be read, so the rules come from the help center.',
        topstepActivationDiscount:
            'Activation with a daily loss limit can be cheaper than $149, but the discount is not published.',
        topstepConsistencyBoundary:
            'The help center is not clear about a best day of exactly 55%. Here you still pass.',
        topstepProPayoutCap:
            'A payout of the Pro Account is at most 50%, but the firm does not say of what. Only the limit of $5,000 counts here.',
        tptPricingBlocked:
            'The price of the 50K Test ($170 a month) comes from discount pages, not from the price page.',
        tradeifyKeptPass: KEPT_PASS_NOTE,
        tradeifyLightningConsistency:
            'For Lightning the firm gives a consistency rule of 20, 25 and 30%, and on another page only 20%. The first one is used here.',
        tradeifyLightningPayoutBasis:
            'For Lightning the firm says both “no minimum days” and “every 5 days”. No minimum is used here.',
        tradeifyResidentLimit:
            'People in the Netherlands may be allowed only one funded account, and the daily loss limit of Growth Gauntlet is an estimate.',
        tradeifySelectResetFee:
            'The firm gives two prices for a Select reset at 50K: $109 and $99. $109 is used here.',
        vestEvalFees:
            'It is not known whether evals pay the same trading fees as live accounts.',
        vestLeverageConflict:
            'The firm gives two different limits for the size of a position, so no limit is used here.',
        vestTermsUnread:
            'The terms could not be read, so some rules come from other sites.',
    },
    lifetimeCapScope: {
        perAccount: 'per account',
        perUserAcrossPlan: 'for all your accounts with this plan together',
        perUserAcrossVariant: 'for all your {variant} accounts together',
        unconfirmed: 'the firm does not say whether this counts per account',
    },
    payoutFloorEffect: {
        'lock-at-plan-floor': '{drawdown} (or from the first payout)',
        'move-to-locked-floor':
            '{drawdown} (the first payout already does this)',
        none: '{drawdown}',
        'release-floor': '{drawdown}, back to break-even after each payout',
        'restart-trail': '{drawdown}, starts again after each payout',
    },
    segmentLabel: {
        'activation-fee': 'Activation fee',
        conclusion: 'End of the account',
        drawdown: 'Drawdown',
        'eval-breach': 'When you lose the eval',
        'eval-consistency': 'Eval consistency rule',
        'eval-contracts': 'Eval contracts',
        'eval-daily-loss-limit': 'Eval daily loss limit',
        'eval-drawdown': 'Eval drawdown',
        'eval-fee': 'Eval fee',
        'eval-time': 'Time for the eval',
        'first-payout-gate': 'Profit for the first payout',
        'funded-breach': 'When you lose the funded account',
        'funded-consistency': 'Funded consistency rule',
        'funded-contracts': 'Funded contracts',
        'funded-daily-loss-limit': 'Funded daily loss limit',
        'funded-drawdown': 'Funded drawdown',
        'instant-funded': 'Eval',
        'min-payout-request': 'Smallest payout',
        'min-trading-days': 'Minimum trading days',
        'monthly-fee': 'Monthly fee',
        'payout-buffer': 'Balance for a payout',
        'payout-cap': 'Largest payout',
        'payout-day-gate': 'Days before a payout',
        'payout-ladder': 'Payout amounts',
        'payout-profit-share': 'Limit per payout',
        'payout-split': 'Your share',
        'per-cycle-payout-gate': 'Profit since the last payout',
        'profit-target': 'Profit target',
        'qualifying-day': 'Payout day',
        'reset-fee': 'Reset fee',
    },
    segmentTerm: {
        activationFee: 'activation',
        contracts: 'contracts',
        dayGate: 'days',
        drawdown: 'drawdown',
        evalBreach: 'if lost: eval',
        evalConsistency: 'consistency rule eval',
        evalDailyLossLimit: 'daily loss eval',
        evalDrawdown: 'eval drawdown',
        evalFee: 'fee eval',
        evalTime: 'time for the eval',
        firstPayout: 'first',
        funded: 'funded',
        fundedDailyLossLimit: 'daily loss funded',
        fundedDrawdown: 'funded drawdown',
        minRequest: 'smallest payout',
        minTradingDays: 'minimum days',
        monthlyFee: 'per month',
        payoutBuffer: 'balance for a payout:',
        payoutCap: 'largest payout',
        payoutLadder: 'payout amounts',
        payoutSplit: 'your share',
        perRequestCap: 'limit per payout',
        profitTarget: 'target',
        resetFee: 'reset',
        sinceLastPayout: 'since last payout',
    },
    segmentValue: {
        aboveStart: '{amount} above the start',
        anyDayCounts: 'Any day counts',
        belowStart: '{amount} below the start',
        breakeven: 'break-even',
        closedAccount: 'Account closed; you buy a new one',
        conclusion: 'Ends {limit}',
        conclusionEither: 'Ends {first} or {second}',
        contractLimits: '{minis} mini or {micros} micro',
        cycleProfitShare: '{share} of the profit since the last payout',
        drawdown: '{amount}, {kind}',
        drawdownLockedAtProfit:
            '{drawdown}; once you are up {profit}, it stays at {floor}',
        drawdownLockedOnPayout:
            '{drawdown}; after the first payout it stays at {floor}',
        drawdownNotLocked: '{drawdown}, keeps moving',
        evalTime:
            '{tradingDays} trading days, about {calendarDays} calendar days',
        flatContracts: '{count} {unit}',
        fromPayout: 'from payout {payout}: {cap}',
        fromQualifyingDay: 'from payout day {day}: {cap}',
        fundedReset: '{terms}. Otherwise: {closed}',
        instantFunded: 'No eval',
        lifetimeDollars: 'at {amount} of payouts in total ({scope})',
        lifetimePayouts:
            'after {count, select, 1 {1 payout} other {{count} payouts}}',
        minRequestAbove: 'More than {amount}, not for the first payout',
        minRequestAtLeast: 'At least {amount}, not for the first payout',
        noFundedReset: 'Account closed, no reset',
        noLifetimeLimit: 'No limit on payouts in total',
        none: 'None',
        notRecorded: 'Not known',
        payoutBuffer: 'Balance above {balance} at the end of the day',
        payoutCapByPayout: '{steps}',
        payoutCapByQualifyingDays: '{steps}',
        payoutCapRequest: 'at most {amount} per payout',
        payoutCapShare: '{share} of all profit',
        payoutLadder: '{steps}; at least {minimum}',
        payoutLadderSteps:
            'after {count, select, 1 {1 payout} other {{count} payouts}}',
        retryCost: '{retry, select, reset {Reset} other {New account}} {fee}',
        splitFrom: '{share} (from payout {first})',
        splitOne: '{share} (payout {payout})',
        splitRange: '{share} (payouts {first} to {last})',
        tieredContractLimits:
            'Up to {minis} mini or {micros} micro, more with profit',
        tieredContracts: 'Up to {count} {unit}, more with profit',
        uncapped: 'no limit',
        unpublished: 'Not published',
        unusedTradingDays: '{days} (not used)',
        winningDay: 'A day with {amount} profit or more',
    },
} as const;
