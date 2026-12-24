# `E8 Markets` Plans Reference (CFD)

**Firm website:** `https://e8markets.com/`
**Last Verified:** `2026-12-23`
**Last Updated:** `2026-12-23`
**Source:** help.e8markets.com, read 2026-12-23 (list below). The futures plans are a separate firm entry, `.claude/prop-firms/e8futures/`.

## Overview

E8 Markets sells evaluations on simulated CFD accounts. Only E8 Classic is modeled, at 25k and 50k, with the 2% daily limit (`classic-dll`) and without (`classic`). E8 One and E8 Pro are not modeled: their payout and daily profit rules differ and their prices were seen only in search text. The engine model is `src/lib/prop-calculator/firms/e8markets/E8Markets.ts`. These plans are sized in money and only `prop bankroll farm` and `prop trades follow` run them.

## Rules of Classic

| Rule            | With daily limit                                                                    | Without        |
| --------------- | ----------------------------------------------------------------------------------- | -------------- |
| Fee (dollars)   | 229 (25k), 449 (50k)                                                                | 319, 629       |
| Fee refund      | none                                                                                | none           |
| Target          | 8%                                                                                  | 8%             |
| Loss limit      | 4% of the start, static                                                             | the same       |
| Daily limit     | 2%, from the higher of balance and equity at the start of the day, ends the account | none           |
| Consistency     | none                                                                                | none           |
| Split           | 80% (90% at checkout, not modeled)                                                  | the same       |
| Payout          | any day, from $100, no cap                                                          | the same       |
| Funded accounts | $100,000 of Classic for one household; evaluations not limited                      | the same limit |
| Inactivity      | closed after 60 days                                                                | the same       |

## Not in the model

- The hour at which the day starts is not written. The model uses 17:00 in New York, the day change of an MT5 server.
- The daily limit is measured from the balance only. After a night with an open profit the firm's limit is nearer than the model's.
- On a funded account 40% of the profit made in the news window counts. The trade file has to carry it.
- The code E8 always works, but its size is not on the page. The code SANTA (18 to 31 December 2026) was seen in search text only.

## Bots

- Allowed: any own expert advisor, copies over one's own accounts.
- Forbidden: opposite positions over accounts.
- Unclear: "Risking your entire daily drawdown on a single trade for E8 One accounts is not permitted" names E8 One only, but the general policy lets the firm withhold payouts when it sees no consistent strategy. Servers are not mentioned.

## Sources

| Source             | URL                                                                                                                               |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| E8 Classic         | `https://help.e8markets.com/en/articles/18310577-e8-classic-v-2`                                                                  |
| Product overview   | `https://help.e8markets.com/en/articles/13106558-all-product-overviews-e8-one-vs-e8-zero-vs-e8-pro-vs-e8-signature-vs-e8-classic` |
| Number of accounts | `https://help.e8markets.com/en/articles/5515039-how-many-accounts-can-i-apply-for-at-once`                                        |
| Payouts            | `https://help.e8markets.com/en/articles/15272556-everything-about-payouts-when-how-how-fast`                                      |
| Trading policies   | `https://help.e8markets.com/en/articles/6929927-trading-policies-and-prohibited-trading-strategies`                               |
| Refunds            | `https://help.e8markets.com/en/articles/8811411-refund-policy`                                                                    |
