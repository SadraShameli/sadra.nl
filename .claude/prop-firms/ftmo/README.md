# `FTMO` Plans Reference (CFD)

**Firm website:** `https://ftmo.com/en/`
**Last Verified:** `2026-12-23`
**Last Updated:** `2026-12-23`
**Source:** ftmo.com, read 2026-12-23 (list below). The futures program is a separate firm entry, `.claude/prop-firms/ftmo-futures/`.

## Overview

FTMO sells evaluations on simulated CFD accounts. Two products are modeled at 50k and 100k: the 2-Step and the 1-Step. Instant and the Swing type are not modeled. The engine model is `src/lib/prop-calculator/firms/ftmo/Ftmo.ts`. These plans are sized in money, not contracts, and only `prop bankroll farm` and `prop trades follow` run them, because no other command knows an evaluation of two phases.

## Rules

| Rule                  | 2-Step                                                          | 1-Step                                                      |
| --------------------- | --------------------------------------------------------------- | ----------------------------------------------------------- |
| Fee (euro, list)      | 345 (50k), 540 (100k)                                           | 319 (50k), 499 (100k)                                       |
| Fee refund            | with the first payout                                           | none                                                        |
| Targets               | 10%, then 5% on a fresh balance                                 | 10%                                                         |
| Trading days          | at least 4 in each phase                                        | none                                                        |
| Loss limit            | 10% of the start, static                                        | 10% below the highest balance at midnight, never locks      |
| Daily limit           | 5% of the start below the balance at midnight, open loss counts | 3%, the same way                                            |
| Consistency           | none                                                            | best day at most 50% of the total profit, also for a payout |
| Split                 | 80% (90% in the scaling plan, not modeled)                      | 90%                                                         |
| Payout                | 14 days after the first trade, then every 14                    | the same                                                    |
| After a payout        | fresh limits; the static limit is where it was                  | the trailing limit starts anew                              |
| Capital of one trader | $400,000 over all accounts, evaluations included as worded      | the same limit, shared                                      |
| Day change            | 00:00 in Prague                                                 | 00:00 in Prague                                             |

## Not in the model

- A funded standard account must be flat before a market break of more than 2 hours, and may have no order executed from 2 minutes before to 2 minutes after listed releases, stops and targets included. The trade file has to keep to both.
- The euro is fixed at 1.1136 dollars, the last close of the trade data the plan was chosen on. The ECB rate of 2026-12-23 was 1.0678.
- The offers of 439 (2-Step) and 399 (1-Step) for a first 100k account.
- From 2026-12-17 Swing accounts carry other limits for some countries, shown only at checkout.

## Bots

- Allowed: own bots and servers, copies of one's own accounts within the $400,000.
- Forbidden: "(e.g., overleveraging, overexposure, one-sided bets, account rolling)"; "opening substantially larger position sizes compared to your other simulated trades, on any of your accounts;"; opposite positions over accounts and firms; more than 2,000 server requests a day.

## Sources

| Source                      | URL                                                                           |
| --------------------------- | ----------------------------------------------------------------------------- |
| Trading objectives          | `https://ftmo.com/en/trading-objectives/`                                     |
| Comparison table            | `https://ftmo.com/en/comparison-table/`                                       |
| Prices                      | `https://ftmo.com/en/`                                                        |
| Refund                      | `https://ftmo.com/en/faq/is-the-entry-fee-refunded/`                          |
| Payouts                     | `https://ftmo.com/en/faq/how-do-i-withdraw-my-profits/`                       |
| Number of accounts          | `https://ftmo.com/en/faq/how-many-accounts-can-i-have/`                       |
| Day change                  | `https://ftmo.com/en/faq/what-are-the-account-specifications/`                |
| Forbidden trading practices | `https://ftmo.com/en/forbidden-trading-practices/`                            |
| News                        | `https://ftmo.com/en/faq/can-i-trade-news/`                                   |
| Overnight and weekend       | `https://ftmo.com/en/faq/can-i-hold-positions-overnight-or-over-the-weekend/` |
