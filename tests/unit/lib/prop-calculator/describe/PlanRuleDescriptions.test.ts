import { describe, expect, it } from 'vitest';

import { formatCurrency } from '~/lib/format';
import {
    ALL_FIRMS,
    AlphaFuturesVariant,
    ApexVariant,
    dollars,
    FirmId,
    LifetimeCapScope,
    MffuVariant,
    type Plan,
    type PlanId,
    RetryKind,
    TopStepVariant,
    TradeifyVariant,
} from '~/lib/prop-calculator';
import {
    describePlanRules,
    formatPlanRuleLine,
    planConsistencyLabels,
    type PlanRuleSegment,
    PlanRuleSegmentKind,
} from '~/lib/prop-calculator/describe';
import { findFirm } from '~/lib/prop-calculator/firms';

import { ENGINE_TEXT } from '../../../../stubs/engineText';

const CLOSED_SLOT = 'Account closed; you buy a new one';

const NO_FUNDED_RESET = 'Account closed, no reset';

const NO_LIFETIME_LIMIT = 'No limit on payouts in total';

const PINNED_RULE_LINES: Readonly<Record<string, readonly string[]>> = {
    'alphafutures/advanced': [
        'target $4,000 | eval drawdown $1,750, moves up at the end of the day; once you are up $1,750, it stays at break-even | minimum days 3',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even',
        'daily loss eval None | daily loss funded None | consistency rule eval 40% | funded None',
        'contracts 5 mini or 50 micro | funded 5 mini or 50 micro',
        'fee eval $0 | activation $0 | per month $209 | reset $189',
        'your share 70% (payouts 1 to 2), 80% (payouts 3 to 4), 90% (from payout 5) | first $0 | smallest payout $1,000 | days 5 payout days | A day with $200 profit or more',
        'largest payout 50% of all profit, at most $15,000 per payout',
    ],
    'alphafutures/standard': [
        'target $3,000 | drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even | minimum days 2',
        'daily loss eval None | daily loss funded $1,000 | consistency rule eval 50% | funded 40% (exactly this share is too much, no payout after a loss)',
        'contracts 5 mini or 50 micro | funded Up to 5 mini or 50 micro, more with profit',
        'fee eval $0 | activation $0 | per month $149 | reset $129',
        'your share 70% (payouts 1 to 2), 80% (payouts 3 to 4), 90% (from payout 5) | first $0 | smallest payout $500 | days 5 payout days | A day with $200 profit or more',
        'largest payout 50% of all profit, at most $3,000 per payout',
    ],
    'alphafutures/zero': [
        'target $3,000 | drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even | minimum days 1',
        'daily loss eval $1,000 | daily loss funded $1,000 | consistency rule eval None | funded 40% (exactly this share is too much, no payout after a loss)',
        'contracts 3 mini or 30 micro | funded Up to 3 mini or 30 micro, more with profit',
        'fee eval $0 | activation $0 | per month $169 | reset $149',
        'your share 70% (payouts 1 to 2), 80% (payouts 3 to 4), 90% (from payout 5) | first $0 | smallest payout $200 | days 5 payout days | A day with $200 profit or more',
        'largest payout 50% of all profit, at most $1,500 per payout',
    ],
    'apex/eod': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $5,000, it stays at $3,000 above the start | minimum days 0 | time for the eval 21 trading days, about 30 calendar days',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start',
        'daily loss eval $1,000 | daily loss funded $1,000 to $3,000 | consistency rule eval None | funded 50%',
        'contracts 6 mini or 60 micro | funded Up to 4 mini or 40 micro, more with profit',
        'fee eval $590 | activation $90 | per month $0 | reset $590',
        'your share 100% | first $2,600 | smallest payout $500 | days 5 payout days | A day with $250 profit or more',
        'balance for a payout: Balance above $52,100 at the end of the day',
        'payout amounts $1,500, $1,500, $2,000, $2,500, $2,500, $3,000; at least $500',
    ],
    'apex/intraday': [
        'target $3,000 | eval drawdown $2,000, moves up during the day; once you are up $5,000, it stays at $3,000 above the start | minimum days 0 | time for the eval 21 trading days, about 30 calendar days',
        'funded drawdown $2,000, moves up during the day; once you are up $2,100, it stays at $100 above the start',
        'daily loss eval None | daily loss funded $1,000 to $3,000 | consistency rule eval None | funded 50%',
        'contracts 6 mini or 60 micro | funded Up to 4 mini or 40 micro, more with profit',
        'fee eval $249 | activation $59 | per month $0 | reset $249',
        'your share 100% | first $2,600 | smallest payout $500 | days 5 payout days | A day with $200 profit or more',
        'balance for a payout: Balance above $52,100 at the end of the day',
        'payout amounts $1,500, $2,000, $2,500, $2,500, $3,000, $3,000; at least $500',
    ],
    'e8futures/signature': [
        'target $3,000 | drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even | minimum days 0',
        'daily loss eval None | daily loss funded $1,000 | consistency rule eval None | funded 35%',
        'contracts 4 mini or 40 micro | funded 4 mini or 40 micro',
        'fee eval $170 | activation $0 | per month $0 | reset $170',
        'your share 80% | first $2,000 | smallest payout $125 | days None for the first payout, then 5 per payout | A day with $150 profit or more',
        'balance for a payout: Balance above $52,000 at the end of the day',
        'largest payout from payout 1: at most $1,250 per payout; from payout 3: at most $2,000 per payout',
    ],
    'e8futures/zero-max-80': [
        'target $3,000 | eval drawdown $1,500, moves up at the end of the day, keeps moving | minimum days 0',
        'funded drawdown $1,500, moves up at the end of the day; once you are up $1,500, it stays at break-even (or from the first payout)',
        'daily loss eval None | daily loss funded None | consistency rule eval 40% | funded None',
        'contracts 4 mini or 40 micro | funded Up to 5 mini or 50 micro, more with profit',
        'fee eval $328 | activation $0 | per month $0 | reset $328',
        'your share 80% | first $100 | since last payout At least $100, not for the first payout | smallest payout $100 | days None | Any day counts',
        'largest payout at most $3,000 per payout',
    ],
    'e8futures/zero-max-100': [
        'target $3,000 | eval drawdown $1,500, moves up at the end of the day, keeps moving | minimum days 0',
        'funded drawdown $1,500, moves up at the end of the day; once you are up $1,500, it stays at break-even (or from the first payout)',
        'daily loss eval None | daily loss funded None | consistency rule eval 40% | funded None',
        'contracts 4 mini or 40 micro | funded Up to 5 mini or 50 micro, more with profit',
        'fee eval $428 | activation $0 | per month $0 | reset $428',
        'your share 100% | first $100 | since last payout At least $100, not for the first payout | smallest payout $100 | days None | Any day counts',
        'largest payout at most $3,000 per payout',
    ],
    'e8futures/zero-starter-80': [
        'target $3,000 | eval drawdown $1,500, moves up at the end of the day, keeps moving | minimum days 0',
        'funded drawdown $1,500, moves up at the end of the day; once you are up $1,500, it stays at break-even (or from the first payout)',
        'daily loss eval None | daily loss funded None | consistency rule eval 40% | funded None',
        'contracts 4 mini or 40 micro | funded Up to 5 mini or 50 micro, more with profit',
        'fee eval $178 | activation $0 | per month $0 | reset $178',
        'your share 80% | first $100 | since last payout At least $100, not for the first payout | smallest payout $100 | days None | Any day counts',
        'largest payout at most $1,000 per payout',
    ],
    'e8futures/zero-starter-100': [
        'target $3,000 | eval drawdown $1,500, moves up at the end of the day, keeps moving | minimum days 0',
        'funded drawdown $1,500, moves up at the end of the day; once you are up $1,500, it stays at break-even (or from the first payout)',
        'daily loss eval None | daily loss funded None | consistency rule eval 40% | funded None',
        'contracts 4 mini or 40 micro | funded Up to 5 mini or 50 micro, more with profit',
        'fee eval $228 | activation $0 | per month $0 | reset $228',
        'your share 100% | first $100 | since last payout At least $100, not for the first payout | smallest payout $100 | days None | Any day counts',
        'largest payout at most $1,000 per payout',
    ],
    'ftmo-futures/growth': [
        'target $3,000 | drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even | minimum days 0',
        'daily loss eval None | daily loss funded $1,000 | consistency rule eval 40% | funded 40%',
        'contracts 5 mini or 50 micro | funded Up to 5 mini or 50 micro, more with profit',
        'fee eval $0 | activation $0 | per month $119 | reset $109',
        'your share 90% | first $0 | smallest payout $20 | days 4 payout days | A day with $150 profit or more',
        'largest payout 50% of all profit, at most $2,500 per payout',
        'limit per payout 200% of the profit since the last payout',
    ],
    'ftmo-futures/growth-100k': [
        'target $6,000 | drawdown $3,000, moves up at the end of the day; once you are up $3,000, it stays at break-even | minimum days 0',
        'daily loss eval None | daily loss funded $2,000 | consistency rule eval 40% | funded 40%',
        'contracts 10 mini or 100 micro | funded Up to 10 mini or 100 micro, more with profit',
        'fee eval $0 | activation $0 | per month $169 | reset $159',
        'your share 90% | first $0 | smallest payout $20 | days 4 payout days | A day with $300 profit or more',
        'largest payout 50% of all profit, at most $3,000 per payout',
        'limit per payout 200% of the profit since the last payout',
    ],
    'ftmo-futures/growth-150k': [
        'target $9,000 | drawdown $4,500, moves up at the end of the day; once you are up $4,500, it stays at break-even | minimum days 0',
        'daily loss eval None | daily loss funded $3,000 | consistency rule eval 40% | funded 40%',
        'contracts 15 mini or 150 micro | funded Up to 15 mini or 150 micro, more with profit',
        'fee eval $0 | activation $0 | per month $229 | reset $219',
        'your share 90% | first $0 | smallest payout $20 | days 4 payout days | A day with $450 profit or more',
        'largest payout 50% of all profit, at most $4,000 per payout',
        'limit per payout 200% of the profit since the last payout',
    ],
    'ftmo-futures/pro': [
        'target $3,000 | drawdown $3,000, moves up at the end of the day; once you are up $3,000, it stays at break-even | minimum days 0',
        'daily loss eval $1,000 (ends the account) | daily loss funded $1,000 (ends the account) | consistency rule eval 50% | funded 50%',
        'contracts 5 mini or 50 micro | funded Up to 5 mini or 50 micro, more with profit',
        'fee eval $0 | activation $0 | per month $139 | reset $129',
        'your share 90% | first $0 | smallest payout $20 | days 5 payout days | A day with $200 profit or more',
        'largest payout 100% of all profit, at most $5,000 per payout',
        'limit per payout 200% of the profit since the last payout',
    ],
    'ftmo-futures/pro-100k': [
        'target $6,000 | drawdown $4,500, moves up at the end of the day; once you are up $4,500, it stays at break-even | minimum days 0',
        'daily loss eval $1,500 (ends the account) | daily loss funded $1,500 (ends the account) | consistency rule eval 50% | funded 50%',
        'contracts 10 mini or 100 micro | funded Up to 10 mini or 100 micro, more with profit',
        'fee eval $0 | activation $0 | per month $199 | reset $189',
        'your share 90% | first $0 | smallest payout $20 | days 5 payout days | A day with $300 profit or more',
        'largest payout 100% of all profit, at most $6,000 per payout',
        'limit per payout 200% of the profit since the last payout',
    ],
    'ftmo-futures/pro-150k': [
        'target $9,000 | drawdown $6,000, moves up at the end of the day; once you are up $6,000, it stays at break-even | minimum days 0',
        'daily loss eval $2,000 (ends the account) | daily loss funded $2,000 (ends the account) | consistency rule eval 50% | funded 50%',
        'contracts 15 mini or 150 micro | funded Up to 15 mini or 150 micro, more with profit',
        'fee eval $0 | activation $0 | per month $269 | reset $259',
        'your share 90% | first $0 | smallest payout $20 | days 5 payout days | A day with $500 profit or more',
        'largest payout 100% of all profit, at most $8,000 per payout',
        'limit per payout 200% of the profit since the last payout',
    ],
    'fundednext/direct': [
        'No eval | drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start (or from the first payout) | minimum days 0 (not used)',
        'daily loss eval n/a | daily loss funded $1,000 | consistency rule eval n/a | funded 20%',
        'contracts n/a | funded 3 mini or 30 micro',
        'fee eval $250 | activation $0 | per month $0 | reset $0',
        'your share 90% | first $0 | smallest payout $800 | days None | Any day counts',
        'balance for a payout: Balance above $52,100 at the end of the day',
        'largest payout at most $1,200 per payout',
    ],
    'fundednext/direct-100k': [
        'No eval | drawdown $3,500, moves up at the end of the day; once you are up $3,600, it stays at $100 above the start (or from the first payout) | minimum days 0 (not used)',
        'daily loss eval n/a | daily loss funded $2,000 | consistency rule eval n/a | funded 20%',
        'contracts n/a | funded 6 mini or 60 micro',
        'fee eval $517 | activation $0 | per month $0 | reset $0',
        'your share 90% | first $0 | smallest payout $1,500 | days None | Any day counts',
        'balance for a payout: Balance above $103,600 at the end of the day',
        'largest payout at most $2,000 per payout',
    ],
    'fundednext/direct-150k': [
        'No eval | drawdown $5,000, moves up at the end of the day; once you are up $5,100, it stays at $100 above the start (or from the first payout) | minimum days 0 (not used)',
        'daily loss eval n/a | daily loss funded $3,000 | consistency rule eval n/a | funded 20%',
        'contracts n/a | funded 8 mini or 80 micro',
        'fee eval $667 | activation $0 | per month $0 | reset $0',
        'your share 90% | first $0 | smallest payout $2,000 | days None | Any day counts',
        'balance for a payout: Balance above $155,100 at the end of the day',
        'largest payout at most $2,500 per payout',
    ],
    'fundednext/flex': [
        'target $2,500 | eval drawdown $1,500, moves up at the end of the day; once you are up $1,600, it stays at $100 above the start | minimum days 0',
        'funded drawdown $1,500, moves up at the end of the day; once you are up $1,600, it stays at $100 above the start (or from the first payout)',
        'daily loss eval None | daily loss funded None | consistency rule eval 40% | funded None',
        'contracts 3 mini or 30 micro | funded 3 mini or 30 micro',
        'fee eval $142 | activation $0 | per month $0 | reset $83',
        'your share 95% | first $500 | since last payout At least $500, not for the first payout | smallest payout $250 | days 5 payout days | A day with $200 profit or more',
        'largest payout 50% of all profit, at most $1,500 per payout',
    ],
    'fundednext/flex-100k': [
        'target $5,000 | eval drawdown $2,500, moves up at the end of the day; once you are up $2,600, it stays at $100 above the start | minimum days 0',
        'funded drawdown $2,500, moves up at the end of the day; once you are up $2,600, it stays at $100 above the start (or from the first payout)',
        'daily loss eval None | daily loss funded None | consistency rule eval 40% | funded None',
        'contracts 5 mini or 50 micro | funded 5 mini or 50 micro',
        'fee eval $274 | activation $0 | per month $0 | reset $158',
        'your share 95% | first $500 | since last payout At least $500, not for the first payout | smallest payout $250 | days 5 payout days | A day with $200 profit or more',
        'largest payout 50% of all profit, at most $2,500 per payout',
    ],
    'fundednext/flex-150k': [
        'target $8,000 | eval drawdown $4,000, moves up at the end of the day; once you are up $4,100, it stays at $100 above the start | minimum days 0',
        'funded drawdown $4,000, moves up at the end of the day; once you are up $4,100, it stays at $100 above the start (or from the first payout)',
        'daily loss eval None | daily loss funded None | consistency rule eval 40% | funded None',
        'contracts 8 mini or 80 micro | funded 8 mini or 80 micro',
        'fee eval $491 | activation $0 | per month $0 | reset $285',
        'your share 95% | first $500 | since last payout At least $500, not for the first payout | smallest payout $250 | days 5 payout days | A day with $250 profit or more',
        'largest payout 50% of all profit, at most $4,000 per payout',
    ],
    'fundednext/fnl-003': [
        'No eval | drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start | minimum days 0 (not used)',
        'daily loss eval n/a | daily loss funded $1,000 | consistency rule eval n/a | funded 20%',
        'contracts n/a | funded 3 mini or 30 micro',
        'fee eval $150 | activation $0 | per month $0 | reset $0',
        'your share 90% | first $2,900 | since last payout At least $800, not for the first payout | smallest payout $800 | days 5 payout days, then none | Any day counts',
        'balance for a payout: Balance above $52,100 at the end of the day',
        'largest payout at most $1,200 per payout',
    ],
    'fundednext/legacy': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even | minimum days 0',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even (or from the first payout)',
        'daily loss eval None | daily loss funded None | consistency rule eval 40% | funded None',
        'contracts 3 mini or 30 micro | funded 5 mini or 50 micro',
        'fee eval $200 | activation $0 | per month $0 | reset $184',
        'your share 80% | first $500 | since last payout At least $500, not for the first payout | smallest payout $250 | days 5 payout days | A day with $200 profit or more',
        'largest payout from payout day 0: 50% of all profit, at most $6,000 per payout; from payout day 30: no limit',
    ],
    'fundednext/rapid-daily': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start | minimum days 0',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start (or from the first payout)',
        'daily loss eval $1,000 | daily loss funded $1,000 | consistency rule eval None | funded None',
        'contracts 4 mini or 40 micro | funded 4 mini or 40 micro',
        'fee eval $300 | activation $0 | per month $0 | reset $178',
        'your share 90% | first $500 | since last payout At least $500, not for the first payout | smallest payout $250 | days None | Any day counts',
        'balance for a payout: Balance above $52,100 at the end of the day',
        'largest payout from payout 1: at most $1,000 per payout; from payout 4: at most $1,250 per payout',
    ],
    'fundednext/rapid-daily-100k': [
        'target $5,000 | eval drawdown $2,500, moves up at the end of the day; once you are up $2,600, it stays at $100 above the start | minimum days 0',
        'funded drawdown $2,500, moves up at the end of the day; once you are up $2,600, it stays at $100 above the start (or from the first payout)',
        'daily loss eval $1,250 | daily loss funded $1,250 | consistency rule eval None | funded None',
        'contracts 6 mini or 60 micro | funded 6 mini or 60 micro',
        'fee eval $484 | activation $0 | per month $0 | reset $288',
        'your share 90% | first $500 | since last payout At least $500, not for the first payout | smallest payout $250 | days None | Any day counts',
        'balance for a payout: Balance above $102,600 at the end of the day',
        'largest payout from payout 1: at most $2,000 per payout; from payout 4: at most $2,500 per payout',
    ],
    'fundednext/rapid-pro': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start | minimum days 0',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start (or from the first payout)',
        'daily loss eval None | daily loss funded None | consistency rule eval None | funded 40%',
        'contracts 4 mini or 40 micro | funded 4 mini or 40 micro',
        'fee eval $300 | activation $0 | per month $0 | reset $173',
        'your share 90% | first $500 | since last payout At least $500, not for the first payout | smallest payout $250 | days 3 payout days | Any day counts',
        'largest payout from payout 1: at most $1,000 per payout; from payout 4: at most $1,250 per payout',
    ],
    'fundednext/rapid-pro-100k': [
        'target $5,000 | eval drawdown $2,500, moves up at the end of the day; once you are up $2,600, it stays at $100 above the start | minimum days 0',
        'funded drawdown $2,500, moves up at the end of the day; once you are up $2,600, it stays at $100 above the start (or from the first payout)',
        'daily loss eval None | daily loss funded None | consistency rule eval None | funded 40%',
        'contracts 6 mini or 60 micro | funded 6 mini or 60 micro',
        'fee eval $484 | activation $0 | per month $0 | reset $288',
        'your share 90% | first $500 | since last payout At least $500, not for the first payout | smallest payout $250 | days 3 payout days | Any day counts',
        'largest payout from payout 1: at most $2,000 per payout; from payout 4: at most $2,500 per payout',
    ],
    'fundednext/rapid-pro-dll-add-on': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start | minimum days 0',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start (or from the first payout)',
        'daily loss eval $1,000 | daily loss funded $1,000 | consistency rule eval None | funded 40%',
        'contracts 4 mini or 40 micro | funded 4 mini or 40 micro',
        'fee eval $260 | activation $0 | per month $0 | reset $133',
        'your share 90% | first $500 | since last payout At least $500, not for the first payout | smallest payout $250 | days 3 payout days | Any day counts',
        'largest payout from payout 1: at most $1,000 per payout; from payout 4: at most $1,250 per payout',
    ],
    'lucid/daily-eod': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start | minimum days 0',
        'funded drawdown $2,000, moves up during the day; once you are up $2,100, it stays at $100 above the start',
        'daily loss eval None | daily loss funded None | consistency rule eval 40% | funded None',
        'contracts 4 mini or 40 micro | funded 4 mini or 40 micro',
        'fee eval $185 | activation $0 | per month $0 | reset $135',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $500 | days None | Any day counts',
        'balance for a payout: Balance above $52,100 at the end of the day',
    ],
    'lucid/daily-eod-dll': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start | minimum days 0',
        'funded drawdown $2,000, moves up during the day; once you are up $2,100, it stays at $100 above the start',
        'daily loss eval $1,200 | daily loss funded $1,200 | consistency rule eval 40% | funded None',
        'contracts 4 mini or 40 micro | funded 4 mini or 40 micro',
        'fee eval $160 | activation $0 | per month $0 | reset $110',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $500 | days None | Any day counts',
        'balance for a payout: Balance above $52,100 at the end of the day',
    ],
    'lucid/daily-intraday': [
        'target $3,000 | drawdown $2,000, moves up during the day; once you are up $2,100, it stays at $100 above the start | minimum days 0',
        'daily loss eval None | daily loss funded None | consistency rule eval 40% | funded None',
        'contracts 4 mini or 40 micro | funded 4 mini or 40 micro',
        'fee eval $156 | activation $0 | per month $0 | reset $115',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $500 | days None | Any day counts',
        'balance for a payout: Balance above $52,100 at the end of the day',
    ],
    'lucid/daily-intraday-dll': [
        'target $3,000 | drawdown $2,000, moves up during the day; once you are up $2,100, it stays at $100 above the start | minimum days 0',
        'daily loss eval $1,200 | daily loss funded $1,200 | consistency rule eval 40% | funded None',
        'contracts 4 mini or 40 micro | funded 4 mini or 40 micro',
        'fee eval $131 | activation $0 | per month $0 | reset $90',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $500 | days None | Any day counts',
        'balance for a payout: Balance above $52,100 at the end of the day',
    ],
    'lucid/direct': [
        'No eval | drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start | minimum days 0 (not used)',
        'daily loss eval n/a | daily loss funded $1,200 until the drawdown limit stays put, then 60% of the highest profit at the end of a day | consistency rule eval n/a | funded 20%',
        'contracts n/a | funded 4 mini or 40 micro',
        'fee eval $515 | activation $0 | per month $0 | reset $515',
        'your share 90% | first $3,000 | since last payout At least $2,500, not for the first payout | smallest payout $500 | days None | Any day counts',
        'payout amounts $2,000, $2,000, $2,000, $2,500, $2,500; at least $500',
    ],
    'lucid/flex': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start | minimum days 3',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start (or from the first payout)',
        'daily loss eval None | daily loss funded None | consistency rule eval 40% | funded None',
        'contracts 4 mini or 40 micro | funded Up to 4 mini or 40 micro, more with profit',
        'fee eval $146 | activation $0 | per month $0 | reset $105',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $500 | days 5 payout days | A day with $150 profit or more',
        'largest payout at most $2,000 per payout',
        'limit per payout 50% of the profit since the last payout',
    ],
    'lucid/flex-dll': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start | minimum days 3',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start (or from the first payout)',
        'daily loss eval $1,200 | daily loss funded $1,200 | consistency rule eval 40% | funded None',
        'contracts 4 mini or 40 micro | funded Up to 4 mini or 40 micro, more with profit',
        'fee eval $131 | activation $0 | per month $0 | reset $90',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $500 | days 5 payout days | A day with $150 profit or more',
        'largest payout at most $2,000 per payout',
        'limit per payout 50% of the profit since the last payout',
    ],
    'lucid/maxx': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day, keeps moving | minimum days 5',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at $100 above the start (or from the first payout)',
        'daily loss eval None | daily loss funded None | consistency rule eval 40% | funded None',
        'contracts Not known | funded Not published',
        'fee eval $180 | activation $0 | per month $0 | reset $180',
        'your share 90% | first $0 | smallest payout $0 | days None | Any day counts',
    ],
    'lucid/pro': [
        'target $3,000 | drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start | minimum days 1',
        'daily loss eval $1,200 | daily loss funded $1,200 until the drawdown limit stays put, then 60% of the highest profit at the end of a day | consistency rule eval None | funded 40%',
        'contracts 4 mini or 40 micro | funded 4 mini or 40 micro',
        'fee eval $167 | activation $0 | per month $0 | reset $115',
        'your share 90% | first $500 | since last payout At least $500, not for the first payout | smallest payout $500 | days None | Any day counts',
        'balance for a payout: Balance above $52,100 at the end of the day',
        'payout amounts $2,000, $2,500; at least $500',
    ],
    'lucid/pro-no-dll': [
        'target $3,000 | drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start | minimum days 1',
        'daily loss eval None | daily loss funded None | consistency rule eval None | funded 40%',
        'contracts 4 mini or 40 micro | funded 4 mini or 40 micro',
        'fee eval $192 | activation $0 | per month $0 | reset $140',
        'your share 90% | first $500 | since last payout At least $500, not for the first payout | smallest payout $500 | days None | Any day counts',
        'balance for a payout: Balance above $52,100 at the end of the day',
        'payout amounts $2,000, $2,500; at least $500',
    ],
    'mffu/builder': [
        'target $3,000 | drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start | minimum days 1',
        'daily loss eval $1,000 | daily loss funded $1,000 | consistency rule eval None | funded 50%',
        'contracts 4 mini or 40 micro | funded 4 mini or 40 micro',
        'fee eval $153 | activation $0 | per month $0 | reset $153',
        'your share 80% | first $2,600 | since last payout At least $500, not for the first payout | smallest payout $500 | days 2 payout days | Any day counts',
        'payout amounts $2,000, $2,000, $2,000, $2,000, $2,000; at least $500',
    ],
    'mffu/pro': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start | minimum days 2',
        'funded drawdown $2,000, moves up at the end of the day; after the first payout it stays at $100 above the start',
        'daily loss eval None | daily loss funded None | consistency rule eval 50% | funded None',
        'contracts 3 mini or 30 micro | funded 5 mini or 5 micro',
        'fee eval $265 | activation $0 | per month $0 | reset $265',
        'your share 80% | first $2,100 | smallest payout $1,000 | days 14 calendar days from first trade, restarting at each payout',
    ],
    'mffu/rapid': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start | minimum days 2',
        'funded drawdown $2,000, moves up during the day; once you are up $2,100, it stays at $100 above the start',
        'daily loss eval None | daily loss funded None | consistency rule eval 50% | funded None',
        'contracts 5 mini or 50 micro | funded 5 mini or 50 micro',
        'fee eval $209 | activation $0 | per month $0 | reset $209',
        'your share 90% | first $2,100 | smallest payout $500 | days 1 payout day | Any day counts',
    ],
    'mffu/rapid-eod': [
        'target $3,000 | drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start | minimum days 4',
        'daily loss eval None | daily loss funded None | consistency rule eval 30% | funded None',
        'contracts 3 mini or 30 micro | funded 3 mini or 30 micro',
        'fee eval $275 | activation $0 | per month $0 | reset $275',
        'your share 90% | first $2,100 | since last payout At least $500, not for the first payout | smallest payout $500 | days 1 payout day | Any day counts',
    ],
    'mffu/signature-10k': [
        'target $1,000 | drawdown $500, fixed | minimum days 0',
        'daily loss eval None | daily loss funded None | consistency rule eval None | funded None',
        'contracts 1 mini or 10 micro | funded 1 mini or 10 micro',
        'fee eval $233 | activation $0 | per month $0 | reset $233',
        'your share 80% | first $0 | smallest payout $250 | days None | Any day counts',
    ],
    'mffu/signature-20k': [
        'target $2,000 | drawdown $1,000, fixed | minimum days 0',
        'daily loss eval None | daily loss funded None | consistency rule eval None | funded None',
        'contracts 2 mini or 20 micro | funded 2 mini or 20 micro',
        'fee eval $467 | activation $0 | per month $0 | reset $467',
        'your share 80% | first $0 | smallest payout $250 | days None | Any day counts',
    ],
    'topstep/no-fee-consistency': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even | minimum days 2',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even, back to break-even after each payout',
        'daily loss eval None | daily loss funded None | consistency rule eval 55% | funded 40%',
        'contracts 5 mini or 50 micro | funded Up to 5 mini or 50 micro, more with profit',
        'fee eval $0 | activation $0 | per month $95 | reset $95',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $125 | days 3 payout days | Any day counts',
        'largest payout 50% of all profit, at most $3,000 per payout',
    ],
    'topstep/no-fee-consistency-dll': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even | minimum days 2',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even, back to break-even after each payout',
        'daily loss eval $1,000 | daily loss funded $1,000 | consistency rule eval 55% | funded 40%',
        'contracts 5 mini or 50 micro | funded Up to 5 mini or 50 micro, more with profit',
        'fee eval $0 | activation $0 | per month $85 | reset $95',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $125 | days 3 payout days | Any day counts',
        'largest payout 50% of all profit, at most $6,000 per payout',
    ],
    'topstep/no-fee-standard': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even | minimum days 2',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even, back to break-even after each payout',
        'daily loss eval None | daily loss funded None | consistency rule eval 55% | funded None',
        'contracts 5 mini or 50 micro | funded Up to 5 mini or 50 micro, more with profit',
        'fee eval $0 | activation $0 | per month $95 | reset $95',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $125 | days 5 payout days | A day with $150 profit or more',
        'largest payout 50% of all profit, at most $2,000 per payout',
    ],
    'topstep/no-fee-standard-dll': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even | minimum days 2',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even, back to break-even after each payout',
        'daily loss eval $1,000 | daily loss funded $1,000 | consistency rule eval 55% | funded None',
        'contracts 5 mini or 50 micro | funded Up to 5 mini or 50 micro, more with profit',
        'fee eval $0 | activation $0 | per month $85 | reset $95',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $125 | days 5 payout days | A day with $150 profit or more',
        'largest payout 50% of all profit, at most $4,000 per payout',
    ],
    'topstep/pro-account': [
        'No eval | drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even | minimum days 0 (not used)',
        'daily loss eval n/a | daily loss funded $1,000 | consistency rule eval n/a | funded None',
        'contracts n/a | funded Up to 5 mini or 50 micro, more with profit',
        'fee eval $0 | activation $0 | per month $0 | reset $0',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $0 | days 5 payout days | A day with $150 profit or more',
        'largest payout at most $2,000 per payout',
    ],
    'topstep/standard-consistency': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even | minimum days 2',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even, back to break-even after each payout',
        'daily loss eval None | daily loss funded None | consistency rule eval 55% | funded 40%',
        'contracts 5 mini or 50 micro | funded Up to 5 mini or 50 micro, more with profit',
        'fee eval $0 | activation $149 | per month $49 | reset $49',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $125 | days 3 payout days | Any day counts',
        'largest payout 50% of all profit, at most $3,000 per payout',
    ],
    'topstep/standard-consistency-dll': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even | minimum days 2',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even, back to break-even after each payout',
        'daily loss eval $1,000 | daily loss funded $1,000 | consistency rule eval 55% | funded 40%',
        'contracts 5 mini or 50 micro | funded Up to 5 mini or 50 micro, more with profit',
        'fee eval $0 | activation $149 | per month $49 | reset $49',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $125 | days 3 payout days | Any day counts',
        'largest payout 50% of all profit, at most $6,000 per payout',
    ],
    'topstep/standard-standard': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even | minimum days 2',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even, back to break-even after each payout',
        'daily loss eval None | daily loss funded None | consistency rule eval 55% | funded None',
        'contracts 5 mini or 50 micro | funded Up to 5 mini or 50 micro, more with profit',
        'fee eval $0 | activation $149 | per month $49 | reset $49',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $125 | days 5 payout days | A day with $150 profit or more',
        'largest payout 50% of all profit, at most $2,000 per payout',
    ],
    'topstep/standard-standard-dll': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even | minimum days 2',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even, back to break-even after each payout',
        'daily loss eval $1,000 | daily loss funded $1,000 | consistency rule eval 55% | funded None',
        'contracts 5 mini or 50 micro | funded Up to 5 mini or 50 micro, more with profit',
        'fee eval $0 | activation $149 | per month $49 | reset $49',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $125 | days 5 payout days | A day with $150 profit or more',
        'largest payout 50% of all profit, at most $4,000 per payout',
    ],
    'tpt/': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even | minimum days 3',
        'funded drawdown $2,000, moves up during the day; once you are up $2,000, it stays at break-even',
        'daily loss eval None | daily loss funded None | consistency rule eval 50% (exactly this share is too much, if broken, the target becomes more than twice your best day) | funded None',
        'contracts 6 mini or 60 micro | funded 6 mini or 60 micro',
        'fee eval $0 | activation $130 | per month $170 | reset $99',
        'your share 80% | first $2,000 | smallest payout $0 | days None | Any day counts',
    ],
    'tradeify/growth': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day, keeps moving | minimum days 1',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start (or from the first payout)',
        'daily loss eval $1,250 | daily loss funded $1,250 to $2,000 | consistency rule eval None | funded 35%',
        'contracts 4 mini or 40 micro | funded 4 mini or 40 micro',
        'fee eval $145 | activation $0 | per month $0 | reset $95',
        'your share 90% | first $3,000 | since last payout More than $0, not for the first payout | smallest payout $500 | days 5 payout days | A day with $150 profit or more',
        'payout amounts $1,500, $2,000, $2,500, $3,000; at least $500',
    ],
    'tradeify/growth-gauntlet': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day, keeps moving | minimum days 1',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start (or from the first payout)',
        'daily loss eval $1,250 | daily loss funded $1,250 | consistency rule eval None | funded 40%',
        'contracts 4 mini or 40 micro | funded 4 mini or 40 micro',
        'fee eval $136 | activation $0 | per month $0 | reset $136',
        'your share 90% | first $3,000 | since last payout At least $3,000, not for the first payout | smallest payout $500 | days None | Any day counts',
        'largest payout at most $1,500 per payout',
    ],
    'tradeify/lightning': [
        'No eval | drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start (or from the first payout) | minimum days 0 (not used)',
        'daily loss eval n/a | daily loss funded $1,250 to $2,000 | consistency rule eval n/a | funded 20%',
        'contracts n/a | funded 4 mini or 40 micro',
        'fee eval $492 | activation $0 | per month $0 | reset $492',
        'your share 90% | first $3,000 | since last payout At least $2,000, not for the first payout | smallest payout $1,000 | days None | Any day counts',
        'payout amounts $2,000, $2,000, $2,000, $2,500; at least $1,000',
    ],
    'tradeify/select-daily': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day, keeps moving | minimum days 3',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start (or from the first payout)',
        'daily loss eval None | daily loss funded $1,000 | consistency rule eval 40% | funded None',
        'contracts 4 mini or 40 micro | funded Up to 4 mini or 40 micro, more with profit',
        'fee eval $174 | activation $0 | per month $0 | reset $119',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $250 | days None | Any day counts',
        'balance for a payout: Balance above $52,100 at the end of the day',
        'largest payout at most $1,250 per payout',
        'limit per payout 200% of the profit since the last payout',
    ],
    'tradeify/select-flex': [
        'target $3,000 | eval drawdown $2,000, moves up at the end of the day, keeps moving | minimum days 3',
        'funded drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start (or from the first payout)',
        'daily loss eval None | daily loss funded None | consistency rule eval 40% | funded None',
        'contracts 4 mini or 40 micro | funded Up to 4 mini or 40 micro, more with profit',
        'fee eval $174 | activation $0 | per month $0 | reset $119',
        'your share 90% | first $0 | since last payout More than $0, not for the first payout | smallest payout $250 | days 5 payout days | A day with $150 profit or more',
        'largest payout 50% of all profit, at most $2,500 per payout',
    ],
    'vest/dd6-dll3-t10-95': [
        'target $5,000 | drawdown $3,000, fixed | minimum days 0',
        'daily loss eval $1,500 (ends the account) | daily loss funded $1,500 (ends the account) | consistency rule eval None | funded None',
        'contracts Not known | funded Not published',
        'fee eval $530 | activation $0 | per month $0 | reset $530',
        'your share 95% | first $0 | smallest payout $0 | days None | Any day counts',
    ],
    'vest/dd8-dll3-t5-95': [
        'target $2,500 | drawdown $4,000, fixed | minimum days 0',
        'daily loss eval $1,500 (ends the account) | daily loss funded $1,500 (ends the account) | consistency rule eval None | funded None',
        'contracts Not known | funded Not published',
        'fee eval $1,140 | activation $0 | per month $0 | reset $1,140',
        'your share 95% | first $0 | smallest payout $0 | days None | Any day counts',
    ],
    'vest/dd8-dll3-t10-80': [
        'target $5,000 | drawdown $4,000, fixed | minimum days 0',
        'daily loss eval $1,500 (ends the account) | daily loss funded $1,500 (ends the account) | consistency rule eval None | funded None',
        'contracts Not known | funded Not published',
        'fee eval $560 | activation $0 | per month $0 | reset $560',
        'your share 80% | first $0 | smallest payout $0 | days None | Any day counts',
    ],
    'vest/dd8-dll3-t10-95': [
        'target $5,000 | drawdown $4,000, fixed | minimum days 0',
        'daily loss eval $1,500 (ends the account) | daily loss funded $1,500 (ends the account) | consistency rule eval None | funded None',
        'contracts Not known | funded Not published',
        'fee eval $710 | activation $0 | per month $0 | reset $710',
        'your share 95% | first $0 | smallest payout $0 | days None | Any day counts',
    ],
    'vest/dd8-dll3-t15-95': [
        'target $7,500 | drawdown $4,000, fixed | minimum days 0',
        'daily loss eval $1,500 (ends the account) | daily loss funded $1,500 (ends the account) | consistency rule eval None | funded None',
        'contracts Not known | funded Not published',
        'fee eval $570 | activation $0 | per month $0 | reset $570',
        'your share 95% | first $0 | smallest payout $0 | days None | Any day counts',
    ],
    'vest/dd8-dll3-t20-95': [
        'target $10,000 | drawdown $4,000, fixed | minimum days 0',
        'daily loss eval $1,500 (ends the account) | daily loss funded $1,500 (ends the account) | consistency rule eval None | funded None',
        'contracts Not known | funded Not published',
        'fee eval $440 | activation $0 | per month $0 | reset $440',
        'your share 95% | first $0 | smallest payout $0 | days None | Any day counts',
    ],
    'vest/dd8-no-dll-t10-95': [
        'target $5,000 | drawdown $4,000, fixed | minimum days 0',
        'daily loss eval None | daily loss funded None | consistency rule eval None | funded None',
        'contracts Not known | funded Not published',
        'fee eval $1,570 | activation $0 | per month $0 | reset $1,570',
        'your share 95% | first $0 | smallest payout $0 | days None | Any day counts',
    ],
};

