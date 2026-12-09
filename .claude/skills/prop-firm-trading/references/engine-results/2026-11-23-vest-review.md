# Vest Markets: independent review and the corrected plan

**Question:** after an independent review of the Vest records (`2026-11-23-vest-markets.md`, `-vest-execution.md`, `-vest-plan.md`) and of a plan built on 60-point stops at 27 units, what does the corrected plan (100-point stop, 13 units, morning windows) return, and how likely is a losing six months once the accounts are treated as one correlated bet?

**Engine state:** release at `a579d15b` (Vest engine unchanged since `67c7ddfe`).

**Run:** 2026-11-23, about 11:50 to 12:10 UTC, on the Mac, `xargs -P 8`.

## Review findings that changed the plan

1. `bankroll project` gives every account slot its own random stream (`portfolioTimeline/bankrollTimeline.ts`, `purchaseCards`), and `--copy-accounts` does not change its output. A trader taking the same setups on every account makes the accounts one bet: the mean is unchanged, the spread is not. The reviewer's one-stream proxy put the chance of ending six months behind at 21.5% (35% win) and 27.2% (33.3%) against 4.7% and 9.3% from the independent runs.
2. 27 units on a 49-point stop leaves about 2.6 points between a full loss plus costs ($1,429) and the $1,500 daily limit, which closes the account on equity including open P&L.
3. Several accounts stopping together exceed the visible book (about 38 units a side, 20 levels; median fill 9.3 units, largest 51, in the last 500 trades): ten accounts at 22 to 27 units walk 5 to 19 points.
4. A stop of 40 to 47 points at 27 units risks under $1,274, so one 2R win no longer reaches the $2,500 target; at $1,080 risk value per evaluation fell about 26%.
5. At $47.47 a trade (0.036R) the break-even win rate at 1:2 is 34.5%; "33.3%" is a losing trader, and a zero-skill trader gets about 1.63x the fee, not 2x.
6. Afternoon windows (13:50, 14:50 ET) have a median 20-minute range of about 52 points; a 2R target on a 60-point stop often cannot fill before 15:55.

## Inputs (corrected plan)

- 5% target plan (`dd8-dll3-t5-95`, $1,140) and 10% target 80% plan (`dd8-dll3-t10-80`, $560), 1:2, $1,333 risk on a 100-point stop (13.3 units), one trade a day.
- `--commission 22.96`: per side 1.0 (half spread) + 0.07 x 13.3 (walk) + 0.65 (fee) = 2.58 points; market stop on losers only, x 13.3 x 2/3. That is 0.0172R a trade, a break-even win rate of 33.9% at 1:2.
- `bun run cli prop sim --firm vest --variant <v> --winrate <w> --rr 2 --risk 1333 --tpd 1 --commission 22.96 --trials 20000 --seed 42`
- Independent: `bun run cli prop bankroll project --firm vest --variant dd8-dll3-t5-95 --winrate <w> --rr 2 --risk 1333 --tpd 1 --commission 22.96 --start <6 x budget> --monthly-budget <budget> --horizon-days 126 --reinvest 1 --payout-lag-days 1 --trials 2000 --seed 42`
- One-stream proxy (fully correlated accounts): the same command with `--monthly-budget 1140 --start 6840` (one evaluation a month); its loss probability holds at any scale of identical accounts.

## Result: per evaluation

| Win rate | 5% target: pass / days to pass (p50) / monthly net per slot / return | 10% target 80%: pass / monthly net per slot / return |
| -------- | -------------------------------------------------------------------- | ---------------------------------------------------- |
| 33.3%    | 56.0% / 1 / $2,394 / 1.75x                                           | 39.7% / $1,438 / 2.16x                               |
| 34.5%    | 58.1% / 1 / $3,016 / 1.99x                                           | 42.9% / $1,822 / 2.52x                               |
| 36%      | 60.9% / 1 / $3,836 / 2.33x                                           | 47.0% / $2,403 / 3.11x                               |
| 38%      | 64.5% / 1 / $4,964 / 2.84x                                           | 52.3% / $3,181 / 3.95x                               |

## Result: six months, 5% target plan

Net per month is the P50 payouts minus P50 spend averaged over months 3 to 6; the independent runs give the expected money, the one-stream run gives the realistic chance of a losing six months.

| Win rate | $6,000 a month: net / P(behind) | $8,000: net / P(behind) | $12,000: net / P(behind) | One stream: P(behind) / path ruin / bankroll P10 of a $6,840 start |
| -------- | ------------------------------- | ----------------------- | ------------------------ | ------------------------------------------------------------------ |
| 34.5%    | $5,695 / 5.8%                   | $7,611 / 3.2%           | $10,366 / 2.4%           | 20.8% / 0.4% / $4,330                                              |
| 36%      | $7,834 / 2.4%                   | $10,096 / 1.3%          | $13,708 / 0.9%           | 16.4% / 0.3% / $4,896                                              |
| 38%      | $10,478 / 0.7%                  | $13,530 / 0.1%          | $18,952 / 0.0%           | 11.5% / 0.3% / $6,270                                              |

$5,000 a month at 36% ($30,000 start): net $6,207, P(behind) 3.4%, path ruin 0.0%.

10% target 80% plan, one stream ($560 a month, $3,360 start): P(behind) 21.9% / 17.5% / 11.9% at 34.5% / 36% / 38%.

## Reading

- The corrected sizing keeps about 10 points of room before the daily limit and costs half as much per trade (0.017R against 0.036R) as the 60-point / 27-unit version.
- $5,000 a month needs about $6,000 a month of evaluations at a 34.5% win rate (about $5,700 net) and $10,000 about $12,000 a month (about $10,400); at 36% the budgets drop to about $5,000 and $8,000.
- Because the accounts move together, budget for a 16% to 21% chance that a six-month run ends behind at 36% to 34.5%, not the 1% to 6% of the independent runs; ruin stays under 0.5% with six months of budget in reserve.
- Not modeled: Vest changing its rules, the reported terms (simulated accounts, possibly one program account), the catalog's `max_leverage` 5 (about 9.6 units at 50K), limit-entry adverse selection, order-book depth at 9:30 to 11:10 ET, and simultaneous stops across accounts.
