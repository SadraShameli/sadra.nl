# `Vest Markets` Plans Reference

**Firm website:** `https://vestmarkets.com/` (evaluation checkout at `https://next.vestmarkets.com/vest-capital/evaluation`)
**Last Verified:** `2026-11-23`
**Last Updated:** `2026-11-23`
**Source:** Vest's public price catalog and its docs, fetched 2026-11-23 (list below). The prop terms page could not be read (a browser-only app page, and the docs link to it returns "Page Not Found"), so terms items are marked third-party.

## Overview

Vest Markets runs Vest Capital, a perpetual futures prop program (USDC-margined, linear contracts) on its own exchange. Two paths lead to a Live Funded Account: an evaluation (1-Step, configurable, or a fixed 2-Step) and an Instant account. Only the $50K (Emerald) 1-Step evaluation is modeled, at seven configurations.

## Sources

| Source                            | URL                                                                          | Used for                                                                                     |
| --------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Price catalog                     | `https://api-gateway.hz.vestmarkets.com/v3/payments/catalog`                 | every price, target, drawdown, daily limit and split (772 evaluation and 5 instant products) |
| Overview                          | `https://docs.vestmarkets.com/vest-capital/overview.md`                      | account limits, API, split                                                                   |
| Account Tiers                     | `https://docs.vestmarkets.com/vest-capital/account-tiers.md`                 | older tier table (25K and under, 6% drawdown, 80/90 splits)                                  |
| Loss Limits                       | `https://docs.vestmarkets.com/vest-capital/loss-limits.md`                   | static drawdown, daily loss limit, breach                                                    |
| Claiming Profit                   | `https://docs.vestmarkets.com/vest-capital/claiming-profit.md`               | payouts                                                                                      |
| Markets                           | `https://docs.vestmarkets.com/trading/markets.md`                            | trading fees                                                                                 |
| Cross Margin & Leverage           | `https://docs.vestmarkets.com/trading/cross-margin-and-leverage.md`          | units, leverage                                                                              |
| Perpetual Contract Specifications | `https://docs.vestmarkets.com/platform/perpetual-contract-specifications.md` | linear contracts, no position limits                                                         |
| Order Types                       | `https://docs.vestmarkets.com/trading/order-types.md`                        | limit, post-only (ALO), attached TP/SL                                                       |

## Rules (quoted)

- Max drawdown: "A **fixed floor**, set once when your account is created. It never moves." "Profits don't raise it." "Calculated as a percentage of your **starting capital,** not your current balance." "If your account equity drops below the floor at any point, intraday or otherwise, the account closes immediately." "Equity falling below either applicable floor closes the account; equality alone does not breach a limit."
- Daily loss limit: "The daily reset boundary is 20:00 ET (America/New_York)." "Daily floor = reset balance × (1 − rate) + net non-trading transfers since reset." "The reset balance includes reserved collateral but **excludes unrealized PnL**." "Withdrawals lower this floor by the full amount."
- Breach: "Breaching either rule results in immediate, permanent account closure. There is no warning and no grace period. You would need to purchase a new Funded Account to trade again."
- Payouts: "Claim as often as you like. There's no cap on frequency and no cap on the amount you can claim." "**24 hours** for every claim." Split: "80% or 90% with evaluation ... or 95% flat on Instant" (docs; the catalog adds 70% and 95% on evaluation plans). "Applied flat at the point of every claim, with no further fees or deductions."
- Account limits: "Maximum 10 Live Funded Accounts per user, across both paths combined." "Maximum 100 Evaluation Phase accounts per user."
- Automation: "API trading is not currently available on any Funded Account, in the Evaluation Phase or Live."
- Fees: "Maker fees are always 0 bps (0%) across all markets and trading sessions." "Index and commodity markets carry a flat taker fee of 0.0025% (0.25 bps), in every session." "A flat taker fee of 0.01% (1 bp) applies across all other markets."
- Units: "On ES and NQ, 1 Vest unit gains or loses 1 USDC for each 1-point price move." 20 units = 1 NQ, 2 units = 1 MNQ.
- Leverage (funded max): NQ-PERP 50x, ES-PERP 75x, BTC-PERP 25x, ETH-PERP 15x, most single stocks 5x; XRP unavailable on funded accounts.
- Position limits: "No position or order size limits."
- Orders: Market, Limit, Scale; limit TIF includes "ALO is the post-only option"; TP and SL "can be set as either a **limit** or a **market** order" and attached at entry.

## Modeled plans ($50K, 1-Step, catalog prices 2026-11-23)

| Variant             | Drawdown    | Daily limit | Target        | Split | Price  |
| ------------------- | ----------- | ----------- | ------------- | ----- | ------ |
| `dd6-dll3-t10-95`   | 6% ($3,000) | 3%          | 10% ($5,000)  | 95%   | $530   |
| `dd8-dll3-t5-95`    | 8% ($4,000) | 3%          | 5% ($2,500)   | 95%   | $1,140 |
| `dd8-dll3-t10-80`   | 8%          | 3%          | 10%           | 80%   | $560   |
| `dd8-dll3-t10-95`   | 8%          | 3%          | 10%           | 95%   | $710   |
| `dd8-dll3-t15-95`   | 8%          | 3%          | 15% ($7,500)  | 95%   | $570   |
| `dd8-dll3-t20-95`   | 8%          | 3%          | 20% ($10,000) | 95%   | $440   |
| `dd8-no-dll-t10-95` | 8%          | none        | 10%           | 95%   | $1,570 |

Other 50K catalog rows at a 10% target for reference: 6% / 3% at 70/80/90% $370/$415/$498; 6% / none $690/$745/$894/$1,000; 7% / 3% $430/$490/$590/$620; 8% / 3% at 70% and 90% $490/$670; 8% / 4% $650/$740/$890/$940; 8% / 5% $840/$960/$1,150/$1,220; 8% / none $1,090/$1,240/$1,490/$1,570. 2-Step 50K $175; Instant 50K $2,000 (4% drawdown, 95%).

## Not Confirmed

- Leverage: every catalog product carries `max_leverage` 5.0000, against the docs' 50x for NQ-PERP on funded accounts.
- Prop terms (third-party quotes only): "All Accounts, including Instant Funded Accounts, are simulated"; payouts are "Program compensation"; some reviews say the terms allow one program account, against the docs' 10; opposite positions in the same market across accounts are prohibited; restricted countries (Cuba, North Korea, Iran, Russia, Syria, the Philippines, sanctioned persons).
- Whether evaluation accounts pay the same trading fees as live ones.
- The NQ-PERP spread.