const PINNED_ON_BREACH_LINES: Readonly<Record<string, string>> = {
    'alphafutures/advanced': `if lost: eval Reset $189 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'alphafutures/standard': `if lost: eval Reset $129 | funded Qualified Reset: $599 each, at most 2 per account, only before the first payout, within 7 days. Otherwise: Account closed; you buy a new one | ${NO_LIFETIME_LIMIT}`,
    'alphafutures/zero': `if lost: eval Reset $149 | funded Qualified Reset: $499 each, at most 2 per account, only before the first payout, within 7 days. Otherwise: Account closed; you buy a new one | ${NO_LIFETIME_LIMIT}`,
    'apex/eod': `if lost: eval New account $590 | funded ${NO_FUNDED_RESET} | Ends after 6 payouts`,
    'apex/intraday': `if lost: eval New account $249 | funded ${NO_FUNDED_RESET} | Ends after 6 payouts`,
    'e8futures/signature': `if lost: eval Reset $170 | funded ${NO_FUNDED_RESET} | Ends after 4 payouts`,
    'e8futures/zero-max-80': `if lost: eval Reset $328 | funded ${NO_FUNDED_RESET} | Ends after 4 payouts`,
    'e8futures/zero-max-100': `if lost: eval Reset $428 | funded ${NO_FUNDED_RESET} | Ends after 4 payouts`,
    'e8futures/zero-starter-80': `if lost: eval Reset $178 | funded ${NO_FUNDED_RESET} | Ends after 4 payouts`,
    'e8futures/zero-starter-100': `if lost: eval Reset $228 | funded ${NO_FUNDED_RESET} | Ends after 4 payouts`,
    'ftmo-futures/growth': `if lost: eval Reset $109 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'ftmo-futures/growth-100k': `if lost: eval Reset $159 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'ftmo-futures/growth-150k': `if lost: eval Reset $219 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'ftmo-futures/pro': `if lost: eval Reset $129 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'ftmo-futures/pro-100k': `if lost: eval Reset $189 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'ftmo-futures/pro-150k': `if lost: eval Reset $259 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'fundednext/direct': `if lost: eval n/a | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'fundednext/direct-100k': `if lost: eval n/a | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'fundednext/direct-150k': `if lost: eval n/a | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'fundednext/flex': `if lost: eval Reset $83 | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'fundednext/flex-100k': `if lost: eval Reset $158 | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'fundednext/flex-150k': `if lost: eval Reset $285 | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'fundednext/fnl-003': `if lost: eval n/a | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'fundednext/legacy': `if lost: eval Reset $184 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'fundednext/rapid-daily': `if lost: eval Reset $178 | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'fundednext/rapid-daily-100k': `if lost: eval Reset $288 | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'fundednext/rapid-pro': `if lost: eval Reset $173 | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'fundednext/rapid-pro-100k': `if lost: eval Reset $288 | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'fundednext/rapid-pro-dll-add-on': `if lost: eval Reset $133 | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'lucid/daily-eod': `if lost: eval Reset $135 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'lucid/daily-eod-dll': `if lost: eval Reset $110 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'lucid/daily-intraday': `if lost: eval Reset $115 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'lucid/daily-intraday-dll': `if lost: eval Reset $90 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'lucid/direct': `if lost: eval n/a | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'lucid/flex': `if lost: eval Reset $105 | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'lucid/flex-dll': `if lost: eval Reset $90 | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'lucid/maxx': `if lost: eval Reset $180 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'lucid/pro': `if lost: eval Reset $115 | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'lucid/pro-no-dll': `if lost: eval Reset $140 | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'mffu/builder': `if lost: eval New account $153 | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'mffu/pro': `if lost: eval Reset $265 | funded ${NO_FUNDED_RESET} | Ends at $100,000 of payouts in total (for all your Pro accounts together)`,
    'mffu/rapid': `if lost: eval New account $209 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'mffu/rapid-eod': `if lost: eval Reset $275 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'mffu/signature-10k': `if lost: eval New account $233 | funded ${NO_FUNDED_RESET} | Ends after 5 payouts or at $4,000 of payouts in total (per account)`,
    'mffu/signature-20k': `if lost: eval New account $467 | funded ${NO_FUNDED_RESET} | Ends after 5 payouts or at $4,000 of payouts in total (per account)`,
    'topstep/no-fee-consistency': `if lost: eval Reset $95 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'topstep/no-fee-consistency-dll': `if lost: eval New account $85 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'topstep/no-fee-standard': `if lost: eval Reset $95 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'topstep/no-fee-standard-dll': `if lost: eval New account $85 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'topstep/pro-account': `if lost: eval n/a | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'topstep/standard-consistency': `if lost: eval Reset $49 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'topstep/standard-consistency-dll': `if lost: eval Reset $49 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'topstep/standard-standard': `if lost: eval Reset $49 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'topstep/standard-standard-dll': `if lost: eval Reset $49 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'tpt/': `if lost: eval Reset $99 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'tradeify/growth': `if lost: eval Reset $95 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'tradeify/growth-gauntlet': `if lost: eval New account $136 | funded ${NO_FUNDED_RESET} | Ends after 5 payouts`,
    'tradeify/lightning': `if lost: eval n/a | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'tradeify/select-daily': `if lost: eval Reset $119 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'tradeify/select-flex': `if lost: eval Reset $119 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'vest/dd6-dll3-t10-95': `if lost: eval New account $530 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'vest/dd8-dll3-t5-95': `if lost: eval New account $1,140 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'vest/dd8-dll3-t10-80': `if lost: eval New account $560 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'vest/dd8-dll3-t10-95': `if lost: eval New account $710 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'vest/dd8-dll3-t15-95': `if lost: eval New account $570 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'vest/dd8-dll3-t20-95': `if lost: eval New account $440 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
    'vest/dd8-no-dll-t10-95': `if lost: eval New account $1,570 | funded ${NO_FUNDED_RESET} | ${NO_LIFETIME_LIMIT}`,
};

function byText(a: string, b: string): number {
    return a.localeCompare(b);
}

function perCycleSegment(plan: Plan): PlanRuleSegment | undefined {
    return describePlanRules(ENGINE_TEXT, plan)
        .flat()
        .find(
            (segment) =>
                segment.kind === PlanRuleSegmentKind.PerCyclePayoutGate,
        );
}

function planFor(planId: PlanId): Plan {
    const plan = findFirm(planId.firm)?.findPlan(planId);
    if (!plan) throw new Error(`plan not found: ${JSON.stringify(planId)}`);
    return plan;
}

function planKey(plan: Plan): string {
    const key = `${plan.id.firm}/${'variant' in plan.id ? plan.id.variant : ''}`;
    return plan.id.accountSize === 50_000
        ? key
        : `${key}-${plan.id.accountSize / 1000}k`;
}

function registryPlans(): Plan[] {
    return ALL_FIRMS.flatMap((firm) => [...firm.plans]);
}

function renderedLines(plan: Plan): string[] {
    return describePlanRules(ENGINE_TEXT, plan).map((line) =>
        formatPlanRuleLine(line),
    );
}

function segmentOf(plan: Plan, kind: PlanRuleSegmentKind): PlanRuleSegment {
    const segment = describePlanRules(ENGINE_TEXT, plan)
        .flat()
        .find((candidate) => candidate.kind === kind);
    if (segment === undefined) throw new Error(`no ${kind} segment`);
    return segment;
}

const apexEod = planFor({
    accountSize: 50_000,
    firm: FirmId.Apex,
    variant: ApexVariant.Eod,
});
const mffPro = planFor({
    accountSize: 50_000,
    firm: FirmId.Mffu,
    variant: MffuVariant.Pro,
});
const tpt = planFor({ accountSize: 50_000, firm: FirmId.Tpt });

describe('describePlanRules renders the pinned `prop plans` rule lines (PD-31)', () => {
    it('pins every registry plan and nothing else', () => {
        const keys = registryPlans().map(planKey).toSorted(byText);
        expect(keys).toEqual(Object.keys(PINNED_RULE_LINES).toSorted(byText));
        expect(keys).toEqual(
            Object.keys(PINNED_ON_BREACH_LINES).toSorted(byText),
        );
    });

    it.each(Object.keys(PINNED_RULE_LINES))(
        'renders %s line for line, the on-breach line last',
        (key) => {
            const plan = registryPlans().find(
                (candidate) => planKey(candidate) === key,
            );
            expect(plan).toBeDefined();
            if (plan === undefined) return;
            expect(renderedLines(plan)).toEqual([
                ...(PINNED_RULE_LINES[key] ?? []),
                PINNED_ON_BREACH_LINES[key],
            ]);
        },
    );

    it('gives each segment kind at most once per plan and a web label for every kind', () => {
        for (const plan of registryPlans()) {
            const kinds = describePlanRules(ENGINE_TEXT, plan)
                .flat()
                .map((segment) => segment.kind);
            expect(new Set(kinds).size, planKey(plan)).toBe(kinds.length);
        }
        for (const kind of Object.values(PlanRuleSegmentKind)) {
            expect(
                ENGINE_TEXT.t(`describe.segmentLabel.${kind}`).length,
                kind,
            ).toBeGreaterThan(0);
        }
    });

    it('joins a segment term and value with a space and segments with a bar', () => {
        expect(
            formatPlanRuleLine([
                {
                    kind: PlanRuleSegmentKind.ProfitTarget,
                    term: 'target',
                    value: '$3,000',
                },
                {
                    kind: PlanRuleSegmentKind.QualifyingDay,
                    term: null,
                    value: 'Any day counts',
                },
            ]),
        ).toBe('target $3,000 | Any day counts');
    });
});

describe('describePlanRules: on breach (F-V30)', () => {
    it('names the eval retry the engine charges, the funded outcome and the conclusion rule on Apex EOD', () => {
        expect(renderedLines(apexEod).at(-1)).toBe(
            PINNED_ON_BREACH_LINES['apex/eod'],
        );
    });

    it('prints the MFF Pro lifetime dollar cap and the TPT open-ended account', () => {
        expect(renderedLines(mffPro).at(-1)).toBe(
            PINNED_ON_BREACH_LINES['mffu/pro'],
        );
        expect(renderedLines(tpt).at(-1)).toBe(PINNED_ON_BREACH_LINES['tpt/']);
    });

    it('states the cap scope on a per-user cap (PT-12h, F-110 REV-10)', () => {
        expect(segmentOf(mffPro, PlanRuleSegmentKind.Conclusion).value).toBe(
            'Ends at $100,000 of payouts in total (for all your Pro accounts together)',
        );
    });

    it('states the cap scope on a per-account cap', () => {
        const plan = mffPro.withOverrides({
            lifetimeDollarCapScope: LifetimeCapScope.PerAccount,
        });
        expect(segmentOf(plan, PlanRuleSegmentKind.Conclusion).value).toBe(
            'Ends at $100,000 of payouts in total (per account)',
        );
    });

    it('states the cap scope as not stated by the firm when unconfirmed', () => {
        const plan = mffPro.withOverrides({
            lifetimeDollarCapScope: LifetimeCapScope.Unconfirmed,
        });
        expect(segmentOf(plan, PlanRuleSegmentKind.Conclusion).value).toBe(
            'Ends at $100,000 of payouts in total (the firm does not say whether this counts per account)',
        );
    });

    it('defaults a dollar cap with no declared scope to not stated by the firm', () => {
        const plan = apexEod.withOverrides({
            maxLifetimePayoutDollars: dollars(100_000),
            maxLifetimePayouts: undefined,
            payoutLadder: undefined,
        });
        expect(segmentOf(plan, PlanRuleSegmentKind.Conclusion).value).toBe(
            'Ends at $100,000 of payouts in total (the firm does not say whether this counts per account)',
        );
    });

    it('title-cases a multi-word kebab variant using the firm’s own acronym (PT-12h review)', () => {
        const plan = mffPro.withOverrides({
            id: {
                accountSize: 50_000,
                firm: FirmId.Mffu,
                variant: MffuVariant.RapidEod,
            },
        });
        expect(segmentOf(plan, PlanRuleSegmentKind.Conclusion).value).toBe(
            'Ends at $100,000 of payouts in total (for all your Rapid EOD accounts together)',
        );
    });

    it('prints the Alpha Futures Standard Qualified Reset terms before the closed-account fallback', () => {
        const plan = planFor({
            accountSize: 50_000,
            firm: FirmId.AlphaFutures,
            variant: AlphaFuturesVariant.Standard,
        });
        expect(segmentOf(plan, PlanRuleSegmentKind.FundedBreach).value).toBe(
            `Qualified Reset: $599 each, at most 2 per account, only before the first payout, within 7 days. Otherwise: ${CLOSED_SLOT}`,
        );
    });

    it('prints no eval retry on an instant-funded plan', () => {
        const plan = planFor({
            accountSize: 50_000,
            firm: FirmId.Tradeify,
            variant: TradeifyVariant.Lightning,
        });
        expect(segmentOf(plan, PlanRuleSegmentKind.EvalBreach)).toEqual({
            kind: PlanRuleSegmentKind.EvalBreach,
            term: 'if lost: eval',
            value: 'n/a',
        });
    });

    it('prices a forced rebuy with its first month, as the engine charges it', () => {
        const rebuy = tpt.withOverrides({
            fees: { ...tpt.fees, retry: RetryKind.Rebuy },
        });
        expect(segmentOf(rebuy, PlanRuleSegmentKind.EvalBreach).value).toBe(
            'New account $170',
        );
    });

    it('concludes after an uncapped payout ladder and not after a capped one', () => {
        const ladder = {
            minRequestAmount: dollars(500),
            steps: [1000, 1500, 2000],
        };
        expect(
            segmentOf(
                apexEod.withOverrides({
                    maxLifetimePayouts: undefined,
                    payoutLadder: ladder,
                }),
                PlanRuleSegmentKind.Conclusion,
            ).value,
        ).toBe('Ends after 3 payouts');
        expect(
            segmentOf(
                apexEod.withOverrides({
                    maxLifetimePayouts: undefined,
                    payoutLadder: { ...ladder, capsAtLastStep: true },
                }),
                PlanRuleSegmentKind.Conclusion,
            ).value,
        ).toBe(NO_LIFETIME_LIMIT);
    });

    it('prints both a payout count and a dollar cap when a plan has both', () => {
        expect(
            segmentOf(
                mffPro.withOverrides({ maxLifetimePayouts: 5 }),
                PlanRuleSegmentKind.Conclusion,
            ).value,
        ).toBe(
            'Ends after 5 payouts or at $100,000 of payouts in total (for all your Pro accounts together)',
        );
    });

    it('prints the uncapped ladder beside a dollar cap, as the engine ends the account at either', () => {
        const plan = mffPro.withOverrides({
            payoutLadder: {
                minRequestAmount: dollars(500),
                steps: [1000, 1500, 2000],
            },
        });
        expect(plan.isAccountConcluded(3, 0)).toBe(true);
        expect(plan.isAccountConcluded(0, 100_000)).toBe(true);
        expect(plan.isAccountConcluded(2, 99_999)).toBe(false);
        expect(segmentOf(plan, PlanRuleSegmentKind.Conclusion).value).toBe(
            'Ends after 3 payouts or at $100,000 of payouts in total (for all your Pro accounts together)',
        );
    });

    it.each([
        {
            expected:
                'Ends at $100,000 of payouts in total (for all your Pro accounts together)',
            name: 'a dollar cap alone',
            plan: mffPro,
        },
        {
            expected: 'Ends after 6 payouts',
            name: 'a payout count alone',
            plan: apexEod,
        },
        {
            expected:
                'Ends after 2 payouts or at $100,000 of payouts in total (for all your Pro accounts together)',
            name: 'a payout count beyond the end of an uncapped ladder, with a dollar cap',
            plan: mffPro.withOverrides({
                maxLifetimePayouts: 4,
                payoutLadder: {
                    minRequestAmount: dollars(500),
                    steps: [1000, 1500],
                },
            }),
        },
        {
            expected: 'Ends after 2 payouts',
            name: 'a payout count that ends an uncapped ladder early',
            plan: apexEod.withOverrides({
                maxLifetimePayouts: 2,
                payoutLadder: {
                    minRequestAmount: dollars(500),
                    steps: [1000, 1500, 2000],
                },
            }),
        },
        {
            expected: 'Ends after 2 payouts',
            name: 'an uncapped ladder alone',
            plan: apexEod.withOverrides({
                maxLifetimePayouts: undefined,
                payoutLadder: {
                    minRequestAmount: dollars(500),
                    steps: [1000, 1500],
                },
            }),
        },
        {
            expected: NO_LIFETIME_LIMIT,
            name: 'no cap and a capped ladder',
            plan: apexEod.withOverrides({
                maxLifetimePayouts: undefined,
                payoutLadder: {
                    capsAtLastStep: true,
                    minRequestAmount: dollars(500),
                    steps: [1000, 1500],
                },
            }),
        },
    ])(
        'names exactly the limits isAccountConcluded enforces: $name',
        ({ expected, plan }) => {
            const ladder = plan.payoutLadder;
            const ladderLimit =
                ladder === null || ladder.capsAtLastStep === true
                    ? null
                    : ladder.steps.length;
            const countLimit =
                ladderLimit === null || plan.maxLifetimePayouts === null
                    ? (plan.maxLifetimePayouts ?? ladderLimit)
                    : Math.min(plan.maxLifetimePayouts, ladderLimit);
            const dollarLimit = plan.maxLifetimePayoutDollars;
            const text = segmentOf(plan, PlanRuleSegmentKind.Conclusion).value;
            expect(text).toBe(expected);
            expect(plan.isAccountConcluded(1000, 0)).toBe(countLimit !== null);
            expect(plan.isAccountConcluded(0, 1e9)).toBe(dollarLimit !== null);
            if (countLimit !== null) {
                expect(plan.isAccountConcluded(countLimit, 0)).toBe(true);
                expect(plan.isAccountConcluded(countLimit - 1, 0)).toBe(false);
                expect(text).toContain(String(countLimit));
            }
            if (dollarLimit === null) return;
            expect(plan.isAccountConcluded(0, dollarLimit)).toBe(true);
            expect(plan.isAccountConcluded(0, dollarLimit - 1)).toBe(false);
            expect(text).toContain(formatCurrency(dollarLimit));
        },
    );
});

describe('planConsistencyLabels (shared by the CLI and the web badge)', () => {
    it('reads the eval and funded rules from the phase accessors', () => {
        expect(
            planConsistencyLabels(
                ENGINE_TEXT,
                planFor({
                    accountSize: 50_000,
                    firm: FirmId.AlphaFutures,
                    variant: AlphaFuturesVariant.Standard,
                }),
            ),
        ).toEqual({
            eval: '50%',
            funded: '40% (exactly this share is too much, no payout after a loss)',
        });
    });

    it('has no eval label on an instant-funded plan or a plan without a rule', () => {
        expect(
            planConsistencyLabels(
                ENGINE_TEXT,
                planFor({
                    accountSize: 50_000,
                    firm: FirmId.Tradeify,
                    variant: TradeifyVariant.Lightning,
                }),
            ),
        ).toEqual({ eval: null, funded: '20%' });
        expect(planConsistencyLabels(ENGINE_TEXT, apexEod)).toEqual({
            eval: null,
            funded: '50%',
        });
    });
});

describe('the per-cycle payout gate wording', () => {
    it('reads the TopStep $50K Standard XFA cent gate as net profit since the last payout above $0, waived on the first payout', () => {
        const plan = planFor({
            accountSize: 50_000,
            firm: FirmId.TopStep,
            variant: TopStepVariant.StandardStandard,
        });
        expect(
            ENGINE_TEXT.t(
                `describe.segmentLabel.${PlanRuleSegmentKind.PerCyclePayoutGate}`,
            ),
        ).toBe('Profit since the last payout');
        expect(perCycleSegment(plan)?.value).toBe(
            'More than $0, not for the first payout',
        );
    });

    it('reads a dollar gate as at least that amount since the last payout, waived on the first payout', () => {
        const plan = planFor({
            accountSize: 50_000,
            firm: FirmId.TopStep,
            variant: TopStepVariant.StandardStandard,
        }).withOverrides({ minPayoutProfitPerCycle: dollars(1500) });
        expect(perCycleSegment(plan)?.value).toBe(
            'At least $1,500, not for the first payout',
        );
    });
});
