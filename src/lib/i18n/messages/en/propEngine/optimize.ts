export const propEngineOptimizeMessages = {
    candidateLabel: {
        flat: 'flat ${dollars}',
        flatPlaced: 'flat ${dollars} ({placement})',
        ladder: 'ladder {rungs}',
        ladderPlaced: 'ladder {rungs} ({placement})',
        percent: '{percent}% cushion',
        placementCapped:
            '{placement}, capped at {capped} by the funded contract limit at the start tier',
    },
    note: {
        belowOneContract:
            "below one {symbol} contract's risk at a {stop} point stop ({contractRisk})",
        collapsedFlats:
            'flat {amounts} place the same {placement}, so their rows are one policy',
        flatsLeftOut:
            'flat {amounts} left out: {reason}, and funded flat risk is rounded down to whole contracts, never up',
        ladderRungsBelowOneContract:
            '{amounts} {reason}, and funded ladder rungs are rounded down to whole contracts, never up. Raise the rung, or use a micro instrument or a tighter stop.',
        placement:
            'flat, percent and ladder rows are placed in whole {symbol} contracts at a {stop} point stop; a flat or ladder label shows the placement at the funded contract limit at the start tier (a tiered plan can place more later), and the affordable room can cut it further',
    },
    rowHeader: {
        bustWhenFunded: 'bust when funded',
        fundedPolicy: 'funded policy',
        horizonCredit: 'horizon credit',
        monthlyExCredit: 'monthly ex-credit',
        monthlyNet: 'monthly net',
        perCycleNet: 'per-cycle net',
        survivors: 'survivors',
    },
    sortDescription: {
        cycle: 'ranked by per-cycle expected net for THIS run only ({evalDays}-day eval cap + {fundedDays}-day funded horizon, no assumption you repeat this indefinitely)',
        monthly:
            'ranked by steady-state expected net per month for {slots}: monthly net = (per-cycle net + horizon credit) x {monthDays} / slot days, where slot days are the expected days per run (slot refilled after every failed eval, funded bust or {fundedDays}-day horizon end, plus {rebuyLagDays} rebuy-lag-days of empty slot time per eval attempt); the horizon credit is one more payout request for an account still open at the horizon, net of the split and the payout method fee: its withdrawable balance capped by the ladder step, request size, profit share and request caps, and capped by the payout profit pool (cycle profit since funding, a funded reset or the last payout on cycle-pool plans, account profit on account-profit plans) only when there is no payout ladder and no payout profit share; a payout ladder that denies an unaffordable step credits 0 when the step is above what the account could withdraw (its withdrawable balance, or its profit share if lower), and the credit is 0 once a lifetime payout cap is reached or the payout ladder is exhausted; the credit ignores the payout day and qualifying-day gate, the consistency rule, the minimum payout profit and the minimum request, since continued trading would clear them; monthly ex-credit = per-cycle net x {monthDays} / slot days, leaving the horizon credit out',
        oneSlot: 'one account slot',
        slots: '{count} copy-traded account slots together (the per-cycle net, horizon credit and monthly figures are one slot x {count})',
    },
    survivors:
        'survivors = trials (out of {trials}) that passed eval and never busted funded (reached the horizon or the account concluded); a result backed by very few survivors is driven by a small, noisy sample and should not be trusted at face value',
} as const;
