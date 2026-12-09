# Vest Markets 50K 1-Step, zero edge and the JJ copy edge

**Question:** on Vest Markets (static drawdown, uncapped claims, 10 funded accounts), what does an evaluation return per dollar of fee at zero edge, and at the -0.054R measured for the JJ Simon copy in TradingBot's `research/prop-farm` (`plan.md` 5.7), with and without trading fees? Which of the seven modeled plans pays best, and what does a $15,000 bankroll do over six months?

**Engine state:** commit `67c7ddfe` (Vest added). The runs were made on the working tree just before that commit; the only later change to `src` was formatting by prettier and eslint, so the engine behaviour is the same.

**Run:** 2026-11-23 on the Mac, every command fanned out with `xargs -P 8`.

## Inputs

- Sizing: flat risk of one third of the drawdown ($1,333 on 8%, $1,000 on 6%), 1:1, one trade a day (`--tpd 1`, default `--stop day-green`, default `--unaffordable capToCushion`), no `--stop-points` (Vest has no contract sizes).
- Edge: `--winrate 0.5` (zero edge) and `--winrate 0.473` (-0.054R at 1:1).
- Fees as `--commission` per trade, from the Markets page (maker 0%, index taker 0.0025% per side) at NQ-PERP near 27,100 and a 15-point stop (89 units per $1,333): none ($0); limit entry and limit take-profit with a market stop (0.0227R, $30.26 on $1,333, $22.70 on $1,000: the stop's taker fee on losers only); market orders both ways (0.0907R, $120.90 / $90.70).
- `--trials 20000 --seed 42`, default `--eval-days 150 --funded-days 252 --max-attempts 1`, default retained cushion (one full drawdown, so every payout claims the profit above the start).
- Sim: `bun run cli prop sim --firm vest --variant <v> --winrate <w> --rr 1 --risk <r> --tpd 1 --commission <c> --trials 20000 --seed 42`.
- Projection: `bun run cli prop bankroll project --firm vest --variant dd8-dll3-t10-95 --winrate <w> --rr 1 --risk 1333 --tpd 1 --commission <c> --start 15000 --horizon-days 126 --reinvest 1 --payout-lag-days 1 --trials 2000 --seed 42`.

## Result: per evaluation (sim)

"Return" is (net + cost) / cost, the payouts back per dollar of fee.

| Plan              | Fees   | Edge    | Eval pass | Payout per funded | Cost   | Net per attempt | Monthly net per slot | Return |
| ----------------- | ------ | ------- | --------- | ----------------- | ------ | --------------- | -------------------- | ------ |
| dd8-dll3-t10-95   | none   | zero    | 43.1%     | $3,764            | $710   | $911            | $997                 | 2.28x  |
| dd8-dll3-t10-95   | limit  | zero    | 38.6%     | $3,484            | $710   | $635            | $769                 | 1.89x  |
| dd8-dll3-t10-95   | market | zero    | 26.8%     | $2,674            | $710   | $6              | $8                   | 1.01x  |
| dd8-dll3-t10-95   | none   | -0.054R | 34.1%     | $3,039            | $710   | $327            | $399                 | 1.46x  |
| dd8-dll3-t10-95   | limit  | -0.054R | 29.6%     | $2,803            | $710   | $121            | $165                 | 1.17x  |
| dd8-dll3-t10-95   | market | -0.054R | 19.5%     | $2,138            | $710   | -$293           | -$449                | 0.59x  |
| dd8-dll3-t10-80   | none   | zero    | 43.1%     | $3,170            | $560   | $805            | $881                 | 2.44x  |
| dd8-dll3-t10-80   | limit  | zero    | 38.6%     | $2,934            | $560   | $572            | $693                 | 2.02x  |
| dd8-dll3-t10-80   | market | zero    | 26.8%     | $2,252            | $560   | $43             | $58                  | 1.08x  |
| dd8-dll3-t10-80   | limit  | -0.054R | 29.6%     | $2,360            | $560   | $140            | $191                 | 1.25x  |
| dd8-dll3-t5-95    | none   | zero    | 60.1%     | $3,778            | $1,140 | $1,130          | $1,561               | 1.99x  |
| dd8-dll3-t5-95    | limit  | zero    | 55.3%     | $3,482            | $1,140 | $785            | $1,229               | 1.69x  |
| dd8-dll3-t5-95    | market | zero    | 41.9%     | $2,738            | $1,140 | $7              | $11                  | 1.01x  |
| dd8-dll3-t5-95    | limit  | -0.054R | 48.4%     | $2,795            | $1,140 | $214            | $375                 | 1.19x  |
| dd8-dll3-t15-95   | none   | zero    | 33.2%     | $3,844            | $570   | $708            | $612                 | 2.24x  |
| dd8-dll3-t15-95   | limit  | zero    | 29.1%     | $3,478            | $570   | $441            | $425                 | 1.77x  |
| dd8-dll3-t15-95   | limit  | -0.054R | 19.7%     | $2,752            | $570   | -$28            | -$31                 | 0.95x  |
| dd8-dll3-t20-95   | none   | zero    | 27.4%     | $3,839            | $440   | $612            | $438                 | 2.39x  |
| dd8-dll3-t20-95   | limit  | zero    | 22.9%     | $3,509            | $440   | $365            | $291                 | 1.83x  |
| dd8-dll3-t20-95   | limit  | -0.054R | 13.4%     | $2,868            | $440   | -$56            | -$52                 | 0.87x  |
| dd6-dll3-t10-95   | none   | zero    | 37.7%     | $2,834            | $530   | $540            | $579                 | 2.02x  |
| dd6-dll3-t10-95   | limit  | zero    | 30.9%     | $2,611            | $530   | $275            | $280                 | 1.52x  |
| dd6-dll3-t10-95   | limit  | -0.054R | 21.5%     | $2,091            | $530   | -$81            | -$94                 | 0.85x  |
| dd8-no-dll-t10-95 | none   | zero    | 43.1%     | $3,764            | $1,570 | $51             | $56                  | 1.03x  |
| dd8-no-dll-t10-95 | limit  | zero    | 38.6%     | $3,484            | $1,570 | -$225           | -$273                | 0.86x  |

All 42 combinations ran (7 plans, 3 fee cases, 2 edges). The rows left out above, as returns: market orders at zero edge on the 15%, 20%, 6% and no-DLL plans 0.83x, 0.70x, 0.77x and 0.46x; no fees at -0.054R on the 80%, 5%, 15%, 20%, 6% and no-DLL plans 1.56x, 1.44x, 1.23x, 1.18x, 1.21x and 0.66x; every market-order row at -0.054R is below 0.7x; no-DLL with limit fees at -0.054R 0.53x.

## Result: $15,000 bankroll, 126 trading days, dd8-dll3-t10-95

`bankroll project` counts evaluations and funded accounts together against the plan's 10-account limit; Vest allows 100 evaluations beside the 10 funded accounts, so these totals are lower bounds.

| Fees   | Edge    | Bankroll P10 / P50 / P90 at day 126 | Spend (P50) | Payouts (P50) | Monthly payouts / spend, months 3 to 6 (P50) | Path ruin | P(final net < 0) |
| ------ | ------- | ----------------------------------- | ----------- | ------------- | -------------------------------------------- | --------- | ---------------- |
| none   | zero    | $35,426 / $63,584 / $94,763         | $50,106     | $98,775       | about $17,700 / $7,900                       | 0.9%      | 1.5%             |
| limit  | zero    | $17,980 / $49,297 / $79,048         | $55,228     | $90,057       | about $16,200 / $8,700                       | 4.3%      | 7.9%             |
| limit  | -0.054R | $2 / $12,976 / $40,530              | $58,171     | $60,264       | about $10,800 / $9,100                       | 33.5%     | 52.9%            |
| market | zero    | $1 / $465 / $28,142                 | $52,839     | $42,651       | about $7,600 / $8,000, falling               | 50.0%     | 73.4%            |

## Sensitivity: trades per day

Same plan, zero edge, no fees, `dd8-no-dll-t10-95` and `dd8-dll3-t10-95`: one trade a day passes 43.1%; four a day with `--stop after-k-losses:1` 39.5%; four a day with `--stop none` 41.5%; two a day with `after-k-losses:1` 41.2%. A fair game should pass at D / (D + T) = 44.4% whatever the schedule. The gap comes from `simulator/evalPhase.ts`, which checks `plan.isPassed` only at the day close, so a simulated trader keeps trading after reaching the target intraday and can give it back; a real trader stops at the target. Read multi-trade-a-day Vest numbers as pessimistic until a stop-at-target day rule exists. With four trades a day, `after-k-losses:1` and limit fees at zero edge: pass 34.7%, return 1.64x, and the $15,000 projection ends at P50 $54,082 with 14.5% path ruin; at -0.054R the projection ruins 69.1% of paths.

## Verification

- Zero edge, no fees on dd8-dll3-t10-95: pass 43.1% against the closed form 44.4%, payout per funded account $3,764 against 0.95 x $4,000 = $3,800.
- The first run used `StrictlyBelowStaticDrawdown`: 56.9% of attempts timed out, 0.0% busted in the eval and 0.0% when funded (accounts left on the floor with $0 of room). Switched to `StaticDrawdown` (busts at equality) before every row above.
- `bun run test` scope `tests/unit/lib/prop-calculator` and `tests/unit/cli/prop`: 481 files, 11,992 tests passed.

## Reading

- With limit entries and limit targets, zero edge returns about 1.9x the fee on the recommended plan and about 2.0x on its 80% twin; market orders on both sides return about 1.0x on every plan.
- At the JJ copy's -0.054R the best plans return 1.17x to 1.25x per evaluation, and the bankroll projection loses money in about half the paths.
- The 5% target plan has the highest monthly net per slot (fast passes) and the 20% target plan the best return without fees, but the higher targets lose first once an edge is negative.
- The no-DLL plan costs $1,570 for the same pass rate and payouts and does not pay.
