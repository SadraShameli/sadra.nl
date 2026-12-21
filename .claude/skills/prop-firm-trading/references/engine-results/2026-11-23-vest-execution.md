# Vest Markets at measured execution costs

**Question:** the first Vest run (`2026-11-23-vest-markets.md`) sized 89 NQ-PERP units on a 15-point stop. What does a 50K evaluation return, and what does a $15,000 bankroll do, once the trade size fits Vest's measured order book and the fees, spread and walk are priced from it? And what does the JJ Simon copy earn at those costs?

**Engine state:** release at `83f43f6e` (Vest merged in #32, engine unchanged since `67c7ddfe`).

**Run:** 2026-11-23, about 09:45 to 10:05 UTC, on the Mac, `xargs -P 8`.

## Cost inputs (measured, not engine)

- Vest public API `https://server-prod.hz.vestmarkets.com/v2`: `exchangeInfo` lists `NDX-USD-PERP` (display `NQ-PERP`) with `fundedInitMarginRatio` 0.02 (50x) and `takerFee` "0"; the docs say 0.25 bps, which is kept here.
- `depth` (20 levels returned whatever the limit), 08:45 UTC Monday, outside US hours: spread 1.75 to 2.25 points, about 2 units per level, 37.6 units visible per side. Walk from the best price: 0.69 points for 9 units, 1.39 for 20; 89 units exceed the visible book.
- Cost per market side at about 9 to 13 units: 1.0 (half spread) + 0.69 (walk) + 0.65 (fee) = 2.34 points.
- Wide-stop plan: 100-point stop, $1,333 risk (13.3 units), 1:2. `--commission` per trade: limit entry and limit target with a market stop, 2.34 x 13.33 x 2/3 = $20.79; market entry as well, 2.34 x 13.33 x 5/3 = $51.99. Same rule at $1,000 and $1,200 risk ($15.60 / $39.00, $18.72 / $46.80).
- JJ copy: TradingBot `research/prop-farm/jj_v2.py --rr <x>` on Vantage NAS100 M1 (2023-01 to 2026-11, 0.8-point spread inside), each trade re-priced at the Vest cost over its own stop (extra = 2.34 + 2.34 on losers - 0.8): -0.162R at 1:2, -0.171R at 1:1.5. Fed to the engine as `--winrate` (1 + e) / (1 + rr) with `--commission 0`: 0.2793 at 1:2, 0.3316 at 1:1.5.

## Commands

- `bun run cli prop sim --firm vest --variant <dd8-dll3-t10-95|dd8-dll3-t10-80> --winrate <w> --rr <rr> --risk <r> --tpd 1 --commission <c> --trials 20000 --seed <42|7>`
- `bun run cli prop bankroll project --firm vest --variant <v> --winrate <w> --rr 2 --risk 1333 --tpd 1 --commission <c> --start 15000 --horizon-days 126 --reinvest 1 --payout-lag-days 1 --trials 2000 --seed 42`

## Result: per evaluation (sim), seeds 42 / 7

| Case                       | Plan | Eval pass     | Payout per funded | Net per attempt | Monthly net per slot | Return        |
| -------------------------- | ---- | ------------- | ----------------- | --------------- | -------------------- | ------------- |
| Wide, limit, $1,333        | 95%  | 39.8% / 40.7% | $3,631 / $3,656   | $736 / $779     | $1,633 / $1,732      | 2.04x / 2.10x |
| Wide, market entry, $1,333 | 95%  | 37.3% / 38.2% | $3,450 / $3,499   | $577 / $626     | $1,280 / $1,383      | 1.81x / 1.88x |
| Wide, limit, $1,200        | 95%  | 37.6% / 37.9% | $3,579 / $3,652   | $635 / $675     | $1,030 / $1,097      | 1.89x / 1.95x |
| Wide, limit, $1,000        | 95%  | 38.2% / 37.9% | $3,573 / $3,684   | $654 / $687     | $820 / $858          | 1.92x / 1.97x |
| JJ at Vest cost, 1:2       | 95%  | 27.3% / 27.8% | $2,536 / $2,556   | -$18 / $1       | -$41 / $1            | 0.97x / 1.00x |
| JJ at Vest cost, 1:1.5     | 95%  | 21.8% / 22.1% | $2,288 / $2,314   | -$212 / -$198   | -$409 / -$381        | 0.70x / 0.72x |
| Wide, limit, $1,333        | 80%  | 39.8% / 40.7% | $3,057 / $3,079   | $657 / $694     | $1,459 / $1,542      | 2.17x / 2.24x |
| Wide, market entry, $1,333 | 80%  | 37.3% / 38.2% | $2,905 / $2,946   | $524 / $565     | $1,162 / $1,249      | 1.94x / 2.01x |
| Wide, limit, $1,200        | 80%  | 37.6% / 37.9% | $3,014 / $3,076   | $573 / $606     | $929 / $985          | 2.02x / 2.08x |
| Wide, limit, $1,000        | 80%  | 38.2% / 37.9% | $3,009 / $3,102   | $588 / $616     | $738 / $770          | 2.05x / 2.10x |
| JJ at Vest cost, 1:2       | 80%  | 27.3% / 27.8% | $2,135 / $2,152   | $23 / $38       | $51 / $87            | 1.04x / 1.07x |
| JJ at Vest cost, 1:1.5     | 80%  | 21.8% / 22.1% | $1,927 / $1,948   | -$141 / -$129   | -$272 / -$248        | 0.75x / 0.77x |

$1,000 and $1,200 do worse because at 1:2 two wins reach the $5,000 target only from $1,250 of risk.

## Result: $15,000 bankroll, 126 trading days, seed 42

A card is one account slot that re-buys evaluations until one passes and then runs the funded account (`portfolioTimeline/bankrollTimeline.ts`, `purchaseCards`), so spend divided by the evaluation fee exceeds the card count. Cards count against the plan's 10-account cap whether in evaluation or funded; Vest allows 100 evaluations beside the 10 funded accounts, so these are lower bounds.

| Case                      | Cards (P50) | Spend (P50) | Payouts (P50) | Monthly payouts / spend, months 2 to 6 | Bankroll P10 / P50 / P90      | Path ruin | P(final net < 0) |
| ------------------------- | ----------- | ----------- | ------------- | -------------------------------------- | ----------------------------- | --------- | ---------------- |
| 95%, wide, limit          | 60          | $97,492     | $186,136      | about $32,500 / $15,700                | $52,667 / $102,494 / $150,083 | 4.8%      | 5.1%             |
| 80%, wide, limit          | 60          | $77,282     | $157,438      | about $27,500 / $12,400                | $57,853 / $94,914 / $133,962  | 0.8%      | 0.9%             |
| 80%, wide, market entry   | 57          | $77,093     | $139,635      | about $24,400 / $12,400                | $41,943 / $77,746 / $115,480  | 2.1%      | 2.6%             |
| 95%, wide, market entry   | 57          | $97,079     | $164,160      | about $28,700 / $15,600                | $25,865 / $81,471 / $127,655  | 7.8%      | 8.7%             |
| 95%, JJ at Vest cost, 1:2 | 37          | $60,586     | $45,589       | falls to $0 by month 5                 | $2 / $12 / $37,730            | 60.6%     | 73.5%            |

## Reading

- With the trade sized to the visible book (a 100-point stop, about 13 units), zero edge returns about 2.1x the fee on the 95% plan and 2.2x on the 80% plan with limit entries, and about 1.85x / 2.0x with market entries.
- The 80% plan has the lower ruin (0.8%) and about the same monthly net as the 95% plan, about $15,000 a month on a $15,000 bankroll, inside the over-strict 10-slot cap.
- The JJ copy at Vest's measured costs is break-even at best per evaluation and ruins most bankrolls; its 12.5 to 50-point stops make the spread and walk 0.12R a trade.
- Not settled by these runs: limit-entry fill quality (a resting entry fills on every loser and can miss winners), depth at the 9:30 ET open, whether evaluations pay fees, the prop terms.
